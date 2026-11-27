import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  Lock,
  LogOut,
  Loader2,
  AlertCircle,
  Check,
  Download,
  RefreshCw,
  Send,
  Search,
  Trash2,
  CheckCircle2,
  Plug,
  FileSpreadsheet,
  ExternalLink,
  Plus,
  Zap,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { auth, ADMIN_EMAIL, formatUserFriendlyFirestoreError } from '../services/firebase';
import {
  subscribeToInquiries,
  updateInquiryStatus,
  markInquirySyncedToGhl,
  markInquirySyncedToSheet,
  deleteInquiryRecord,
  StoredInquiry,
  InquiryStatus,
} from '../services/inquiriesService';
import {
  fetchGhlStatus,
  connectGhlWebhook,
  disconnectRuntimeGhlWebhook,
  testGhlConnection,
  syncLeadToGhl,
  GhlStatusResponse,
} from '../services/ghlService';
import {
  initGoogleAuth,
  signInWithGoogle,
  signOutGoogle,
  getAccessToken,
  extractSpreadsheetId,
  fetchSpreadsheetMetadata,
  createConsultationSpreadsheet,
  appendConsultationLeads,
  SheetMetadata,
  ConsultationLeadRow,
} from '../services/googleSheets';

interface AdminInquiriesPageProps {
  onNavigate: (path: string, hash?: string) => void;
}

interface SavedSheetPreference {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetName: string;
}

type PendingSheetAction =
  | { type: 'create_sheet' }
  | { type: 'sync_leads'; leads: StoredInquiry[] }
  | { type: 'enable_auto_sync'; pendingCount: number };

const SAVED_SHEET_KEY = 'spl_google_sheet_config';

const STATUS_OPTIONS: { value: InquiryStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'closed', label: 'Closed' },
];

function escapeCsvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

function isSafeSpreadsheetUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'docs.google.com' &&
      parsed.pathname.startsWith('/spreadsheets/')
    );
  } catch {
    return false;
  }
}

function loadSavedSheetPref(): SavedSheetPreference | null {
  try {
    const raw = window.localStorage.getItem(SAVED_SHEET_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSheetPreference>;
    if (
      typeof parsed.spreadsheetId === 'string' &&
      parsed.spreadsheetId.trim() &&
      typeof parsed.title === 'string' &&
      typeof parsed.spreadsheetUrl === 'string' &&
      isSafeSpreadsheetUrl(parsed.spreadsheetUrl) &&
      typeof parsed.sheetName === 'string' &&
      parsed.sheetName.trim()
    ) {
      return {
        spreadsheetId: parsed.spreadsheetId.trim(),
        title: parsed.title,
        spreadsheetUrl: parsed.spreadsheetUrl,
        sheetName: parsed.sheetName.trim(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function saveSheetPref(pref: SavedSheetPreference | null): void {
  try {
    if (!pref) {
      window.localStorage.removeItem(SAVED_SHEET_KEY);
    } else {
      window.localStorage.setItem(SAVED_SHEET_KEY, JSON.stringify(pref));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function toConsultationLeadRow(lead: StoredInquiry): ConsultationLeadRow {
  return {
    timestamp: lead.createdAt
      ? lead.createdAt.toISOString()
      : new Date().toISOString(),
    referenceId: lead.referenceId,
    firstName: lead.firstName,
    lastName: lead.lastName,
    email: lead.email,
    phone: lead.phone,
    company: lead.company,
    productInterest: lead.productInterest,
    message: lead.message,
  };
}

function GoogleSignInButton({
  label,
  loading,
  onClick,
}: {
  label: string;
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={loading}
      onClick={onClick}
      className="inline-flex items-center justify-center gap-3 px-5 py-2.5 rounded-lg bg-white hover:bg-[#F8F9FA] text-[#1F1F1F] border border-[#747775] font-medium text-sm shadow-xs transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-[#4285F4]" aria-hidden="true" />
      ) : (
        <svg
          className="w-[18px] h-[18px] shrink-0"
          viewBox="0 0 48 48"
          aria-hidden="true"
        >
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
          <path fill="none" d="M0 0h48v48H0z" />
        </svg>
      )}
      <span>{label}</span>
    </button>
  );
}

export function AdminInquiriesPage({ onNavigate }: AdminInquiriesPageProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [hasSheetsToken, setHasSheetsToken] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [inquiries, setInquiries] = useState<StoredInquiry[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Google Sheets state
  const [sheetUrlInput, setSheetUrlInput] = useState('');
  const [connectedSheet, setConnectedSheet] = useState<SheetMetadata | null>(() => {
    const saved = loadSavedSheetPref();
    if (!saved) return null;
    return {
      spreadsheetId: saved.spreadsheetId,
      title: saved.title,
      spreadsheetUrl: saved.spreadsheetUrl,
      sheets: [{ sheetId: 0, title: saved.sheetName }],
    };
  });
  const [selectedSheetTab, setSelectedSheetTab] = useState<string>(() => {
    return loadSavedSheetPref()?.sheetName || '';
  });
  const [sheetBusy, setSheetBusy] = useState(false);
  const [sheetAutoSync, setSheetAutoSync] = useState(false);
  const [sheetFeedback, setSheetFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [pendingSheetAction, setPendingSheetAction] =
    useState<PendingSheetAction | null>(null);
  const sheetAutoSyncInFlightRef = useRef(false);

  // GoHighLevel integration state
  const [ghlStatus, setGhlStatus] = useState<GhlStatusResponse | null>(null);
  const [ghlStatusLoading, setGhlStatusLoading] = useState(false);
  const [ghlWebhookInput, setGhlWebhookInput] = useState('');
  const [ghlConnecting, setGhlConnecting] = useState(false);
  const [ghlTesting, setGhlTesting] = useState(false);
  const [ghlFeedback, setGhlFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const [syncingGhlIds, setSyncingGhlIds] = useState<Record<string, boolean>>({});
  const [bulkSyncingGhl, setBulkSyncingGhl] = useState(false);

  const isVerifiedAdmin = Boolean(
    user && user.emailVerified && user.email === ADMIN_EMAIL
  );

  // Listen to Firebase Auth state & sync in-memory Google Sheets token availability
  useEffect(() => {
    const unsub = initGoogleAuth(
      (authedUser) => {
        setUser(authedUser);
        setHasSheetsToken(Boolean(getAccessToken()));
        setAuthReady(true);
      },
      () => {
        // User may still be signed into Firebase without an in-memory Sheets access token after reload
        setUser(auth.currentUser);
        setHasSheetsToken(Boolean(getAccessToken()));
        setAuthReady(true);
      }
    );
    return () => unsub();
  }, []);

  // Load real-time inquiries from Firestore when verified admin is authenticated
  useEffect(() => {
    if (!authReady || !isVerifiedAdmin) {
      setInquiries([]);
      return;
    }
    setLoading(true);
    setLoadError(null);
    const unsub = subscribeToInquiries(
      (items) => {
        setInquiries(items);
        setLoading(false);
      },
      (err) => {
        setLoadError(formatUserFriendlyFirestoreError(err));
        setLoading(false);
      }
    );
    return () => unsub();
  }, [authReady, isVerifiedAdmin]);

  // Refresh saved spreadsheet metadata & actual tab list once Google Sheets access token is active
  useEffect(() => {
    if (!hasSheetsToken || !isVerifiedAdmin) return;
    const saved = loadSavedSheetPref();
    if (!saved) return;

    let cancelled = false;
    fetchSpreadsheetMetadata(saved.spreadsheetId)
      .then((meta) => {
        if (cancelled) return;
        setConnectedSheet(meta);
        const tabExists = meta.sheets.some((s) => s.title === saved.sheetName);
        const activeTab = tabExists
          ? saved.sheetName
          : meta.sheets[0]?.title || saved.sheetName;
        setSelectedSheetTab(activeTab);
        saveSheetPref({
          spreadsheetId: meta.spreadsheetId,
          title: meta.title,
          spreadsheetUrl: meta.spreadsheetUrl,
          sheetName: activeTab,
        });
      })
      .catch(() => {
        // Keep cached preference; user can reconnect or change sheet manually
      });
    return () => {
      cancelled = true;
    };
  }, [hasSheetsToken, isVerifiedAdmin]);

  // Check server-side GoHighLevel configuration status
  useEffect(() => {
    if (!authReady || !isVerifiedAdmin) {
      setGhlStatus(null);
      return;
    }
    let cancelled = false;
    setGhlStatusLoading(true);
    fetchGhlStatus()
      .then((status) => {
        if (!cancelled) setGhlStatus(status);
      })
      .catch(() => {
        if (!cancelled) setGhlStatus(null);
      })
      .finally(() => {
        if (!cancelled) setGhlStatusLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, isVerifiedAdmin]);

  const metrics = useMemo(() => {
    const total = inquiries.length;
    const newCount = inquiries.filter((i) => i.status === 'new').length;
    const sheetSyncedCount = inquiries.filter((i) => i.syncedToSheet).length;
    const ghlSyncedCount = inquiries.filter((i) => i.syncedToGhl).length;
    return { total, newCount, sheetSyncedCount, ghlSyncedCount };
  }, [inquiries]);

  const unsyncedSheetLeads = useMemo(
    () => inquiries.filter((i) => !i.syncedToSheet),
    [inquiries]
  );

  const unsyncedGhlLeads = useMemo(
    () => inquiries.filter((i) => !i.syncedToGhl),
    [inquiries]
  );

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.referenceId.toLowerCase().includes(q) ||
        `${item.firstName} ${item.lastName}`.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.company.toLowerCase().includes(q) ||
        item.productInterest.toLowerCase().includes(q)
      );
    });
  }, [inquiries, statusFilter, searchQuery]);

  const executeSyncLeadsToSheet = useCallback(
    async (leads: StoredInquiry[], isAuto: boolean) => {
      if (!connectedSheet || !selectedSheetTab || leads.length === 0) return;
      setSheetBusy(true);
      if (!isAuto) setSheetFeedback(null);
      try {
        // Chronological order (oldest first) so rows append cleanly in submission order
        const ordered = [...leads].reverse();
        const { updatedRange } = await appendConsultationLeads(
          connectedSheet.spreadsheetId,
          selectedSheetTab,
          ordered.map(toConsultationLeadRow)
        );
        for (const lead of ordered) {
          await markInquirySyncedToSheet(lead.id, updatedRange);
        }
        setSheetFeedback({
          type: 'success',
          message: isAuto
            ? `Auto-synced ${ordered.length} new ${
                ordered.length === 1 ? 'lead' : 'leads'
              } to "${connectedSheet.title}" (${updatedRange}).`
            : `Appended ${ordered.length} ${
                ordered.length === 1 ? 'lead' : 'leads'
              } to "${connectedSheet.title}" (${updatedRange}).`,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to sync leads to Google Sheets.';
        if (message.toLowerCase().includes('session expired')) {
          setHasSheetsToken(false);
          setSheetAutoSync(false);
        }
        setSheetFeedback({ type: 'error', message });
      } finally {
        setSheetBusy(false);
      }
    },
    [connectedSheet, selectedSheetTab]
  );

  // Live Auto-Sync loop (only runs after explicit user confirmation via modal)
  useEffect(() => {
    if (
      !sheetAutoSync ||
      !hasSheetsToken ||
      !connectedSheet ||
      !selectedSheetTab ||
      unsyncedSheetLeads.length === 0 ||
      sheetAutoSyncInFlightRef.current
    ) {
      return;
    }

    sheetAutoSyncInFlightRef.current = true;
    executeSyncLeadsToSheet(unsyncedSheetLeads, true).finally(() => {
      sheetAutoSyncInFlightRef.current = false;
    });
  }, [
    sheetAutoSync,
    hasSheetsToken,
    connectedSheet,
    selectedSheetTab,
    unsyncedSheetLeads,
    executeSyncLeadsToSheet,
  ]);

  const handleSignIn = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      const result = await signInWithGoogle();
      setUser(result.user);
      setHasSheetsToken(Boolean(result.accessToken));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(
          'Could not complete Google sign-in with Google Sheets access. Please try again.'
        );
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutGoogle();
    setUser(null);
    setHasSheetsToken(false);
    setSheetAutoSync(false);
    setInquiries([]);
    setGhlStatus(null);
    setGhlFeedback(null);
    setSheetFeedback(null);
    setConfirmDeleteId(null);
    setPendingSheetAction(null);
  };

  const handleConnectExistingSheet = async () => {
    const id = extractSpreadsheetId(sheetUrlInput);
    if (!id) {
      setSheetFeedback({
        type: 'error',
        message: 'Paste a valid Google Sheets URL or Spreadsheet ID first.',
      });
      return;
    }
    setSheetBusy(true);
    setSheetFeedback(null);
    try {
      const meta = await fetchSpreadsheetMetadata(id);
      const firstTab = meta.sheets[0]?.title || 'Sheet1';
      setConnectedSheet(meta);
      setSelectedSheetTab(firstTab);
      setSheetUrlInput('');
      saveSheetPref({
        spreadsheetId: meta.spreadsheetId,
        title: meta.title,
        spreadsheetUrl: meta.spreadsheetUrl,
        sheetName: firstTab,
      });
      setSheetFeedback({
        type: 'success',
        message: `Connected to "${meta.title}" (tab: ${firstTab}).`,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Could not open that Google Sheet.';
      if (message.toLowerCase().includes('session expired')) {
        setHasSheetsToken(false);
        setSheetAutoSync(false);
      }
      setSheetFeedback({ type: 'error', message });
    } finally {
      setSheetBusy(false);
    }
  };

  const handleTabChange = (nextTab: string) => {
    setSelectedSheetTab(nextTab);
    if (connectedSheet) {
      saveSheetPref({
        spreadsheetId: connectedSheet.spreadsheetId,
        title: connectedSheet.title,
        spreadsheetUrl: connectedSheet.spreadsheetUrl,
        sheetName: nextTab,
      });
    }
  };

  const handleDisconnectSheet = () => {
    setSheetAutoSync(false);
    setConnectedSheet(null);
    setSelectedSheetTab('');
    saveSheetPref(null);
    setSheetFeedback(null);
  };

  const handleConfirmSheetAction = async () => {
    if (!pendingSheetAction) return;
    const action = pendingSheetAction;
    setPendingSheetAction(null);

    if (action.type === 'create_sheet') {
      setSheetBusy(true);
      setSheetFeedback(null);
      try {
        const meta = await createConsultationSpreadsheet();
        const firstTab = meta.sheets[0]?.title || 'Consultation Leads';
        setConnectedSheet(meta);
        setSelectedSheetTab(firstTab);
        saveSheetPref({
          spreadsheetId: meta.spreadsheetId,
          title: meta.title,
          spreadsheetUrl: meta.spreadsheetUrl,
          sheetName: firstTab,
        });
        setSheetFeedback({
          type: 'success',
          message: `Created and connected "${meta.title}" with header columns ready.`,
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Could not create Google Sheet.';
        if (message.toLowerCase().includes('session expired')) {
          setHasSheetsToken(false);
          setSheetAutoSync(false);
        }
        setSheetFeedback({ type: 'error', message });
      } finally {
        setSheetBusy(false);
      }
      return;
    }

    if (action.type === 'sync_leads') {
      await executeSyncLeadsToSheet(action.leads, false);
      return;
    }

    if (action.type === 'enable_auto_sync') {
      setSheetAutoSync(true);
      if (unsyncedSheetLeads.length === 0) {
        setSheetFeedback({
          type: 'success',
          message: `Auto-Sync is active for "${connectedSheet?.title}". New consultation inquiries will append automatically while this page is open.`,
        });
      }
    }
  };

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    setUpdatingId(id);
    setLoadError(null);
    try {
      await updateInquiryStatus(id, nextStatus);
    } catch (err) {
      setLoadError(formatUserFriendlyFirestoreError(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setLoadError(null);
    try {
      await deleteInquiryRecord(id);
      setConfirmDeleteId(null);
    } catch (err) {
      setLoadError(formatUserFriendlyFirestoreError(err));
    } finally {
      setDeletingId(null);
    }
  };

  const handleConnectGhlWebhook = async () => {
    const trimmed = ghlWebhookInput.trim();
    if (!trimmed) {
      setGhlFeedback({
        type: 'error',
        message: 'Paste your GoHighLevel Inbound Webhook URL first.',
      });
      return;
    }
    setGhlConnecting(true);
    setGhlFeedback(null);
    try {
      const res = await connectGhlWebhook(trimmed, true);
      setGhlWebhookInput('');
      const refreshed = await fetchGhlStatus();
      setGhlStatus(refreshed);
      setGhlFeedback({ type: 'success', message: res.message });
    } catch (err) {
      setGhlFeedback({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Could not connect that GoHighLevel webhook URL.',
      });
    } finally {
      setGhlConnecting(false);
    }
  };

  const handleDisconnectGhlWebhook = async () => {
    setGhlConnecting(true);
    setGhlFeedback(null);
    try {
      await disconnectRuntimeGhlWebhook();
      const refreshed = await fetchGhlStatus();
      setGhlStatus(refreshed);
      setGhlFeedback({
        type: 'success',
        message: 'Disconnected session webhook URL.',
      });
    } catch (err) {
      setGhlFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Could not disconnect webhook.',
      });
    } finally {
      setGhlConnecting(false);
    }
  };

  const handleTestGhl = async () => {
    setGhlTesting(true);
    setGhlFeedback(null);
    try {
      const res = await testGhlConnection();
      const label = res.locationName
        ? `Connected to GoHighLevel sub-account: ${res.locationName}.`
        : res.message || 'GoHighLevel connection verified.';
      setGhlFeedback({ type: 'success', message: label });
    } catch (err) {
      setGhlFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'GoHighLevel connection test failed.',
      });
    } finally {
      setGhlTesting(false);
    }
  };

  const handleSyncSingleToGhl = async (lead: StoredInquiry) => {
    setSyncingGhlIds((prev) => ({ ...prev, [lead.id]: true }));
    setGhlFeedback(null);
    try {
      const res = await syncLeadToGhl({
        referenceId: lead.referenceId,
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        phone: lead.phone,
        company: lead.company,
        productInterest: lead.productInterest,
        message: lead.message,
        status: lead.status,
      });
      await markInquirySyncedToGhl(lead.id, res.contactId);
      setGhlFeedback({
        type: 'success',
        message: `Synced ${lead.firstName} ${lead.lastName} (${lead.referenceId}) to GoHighLevel.`,
      });
    } catch (err) {
      setGhlFeedback({
        type: 'error',
        message:
          err instanceof Error ? err.message : 'Failed to sync lead to GoHighLevel.',
      });
    } finally {
      setSyncingGhlIds((prev) => ({ ...prev, [lead.id]: false }));
    }
  };

  const handleBulkSyncToGhl = async () => {
    if (unsyncedGhlLeads.length === 0) return;
    setBulkSyncingGhl(true);
    setGhlFeedback(null);
    let syncedCount = 0;
    let failedCount = 0;
    let lastError = '';

    for (const lead of unsyncedGhlLeads) {
      try {
        const res = await syncLeadToGhl({
          referenceId: lead.referenceId,
          firstName: lead.firstName,
          lastName: lead.lastName,
          email: lead.email,
          phone: lead.phone,
          company: lead.company,
          productInterest: lead.productInterest,
          message: lead.message,
          status: lead.status,
        });
        await markInquirySyncedToGhl(lead.id, res.contactId);
        syncedCount += 1;
      } catch (err) {
        failedCount += 1;
        lastError = err instanceof Error ? err.message : 'Unknown error';
      }
    }

    if (failedCount === 0) {
      setGhlFeedback({
        type: 'success',
        message: `Synced ${syncedCount} ${syncedCount === 1 ? 'lead' : 'leads'} to GoHighLevel.`,
      });
    } else {
      setGhlFeedback({
        type: 'error',
        message: `Synced ${syncedCount}, failed ${failedCount}. ${lastError}`,
      });
    }
    setBulkSyncingGhl(false);
  };

  const handleExportCsv = () => {
    if (inquiries.length === 0) return;
    const headers = [
      'Reference ID',
      'Submitted At',
      'Status',
      'First Name',
      'Last Name',
      'Email',
      'Phone',
      'Company',
      'Product Interest',
      'Message',
      'Synced to Sheet',
      'Sheet Row Range',
      'Synced to GHL',
      'GHL Contact ID',
    ];
    const rows = inquiries.map((item) => [
      item.referenceId,
      item.createdAt ? item.createdAt.toISOString() : '',
      item.status,
      item.firstName,
      item.lastName,
      item.email,
      item.phone,
      item.company,
      item.productInterest,
      item.message,
      item.syncedToSheet ? 'Yes' : 'No',
      item.sheetRowRange || '',
      item.syncedToGhl ? 'Yes' : 'No',
      item.ghlContactId || '',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => escapeCsvCell(String(cell || ''))).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smart-power-living-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const sheetReady = Boolean(hasSheetsToken && connectedSheet && selectedSheetTab);

  return (
    <div className="bg-[#F7FAF4] dark:bg-[#050806] py-10 sm:py-14">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Back Link & Page Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#DCE6D5] dark:border-[#182920]">
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#4D6A59] dark:text-[#96AAA0] hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Website</span>
            </button>
            <div>
              <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                SMART Power Living · Distributor Console
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#14291E] dark:text-white mt-1">
                Admin Lead Inbox
              </h1>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-3 self-start sm:self-auto">
              <span className="text-xs font-mono-tabular text-[#4D6A59] dark:text-[#8FA599]">
                {user.email}
              </span>
              <button
                type="button"
                onClick={handleSignOut}
                className="px-3.5 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>

        {/* Auth Gate */}
        {!authReady ? (
          <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-12 text-center text-sm text-[#4D6A59] dark:text-[#8FA599] inline-flex items-center justify-center gap-2 w-full">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Checking admin session...</span>
          </div>
        ) : !user ? (
          <div className="max-w-lg mx-auto rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-8 sm:p-10 text-center space-y-5">
            <div className="w-12 h-12 rounded-full bg-[#EDF6E6] dark:bg-[#162B1E] text-[#3E7817] dark:text-[#A8FF29] mx-auto flex items-center justify-center">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-2xl font-bold text-[#14291E] dark:text-white">
                Administrator Sign-In Required
              </h2>
              <p className="text-sm text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
                Sign in with your verified administrator Google account to manage consultation
                leads and sync contacts to Google Sheets and GoHighLevel.
              </p>
            </div>
            {authError && (
              <p className="text-xs text-red-600 dark:text-red-400" role="alert">
                {authError}
              </p>
            )}
            <div className="flex justify-center">
              <GoogleSignInButton
                label={signingIn ? 'Signing in...' : 'Sign in with Google'}
                loading={signingIn}
                onClick={handleSignIn}
              />
            </div>
          </div>
        ) : !isVerifiedAdmin ? (
          <div className="max-w-lg mx-auto rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-8 text-center space-y-4">
            <AlertCircle className="w-8 h-8 text-[#E85B02] mx-auto" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-[#14291E] dark:text-white">
              Access Restricted
            </h2>
            <p className="text-sm text-[#435E4E] dark:text-[#96AAA0]">
              Signed in as <strong className="text-[#14291E] dark:text-white">{user.email}</strong>.
              Only the verified administrator account can access customer inquiries and CRM sync
              controls.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* 4-Column Tabular KPI Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-5 space-y-1">
                <p className="text-xs font-medium text-[#526E5E] dark:text-[#869C90]">
                  Total Inquiries
                </p>
                <p className="font-mono-tabular text-3xl font-extrabold text-[#14291E] dark:text-white">
                  {metrics.total}
                </p>
              </div>
              <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-5 space-y-1">
                <p className="text-xs font-medium text-[#526E5E] dark:text-[#869C90]">
                  New Unreviewed
                </p>
                <p className="font-mono-tabular text-3xl font-extrabold text-[#E85B02]">
                  {metrics.newCount}
                </p>
              </div>
              <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-5 space-y-1">
                <p className="text-xs font-medium text-[#526E5E] dark:text-[#869C90]">
                  Synced to Google Sheet
                </p>
                <p className="font-mono-tabular text-3xl font-extrabold text-[#3E7817] dark:text-[#A8FF29]">
                  {metrics.sheetSyncedCount}
                  <span className="text-sm font-medium text-[#526E5E] dark:text-[#869C90]">
                    {' '}
                    / {metrics.total}
                  </span>
                </p>
              </div>
              <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-5 space-y-1">
                <p className="text-xs font-medium text-[#526E5E] dark:text-[#869C90]">
                  Synced to GoHighLevel
                </p>
                <p className="font-mono-tabular text-3xl font-extrabold text-[#14291E] dark:text-white">
                  {metrics.ghlSyncedCount}
                  <span className="text-sm font-medium text-[#526E5E] dark:text-[#869C90]">
                    {' '}
                    / {metrics.total}
                  </span>
                </p>
              </div>
            </div>

            {/* Google Sheets Auto-Sync Control Panel */}
            <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-6 space-y-5">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet
                      className="w-4 h-4 text-[#3E7817] dark:text-[#A8FF29]"
                      aria-hidden="true"
                    />
                    <h2 className="font-display text-lg font-bold text-[#14291E] dark:text-white">
                      Google Sheets Lead Sync
                    </h2>
                  </div>
                  <p className="text-xs text-[#4D6A59] dark:text-[#8FA599]">
                    {!hasSheetsToken
                      ? 'Authorize Google Sheets access to connect a spreadsheet and automatically append incoming leads.'
                      : connectedSheet
                        ? sheetAutoSync
                          ? `Auto-Sync is active — incoming leads append automatically to "${connectedSheet.title}" (${selectedSheetTab}) while this page is open.`
                          : `Connected to "${connectedSheet.title}". Enable Auto-Sync or sync pending leads manually.`
                        : 'Paste an existing Google Sheet URL below or create a fresh lead tracking spreadsheet.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {!hasSheetsToken ? (
                    <GoogleSignInButton
                      label={signingIn ? 'Connecting...' : 'Sign in with Google'}
                      loading={signingIn}
                      onClick={handleSignIn}
                    />
                  ) : (
                    <>
                      {connectedSheet && (
                        <>
                          <button
                            type="button"
                            disabled={sheetBusy}
                            onClick={() => {
                              if (sheetAutoSync) {
                                setSheetAutoSync(false);
                                setSheetFeedback({
                                  type: 'success',
                                  message: 'Paused automatic Google Sheets sync.',
                                });
                              } else {
                                setPendingSheetAction({
                                  type: 'enable_auto_sync',
                                  pendingCount: unsyncedSheetLeads.length,
                                });
                              }
                            }}
                            className={`px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 ${
                              sheetAutoSync
                                ? 'bg-[#3E7817] dark:bg-[#A8FF29] text-white dark:text-[#050806]'
                                : 'border border-[#3E7817] dark:border-[#A8FF29] text-[#3E7817] dark:text-[#A8FF29] hover:bg-[#EDF6E6] dark:hover:bg-[#122417]'
                            }`}
                          >
                            <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {sheetAutoSync ? 'Auto-Sync: ON' : 'Enable Auto-Sync'}
                            </span>
                          </button>

                          <button
                            type="button"
                            disabled={sheetBusy || unsyncedSheetLeads.length === 0}
                            onClick={() =>
                              setPendingSheetAction({
                                type: 'sync_leads',
                                leads: unsyncedSheetLeads,
                              })
                            }
                            className="px-4 py-2 rounded-lg bg-[#14291E] dark:bg-[#1D3527] hover:bg-[#1E3B2B] dark:hover:bg-[#284836] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            {sheetBusy ? (
                              <Loader2
                                className="w-3.5 h-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <FileSpreadsheet
                                className="w-3.5 h-3.5"
                                aria-hidden="true"
                              />
                            )}
                            <span>
                              Sync Pending to Sheet ({unsyncedSheetLeads.length})
                            </span>
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>

              {hasSheetsToken && (
                <div className="pt-4 border-t border-[#E4EDE0] dark:border-[#182920] space-y-4">
                  {connectedSheet ? (
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-lg border border-[#E4EDE0] dark:border-[#1A2D22] bg-[#F8FBF5] dark:bg-[#070D0A] p-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm font-bold text-[#14291E] dark:text-white truncate">
                            {connectedSheet.title}
                          </span>
                          {isSafeSpreadsheetUrl(connectedSheet.spreadsheetUrl) && (
                            <a
                              href={connectedSheet.spreadsheetUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#3E7817] dark:text-[#A8FF29] hover:underline"
                            >
                              <span>Open Sheet</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                        <p className="text-[11px] font-mono-tabular text-[#526E5E] dark:text-[#869C90] truncate">
                          ID: {connectedSheet.spreadsheetId}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        <label className="text-xs font-medium text-[#4D6A59] dark:text-[#8FA599] inline-flex items-center gap-2">
                          <span>Tab:</span>
                          <select
                            aria-label="Target spreadsheet tab"
                            value={selectedSheetTab}
                            onChange={(e) => handleTabChange(e.target.value)}
                            className="rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-white dark:bg-[#0B120E] px-2.5 py-1.5 text-xs font-medium text-[#14291E] dark:text-white focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29]"
                          >
                            {connectedSheet.sheets.map((tab) => (
                              <option key={tab.sheetId} value={tab.title}>
                                {tab.title}
                              </option>
                            ))}
                          </select>
                        </label>
                        <button
                          type="button"
                          onClick={handleDisconnectSheet}
                          className="px-3 py-1.5 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-medium text-[#4D6A59] dark:text-[#96AAA0] hover:text-red-600 dark:hover:text-red-400 hover:border-red-400 transition-colors cursor-pointer"
                        >
                          Change Sheet
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col md:flex-row gap-3">
                      <input
                        type="url"
                        value={sheetUrlInput}
                        onChange={(e) => setSheetUrlInput(e.target.value)}
                        placeholder="Paste Google Sheet URL (https://docs.google.com/spreadsheets/d/...) or Spreadsheet ID"
                        aria-label="Google Sheet URL or Spreadsheet ID"
                        className="flex-1 rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#FBFDF9] dark:bg-[#070D0A] px-3.5 py-2 text-xs text-[#14291E] dark:text-white placeholder:text-[#789182] focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29]"
                      />
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={sheetBusy || !sheetUrlInput.trim()}
                          onClick={handleConnectExistingSheet}
                          className="px-4 py-2 rounded-lg bg-[#14291E] dark:bg-[#A8FF29] text-white dark:text-[#050806] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          {sheetBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>Connect Sheet</span>
                        </button>
                        <button
                          type="button"
                          disabled={sheetBusy}
                          onClick={() => setPendingSheetAction({ type: 'create_sheet' })}
                          className="px-4 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Create New Sheet</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {sheetFeedback && (
                <div
                  role={sheetFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`flex items-start gap-2 rounded-lg border px-4 py-2.5 text-xs ${
                    sheetFeedback.type === 'success'
                      ? 'border-[#B9DBA3] dark:border-[#1E3B25] bg-[#EDF6E6] dark:bg-[#0D1E13] text-[#1E4B18] dark:text-[#A8FF29]'
                      : 'border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300'
                  }`}
                >
                  {sheetFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <span>{sheetFeedback.message}</span>
                </div>
              )}
            </div>

            {/* GoHighLevel CRM Sync Control Panel */}
            <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-6 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Plug
                      className="w-4 h-4 text-[#3E7817] dark:text-[#A8FF29]"
                      aria-hidden="true"
                    />
                    <h2 className="font-display text-lg font-bold text-[#14291E] dark:text-white">
                      GoHighLevel CRM Sync
                    </h2>
                  </div>
                  <p className="text-xs text-[#4D6A59] dark:text-[#8FA599]">
                    {ghlStatusLoading
                      ? 'Checking server-side GoHighLevel configuration...'
                      : ghlStatus?.configured
                        ? ghlStatus.mode === 'api_v2'
                          ? 'Connected via GoHighLevel API v2 (Contacts Upsert + Notes). New website inquiries also auto-sync on submission.'
                          : 'Connected via GoHighLevel Inbound Workflow Webhook. New website inquiries also auto-sync on submission.'
                        : 'Credentials not configured yet. Add GHL_WEBHOOK_URL (or GHL_API_KEY + GHL_LOCATION_ID) in AI Studio Settings → Secrets.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    disabled={ghlTesting || !ghlStatus?.configured}
                    onClick={handleTestGhl}
                    className="px-4 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${ghlTesting ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                    <span>
                      {ghlTesting
                        ? ghlStatus?.mode === 'webhook'
                          ? 'Sending Test...'
                          : 'Testing...'
                        : ghlStatus?.mode === 'webhook'
                          ? 'Send Test Webhook'
                          : 'Test Connection'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={
                      bulkSyncingGhl ||
                      !ghlStatus?.configured ||
                      unsyncedGhlLeads.length === 0
                    }
                    onClick={handleBulkSyncToGhl}
                    className="px-4 py-2 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    {bulkSyncingGhl ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                    ) : (
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {bulkSyncingGhl
                        ? 'Syncing...'
                        : `Sync Unsynced to GHL (${unsyncedGhlLeads.length})`}
                    </span>
                  </button>
                </div>
              </div>

              {!ghlStatusLoading && ghlStatus && !ghlStatus.configured && (
                <div className="pt-4 border-t border-[#E4EDE0] dark:border-[#182920] space-y-3">
                  <div className="flex flex-col md:flex-row gap-3">
                    <input
                      type="url"
                      value={ghlWebhookInput}
                      onChange={(e) => setGhlWebhookInput(e.target.value)}
                      placeholder="Paste GoHighLevel Inbound Webhook URL (https://services.leadconnectorhq.com/hooks/...)"
                      aria-label="GoHighLevel Inbound Webhook URL"
                      className="flex-1 rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#FBFDF9] dark:bg-[#070D0A] px-3.5 py-2 text-xs text-[#14291E] dark:text-white placeholder:text-[#789182] focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29]"
                    />
                    <button
                      type="button"
                      disabled={ghlConnecting || !ghlWebhookInput.trim()}
                      onClick={handleConnectGhlWebhook}
                      className="px-4 py-2 rounded-lg bg-[#14291E] dark:bg-[#A8FF29] text-white dark:text-[#050806] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {ghlConnecting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Plug className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {ghlConnecting
                          ? 'Connecting & Testing...'
                          : 'Connect & Send Test Request'}
                      </span>
                    </button>
                  </div>
                  <p className="text-[11px] text-[#526E5E] dark:text-[#869C90]">
                    This immediately sends a sample lead payload to GoHighLevel so{' '}
                    <strong>Check for new requests</strong> picks up your fields. To persist
                    across server restarts, also save the URL as{' '}
                    <code className="font-mono-tabular text-[#3E7817] dark:text-[#A8FF29]">
                      GHL_WEBHOOK_URL
                    </code>{' '}
                    in AI Studio <strong>Settings → Secrets</strong>.
                  </p>
                </div>
              )}

              {!ghlStatusLoading &&
                ghlStatus?.configured &&
                ghlStatus.webhookSource === 'session' && (
                  <div className="rounded-lg border border-[#E4EDE0] dark:border-[#1A2D22] bg-[#F8FBF5] dark:bg-[#070D0A] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#3D5748] dark:text-[#98ACA0]">
                    <p>
                      Connected to{' '}
                      <strong className="text-[#14291E] dark:text-white">
                        {ghlStatus.webhookHost || 'services.leadconnectorhq.com'}
                      </strong>{' '}
                      for this running session. Add it as{' '}
                      <code className="font-mono-tabular text-[#3E7817] dark:text-[#A8FF29]">
                        GHL_WEBHOOK_URL
                      </code>{' '}
                      in <strong>Settings → Secrets</strong> to keep it active after restarts.
                    </p>
                    <button
                      type="button"
                      disabled={ghlConnecting}
                      onClick={handleDisconnectGhlWebhook}
                      className="px-3 py-1.5 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-medium text-[#4D6A59] dark:text-[#96AAA0] hover:text-red-600 dark:hover:text-red-400 hover:border-red-400 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                    >
                      Change Webhook
                    </button>
                  </div>
                )}

              {ghlFeedback && (
                <div
                  role={ghlFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`flex items-start gap-2 rounded-lg border px-4 py-2.5 text-xs ${
                    ghlFeedback.type === 'success'
                      ? 'border-[#B9DBA3] dark:border-[#1E3B25] bg-[#EDF6E6] dark:bg-[#0D1E13] text-[#1E4B18] dark:text-[#A8FF29]'
                      : 'border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300'
                  }`}
                >
                  {ghlFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <span>{ghlFeedback.message}</span>
                </div>
              )}
            </div>

            {/* Lead Management Table / List */}
            <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] overflow-hidden">
              <div className="p-5 border-b border-[#E4EDE0] dark:border-[#182920] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['all', 'new', 'contacted', 'scheduled', 'closed'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer ${
                        statusFilter === tab
                          ? 'bg-[#14291E] dark:bg-[#A8FF29] text-white dark:text-[#050806]'
                          : 'bg-[#F0F5EC] dark:bg-[#101C15] text-[#4D6A59] dark:text-[#8FA599] hover:text-[#14291E] dark:hover:text-white'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 sm:flex-none sm:w-64">
                    <Search
                      className="w-4 h-4 text-[#6B8476] absolute left-3 top-1/2 -translate-y-1/2"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search leads..."
                      aria-label="Search leads"
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#FBFDF9] dark:bg-[#070D0A] text-xs text-[#14291E] dark:text-white placeholder:text-[#789182] focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29]"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={inquiries.length === 0}
                    onClick={handleExportCsv}
                    className="px-3.5 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Download className="w-3.5 h-3.5 text-[#3E7817] dark:text-[#A8FF29]" />
                    <span>Download CSV</span>
                  </button>
                </div>
              </div>

              {loadError && (
                <div
                  role="alert"
                  className="mx-5 mt-4 flex items-start gap-2 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-2.5 text-xs text-red-700 dark:text-red-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{loadError}</span>
                </div>
              )}

              {loading ? (
                <div className="p-12 text-center text-sm text-[#4D6A59] dark:text-[#8FA599] inline-flex items-center justify-center gap-2 w-full">
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Loading consultation inquiries...</span>
                </div>
              ) : filteredInquiries.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <p className="font-display text-base font-bold text-[#14291E] dark:text-white">
                    {inquiries.length === 0
                      ? 'No consultation inquiries yet'
                      : 'No matching inquiries found'}
                  </p>
                  <p className="text-xs text-[#547060] dark:text-[#7E9689]">
                    {inquiries.length === 0
                      ? 'Leads submitted on the homepage consultation form will appear here in real time.'
                      : 'Try clearing your search or status filter.'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-[#E4EDE0] dark:divide-[#182920]">
                  {filteredInquiries.map((lead) => {
                    const isSyncingGhl = Boolean(syncingGhlIds[lead.id]);
                    return (
                      <div
                        key={lead.id}
                        className="p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4 hover:bg-[#FAFDF8] dark:hover:bg-[#0D1611] transition-colors"
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono-tabular font-bold text-[#3E7817] dark:text-[#A8FF29]">
                              {lead.referenceId}
                            </span>
                            <span aria-hidden="true" className="text-[#8CA497]">
                              ·
                            </span>
                            <span className="font-display font-bold text-sm text-[#14291E] dark:text-white">
                              {lead.firstName} {lead.lastName}
                            </span>
                            <span aria-hidden="true" className="text-[#8CA497]">
                              ·
                            </span>
                            <span className="font-medium text-[#4D6A59] dark:text-[#9DB0A5]">
                              {lead.productInterest}
                            </span>
                          </div>

                          <p className="text-xs text-[#435E4E] dark:text-[#96AAA0] break-all">
                            {lead.email}
                            {lead.phone ? ` · ${lead.phone}` : ''}
                            {lead.company ? ` · ${lead.company}` : ''}
                          </p>

                          {lead.message && (
                            <p className="text-xs text-[#526E5E] dark:text-[#869C90] leading-relaxed max-w-2xl pt-0.5">
                              {lead.message}
                            </p>
                          )}

                          <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono-tabular text-[#5B7767] dark:text-[#789184]">
                            <span>
                              {lead.createdAt
                                ? lead.createdAt.toLocaleString('en-US', {
                                    month: 'short',
                                    day: '2-digit',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : 'Just now'}
                            </span>
                            <span aria-hidden="true">·</span>
                            {lead.syncedToSheet ? (
                              <span className="inline-flex items-center gap-1 text-[#3E7817] dark:text-[#A8FF29] font-semibold">
                                <Check className="w-3 h-3" aria-hidden="true" />
                                <span>
                                  Sheet{lead.sheetRowRange ? ` (${lead.sheetRowRange})` : ''}
                                </span>
                              </span>
                            ) : (
                              <span>Pending Sheet</span>
                            )}
                            <span aria-hidden="true">·</span>
                            {lead.syncedToGhl ? (
                              <span className="inline-flex items-center gap-1 text-[#3E7817] dark:text-[#A8FF29] font-semibold">
                                <Check className="w-3 h-3" aria-hidden="true" />
                                <span>
                                  GHL{lead.ghlContactId ? ` (${lead.ghlContactId})` : ''}
                                </span>
                              </span>
                            ) : (
                              <span>Pending GHL</span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            aria-label={`Status for ${lead.firstName} ${lead.lastName}`}
                            disabled={updatingId === lead.id}
                            value={lead.status}
                            onChange={(e) =>
                              handleStatusChange(lead.id, e.target.value as InquiryStatus)
                            }
                            className="rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#FBFDF9] dark:bg-[#070D0A] px-3 py-1.5 text-xs font-medium text-[#14291E] dark:text-white focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29]"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            disabled={sheetBusy || !sheetReady}
                            title={
                              sheetReady
                                ? lead.syncedToSheet
                                  ? 'Append another row for this lead to Google Sheets'
                                  : 'Append this lead row to your connected Google Sheet'
                                : 'Sign in with Google and connect a spreadsheet above first'
                            }
                            onClick={() =>
                              setPendingSheetAction({
                                type: 'sync_leads',
                                leads: [lead],
                              })
                            }
                            className="px-3 py-1.5 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            <FileSpreadsheet
                              className="w-3.5 h-3.5 text-[#3E7817] dark:text-[#A8FF29]"
                              aria-hidden="true"
                            />
                            <span>{lead.syncedToSheet ? 'Re-sync Sheet' : 'Sync Sheet'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={
                              isSyncingGhl || bulkSyncingGhl || !ghlStatus?.configured
                            }
                            title={
                              ghlStatus?.configured
                                ? lead.syncedToGhl
                                  ? 'Re-sync contact details to GoHighLevel'
                                  : 'Push lead to GoHighLevel CRM'
                                : 'Configure GoHighLevel secrets first'
                            }
                            onClick={() => handleSyncSingleToGhl(lead)}
                            className="px-3 py-1.5 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            {isSyncingGhl ? (
                              <Loader2
                                className="w-3.5 h-3.5 animate-spin"
                                aria-hidden="true"
                              />
                            ) : (
                              <Send
                                className="w-3.5 h-3.5 text-[#3E7817] dark:text-[#A8FF29]"
                                aria-hidden="true"
                              />
                            )}
                            <span>{lead.syncedToGhl ? 'Re-sync GHL' : 'Sync GHL'}</span>
                          </button>

                          {confirmDeleteId === lead.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={deletingId === lead.id}
                                onClick={() => handleDelete(lead.id)}
                                className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                              >
                                {deletingId === lead.id ? 'Deleting...' : 'Confirm'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2.5 py-1.5 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs text-[#4D6A59] dark:text-[#96AAA0] cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Delete inquiry ${lead.referenceId}`}
                              onClick={() => setConfirmDeleteId(lead.id)}
                              className="w-8 h-8 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-[#547060] dark:text-[#869C90] hover:text-red-600 dark:hover:text-red-400 hover:border-red-400 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Explicit Confirmation Dialog for all Google Sheets Write Operations */}
      {pendingSheetAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheet-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-md rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-[#EDF6E6] dark:bg-[#162B1E] text-[#3E7817] dark:text-[#A8FF29] flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3
                  id="sheet-confirm-title"
                  className="font-display text-base font-bold text-[#14291E] dark:text-white"
                >
                  {pendingSheetAction.type === 'create_sheet'
                    ? 'Create a New Google Sheet?'
                    : pendingSheetAction.type === 'enable_auto_sync'
                      ? 'Enable Automatic Google Sheets Sync?'
                      : `Append ${pendingSheetAction.leads.length} ${
                          pendingSheetAction.leads.length === 1 ? 'Row' : 'Rows'
                        } to Google Sheets?`}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close confirmation dialog"
                onClick={() => setPendingSheetAction(null)}
                className="text-[#547060] hover:text-[#14291E] dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {pendingSheetAction.type === 'create_sheet' && (
              <p className="text-xs text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
                This will create a new spreadsheet titled{' '}
                <strong className="text-[#14291E] dark:text-white">
                  &ldquo;SMART Power Living — Consultation Leads&rdquo;
                </strong>{' '}
                in your Google account with a{' '}
                <strong className="text-[#14291E] dark:text-white">
                  Consultation Leads
                </strong>{' '}
                tab and pre-formatted header columns.
              </p>
            )}

            {pendingSheetAction.type === 'enable_auto_sync' && (
              <div className="space-y-2 text-xs text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
                <p>
                  While this Admin Lead Inbox stays open with your active Google session, new
                  consultation inquiries will automatically append as rows to{' '}
                  <strong className="text-[#14291E] dark:text-white">
                    &ldquo;{connectedSheet?.title}&rdquo;
                  </strong>{' '}
                  (tab:{' '}
                  <strong className="text-[#14291E] dark:text-white">
                    {selectedSheetTab}
                  </strong>
                  ).
                </p>
                {pendingSheetAction.pendingCount > 0 && (
                  <p className="font-medium text-[#14291E] dark:text-white">
                    {pendingSheetAction.pendingCount} currently unsynced{' '}
                    {pendingSheetAction.pendingCount === 1 ? 'lead' : 'leads'} will be appended
                    immediately.
                  </p>
                )}
              </div>
            )}

            {pendingSheetAction.type === 'sync_leads' && (
              <div className="space-y-2.5 text-xs text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
                <p>
                  You are about to append{' '}
                  <strong className="text-[#14291E] dark:text-white">
                    {pendingSheetAction.leads.length}{' '}
                    {pendingSheetAction.leads.length === 1 ? 'lead row' : 'lead rows'}
                  </strong>{' '}
                  to{' '}
                  <strong className="text-[#14291E] dark:text-white">
                    &ldquo;{connectedSheet?.title}&rdquo;
                  </strong>{' '}
                  (tab:{' '}
                  <strong className="text-[#14291E] dark:text-white">
                    {selectedSheetTab}
                  </strong>
                  ).
                </p>
                <ul className="rounded-lg border border-[#E4EDE0] dark:border-[#1A2D22] bg-[#F8FBF5] dark:bg-[#070D0A] p-3 space-y-1 font-mono-tabular text-[11px] text-[#14291E] dark:text-[#D9E5DF]">
                  {pendingSheetAction.leads.slice(0, 5).map((item) => (
                    <li key={item.id} className="truncate">
                      {item.referenceId} · {item.firstName} {item.lastName} ({item.email})
                    </li>
                  ))}
                  {pendingSheetAction.leads.length > 5 && (
                    <li className="text-[#526E5E] dark:text-[#869C90]">
                      +{pendingSheetAction.leads.length - 5} more leads
                    </li>
                  )}
                </ul>
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPendingSheetAction(null)}
                className="px-4 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#4D6A59] dark:text-[#96AAA0] hover:text-[#14291E] dark:hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSheetAction}
                className="px-4 py-2 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white text-xs font-bold cursor-pointer"
              >
                {pendingSheetAction.type === 'create_sheet'
                  ? 'Confirm & Create'
                  : pendingSheetAction.type === 'enable_auto_sync'
                    ? 'Confirm & Enable Auto-Sync'
                    : 'Confirm & Append'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
