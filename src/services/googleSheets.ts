import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const SCOPES = ['https://www.googleapis.com/auth/spreadsheets'];

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
SCOPES.forEach((scope) => provider.addScope(scope));

let isSigningIn = false;
// Strict in-memory caching for OAuth access token (never stored in localStorage/sessionStorage)
let cachedAccessToken: string | null = null;

export const initGoogleAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthUnavailable?: () => void
) => {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthUnavailable?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthUnavailable?.();
    }
  });
};

export const signInWithGoogle = async (): Promise<{
  user: User;
  accessToken: string;
}> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Could not obtain Google Sheets access token. Please try signing in again.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = (): string | null => cachedAccessToken;

export const signOutGoogle = async (): Promise<void> => {
  await auth.signOut();
  cachedAccessToken = null;
};

export interface SheetMetadata {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheets: { sheetId: number; title: string }[];
}

export interface ConsultationLeadRow {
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

export const LEAD_HEADERS = [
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

/**
 * Extracts a Google Spreadsheet ID from either a full docs.google.com URL or a raw ID.
 */
export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (urlMatch?.[1]) return urlMatch[1];
  if (/^[a-zA-Z0-9-_]{20,}$/.test(trimmed)) return trimmed;
  return null;
}

function escapeSheetName(sheetName: string): string {
  return `'${sheetName.replace(/'/g, "''")}'`;
}

async function parseGoogleError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    const message = data?.error?.message;
    if (res.status === 401) {
      cachedAccessToken = null;
      return 'Your Google session expired. Please sign in with Google again.';
    }
    if (res.status === 403) {
      return (
        message ||
        'Permission denied for this spreadsheet. Make sure your Google account has Editor access.'
      );
    }
    if (res.status === 404) {
      return 'Spreadsheet not found. Double-check the Google Sheet URL or ID.';
    }
    return message || `Google Sheets request failed (${res.status}).`;
  } catch {
    return `Google Sheets request failed (${res.status}).`;
  }
}

/**
 * Fetches spreadsheet title and actual tab names (never hardcoding "Sheet1").
 */
export async function fetchSpreadsheetMetadata(
  spreadsheetId: string
): Promise<SheetMetadata> {
  const token = getAccessToken();
  if (!token) {
    throw new Error('Please sign in with Google first.');
  }

  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
    spreadsheetId
  )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties(sheetId,title)`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    throw new Error(await parseGoogleError(res));
  }

  const data = await res.json();
  const sheets = (data.sheets || []).map(
    (s: { properties?: { sheetId?: number; title?: string } }) => ({
      sheetId: s.properties?.sheetId ?? 0,
      title: s.properties?.title ?? 'Sheet',
    })
  );

  return {
    spreadsheetId: data.spreadsheetId || spreadsheetId,
    title: data.properties?.title || 'Untitled Spreadsheet',
    spreadsheetUrl:
      data.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    sheets,
  };
}

/**
 * Creates a brand-new spreadsheet pre-configured with a Consultation Leads tab and header row.
 */
export async function createConsultationSpreadsheet(
  title = 'SMART Power Living — Consultation Leads'
): Promise<SheetMetadata> {
  const token = getAccessToken();
  if (!token) {
    throw new Error('Please sign in with Google first.');
  }

  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        {
          properties: {
            title: 'Consultation Leads',
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    throw new Error(await parseGoogleError(createRes));
  }

  const created = await createRes.json();
  const spreadsheetId: string = created.spreadsheetId;
  const firstSheetTitle: string =
    created.sheets?.[0]?.properties?.title || 'Consultation Leads';

  // Seed header row cleanly
  const headerRange = `${escapeSheetName(firstSheetTitle)}!A1:I1`;
  const headerRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(headerRange)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: [LEAD_HEADERS] }),
    }
  );

  if (!headerRes.ok) {
    throw new Error(await parseGoogleError(headerRes));
  }

  return {
    spreadsheetId,
    title: created.properties?.title || title,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    sheets: (created.sheets || []).map(
      (s: { properties?: { sheetId?: number; title?: string } }) => ({
        sheetId: s.properties?.sheetId ?? 0,
        title: s.properties?.title ?? firstSheetTitle,
      })
    ),
  };
}

/**
 * Appends a consultation lead row to the selected worksheet tab.
 * If the sheet is completely empty, automatically adds the header row first.
 */
export async function appendConsultationLead(
  spreadsheetId: string,
  sheetName: string,
  lead: ConsultationLeadRow
): Promise<{ updatedRange: string }> {
  const token = getAccessToken();
  if (!token) {
    throw new Error('Please sign in with Google first.');
  }

  const safeTab = escapeSheetName(sheetName);

  // Check if Row 1 is empty so we can add column headers neatly on fresh sheets
  const checkRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(`${safeTab}!A1:I1`)}`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );

  const rowsToAppend: string[][] = [];
  if (checkRes.ok) {
    const checkData = await checkRes.json();
    if (!checkData.values || checkData.values.length === 0) {
      rowsToAppend.push(LEAD_HEADERS);
    }
  } else if (checkRes.status === 401) {
    throw new Error(await parseGoogleError(checkRes));
  }

  rowsToAppend.push([
    lead.timestamp,
    lead.referenceId,
    lead.firstName,
    lead.lastName,
    lead.email,
    lead.phone || '—',
    lead.company || '—',
    lead.productInterest,
    lead.message || '—',
  ]);

  const appendRange = `${safeTab}!A:I`;
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(
      appendRange
    )}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ values: rowsToAppend }),
    }
  );

  if (!appendRes.ok) {
    throw new Error(await parseGoogleError(appendRes));
  }

  const appendData = await appendRes.json();
  return {
    updatedRange: appendData?.updates?.updatedRange || `${sheetName}!A:I`,
  };
}
