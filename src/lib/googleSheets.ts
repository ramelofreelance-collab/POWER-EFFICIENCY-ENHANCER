export interface SpreadsheetMeta {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetNames: string[];
}

export interface ConsultationRow {
  timestamp: string;
  referenceId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  productInterest: string;
  message: string;
}

const HEADERS = [
  'Timestamp',
  'Reference ID',
  'First Name',
  'Last Name',
  'Email Address',
  'Phone Number',
  'Company Name',
  'Product Interest',
  'Message',
];

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) return urlMatch[1];
  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) return trimmed;
  return null;
}

function escapeSheetTitle(title: string): string {
  return `'${title.replace(/'/g, "''")}'`;
}

async function parseGoogleError(res: Response): Promise<Error> {
  let detail = `Google Sheets request failed (${res.status})`;
  try {
    const body = await res.json();
    if (body?.error?.message) {
      detail = body.error.message;
    }
  } catch {
    // Use default status message
  }
  const err = new Error(detail) as Error & { status?: number };
  err.status = res.status;
  return err;
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<SpreadsheetMeta> {
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!res.ok) {
    throw await parseGoogleError(res);
  }

  const data = await res.json();
  const sheetNames: string[] = Array.isArray(data.sheets)
    ? data.sheets
        .map((s: { properties?: { title?: string } }) => s.properties?.title)
        .filter((name: string | undefined): name is string => Boolean(name))
    : [];

  return {
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || 'Untitled Spreadsheet',
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${data.spreadsheetId}/edit`,
    sheetNames,
  };
}

export async function createConsultationSpreadsheet(
  accessToken: string,
  title = 'SMART Power Living — Consultation Leads'
): Promise<SpreadsheetMeta> {
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [{ properties: { title: 'Consultations' } }],
    }),
  });

  if (!createRes.ok) {
    throw await parseGoogleError(createRes);
  }

  const created = await createRes.json();
  const spreadsheetId: string = created.spreadsheetId;
  const firstSheetTitle: string =
    created.sheets?.[0]?.properties?.title || 'Consultations';

  // Seed header row cleanly
  const headerRange = encodeURIComponent(`${escapeSheetTitle(firstSheetTitle)}!A1:I1`);
  const headerRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${headerRange}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [HEADERS] }),
    }
  );

  if (!headerRes.ok) {
    throw await parseGoogleError(headerRes);
  }

  return {
    spreadsheetId,
    title: created.properties?.title || title,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    sheetNames: [firstSheetTitle],
  };
}

export async function appendConsultationRow(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  row: ConsultationRow
): Promise<{ updatedRange: string }> {
  const safeSheet = escapeSheetTitle(sheetTitle);

  // Check if row 1 already has headers; if empty, add them first
  const checkUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}/values/${encodeURIComponent(`${safeSheet}!A1:I1`)}`;

  const checkRes = await fetch(checkUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!checkRes.ok) {
    throw await parseGoogleError(checkRes);
  }

  const checkData = await checkRes.json();
  const hasHeaders = Array.isArray(checkData.values) && checkData.values.length > 0;

  if (!hasHeaders) {
    const putHeadersRes = await fetch(
      `${checkUrl}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [HEADERS] }),
      }
    );
    if (!putHeadersRes.ok) {
      throw await parseGoogleError(putHeadersRes);
    }
  }

  const appendRange = encodeURIComponent(`${safeSheet}!A:I`);
  const appendUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}/values/${appendRange}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`;

  const appendRes = await fetch(appendUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      values: [
        [
          row.timestamp,
          row.referenceId,
          row.firstName,
          row.lastName,
          row.email,
          row.phone || '—',
          row.company || '—',
          row.productInterest,
          row.message || '—',
        ],
      ],
    }),
  });

  if (!appendRes.ok) {
    throw await parseGoogleError(appendRes);
  }

  const appendData = await appendRes.json();
  return {
    updatedRange: appendData.updates?.updatedRange || `${sheetTitle}!A:I`,
  };
}
