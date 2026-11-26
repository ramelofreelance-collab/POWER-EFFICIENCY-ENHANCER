import { useState, useEffect, FormEvent } from 'react';
import { User } from 'firebase/auth';
import {
  CheckCircle2,
  Check,
  ArrowRight,
  FileSpreadsheet,
  Plus,
  LogOut,
  ExternalLink,
  AlertCircle,
  Loader2,
  Link2,
  X,
} from 'lucide-react';
import {
  initGoogleAuth,
  signInWithGoogle,
  signOutGoogle,
  extractSpreadsheetId,
  fetchSpreadsheetMetadata,
  createConsultationSpreadsheet,
  appendConsultationLead,
  SheetMetadata,
  ConsultationLeadRow,
} from '../services/googleSheets';
import {
  ConsultationFormData,
  ConsultationField,
  FormErrors,
  MAX_MESSAGE_LENGTH,
  validateField,
  validateConsultationForm,
} from '../utils/formValidation';

interface InquiryFormProps {
  defaultProduct?: string;
}

interface SavedSheetPrefs {
  spreadsheetId: string;
  title: string;
  spreadsheetUrl: string;
  sheetName: string;
}

const SHEET_PREFS_KEY = 'spl_connected_google_sheet_v1';

function loadSavedSheetPrefs(): SavedSheetPrefs | null {
  try {
    const raw = window.localStorage.getItem(SHEET_PREFS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedSheetPrefs;
    if (parsed.spreadsheetId && parsed.sheetName) return parsed;
    return null;
  } catch {
    return null;
  }
}

function saveSheetPrefs(prefs: SavedSheetPrefs | null) {
  try {
    if (!prefs) {
      window.localStorage.removeItem(SHEET_PREFS_KEY);
    } else {
      window.localStorage.setItem(SHEET_PREFS_KEY, JSON.stringify(prefs));
    }
  } catch {
    // Ignore storage quota errors
  }
}

function GoogleSignInButton({
  onClick,
  loading,
}: {
  onClick: () => void;
  loading: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="inline-flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg bg-white hover:bg-[#F8FAFC] text-[#1F1F1F] border border-[#DADCE0] shadow-xs text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
    >
      <svg
        version="1.1"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 48 48"
        className="w-4 h-4 shrink-0"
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
      <span>{loading ? 'Signing in...' : 'Sign in with Google'}</span>
    </button>
  );
}

type PendingAction =
  | { type: 'append'; lead: ConsultationLeadRow }
  | { type: 'create-sheet' }
  | null;

export function InquiryForm({ defaultProduct = '' }: InquiryFormProps) {
  const [form, setForm] = useState<ConsultationFormData>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    company: '',
    productInterest: defaultProduct,
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<ConsultationField, boolean>>>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [submittedReceipt, setSubmittedReceipt] = useState<{
    refId: string;
    savedToSheet: boolean;
    sheetTitle?: string;
    updatedRange?: string;
    sheetUrl?: string;
  } | null>(null);

  // Google Auth & Sheets state
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [sheetInput, setSheetInput] = useState(() => loadSavedSheetPrefs()?.spreadsheetId || '');
  const [sheetMeta, setSheetMeta] = useState<SheetMetadata | null>(() => {
    const saved = loadSavedSheetPrefs();
    if (!saved) return null;
    return {
      spreadsheetId: saved.spreadsheetId,
      title: saved.title,
      spreadsheetUrl: saved.spreadsheetUrl,
      sheets: [{ sheetId: 0, title: saved.sheetName }],
    };
  });
  const [selectedTab, setSelectedTab] = useState<string>(
    () => loadSavedSheetPrefs()?.sheetName || ''
  );
  const [sheetLoading, setSheetLoading] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [showSheetConfig, setShowSheetConfig] = useState(false);

  // Explicit confirmation dialog state for all mutating Google Sheets API operations
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const [mutating, setMutating] = useState(false);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (user) => {
        setGoogleUser(user);
        setNeedsAuth(false);
      },
      () => {
        setGoogleUser(null);
        setNeedsAuth(true);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (defaultProduct) {
      setForm((prev) => ({ ...prev, productInterest: defaultProduct }));
    }
  }, [defaultProduct]);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setSheetError(null);
    try {
      const { user } = await signInWithGoogle();
      setGoogleUser(user);
      setNeedsAuth(false);
      setShowSheetConfig(true);

      // Refresh metadata if a spreadsheet ID was previously configured
      const saved = loadSavedSheetPrefs();
      if (saved?.spreadsheetId) {
        try {
          const meta = await fetchSpreadsheetMetadata(saved.spreadsheetId);
          setSheetMeta(meta);
          const matchingTab =
            meta.sheets.find((s) => s.title === saved.sheetName)?.title ||
            meta.sheets[0]?.title ||
            '';
          setSelectedTab(matchingTab);
          if (matchingTab) {
            saveSheetPrefs({
              spreadsheetId: meta.spreadsheetId,
              title: meta.title,
              spreadsheetUrl: meta.spreadsheetUrl,
              sheetName: matchingTab,
            });
          }
        } catch {
          // Keep panel open so user can pick or paste a valid sheet
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      setSheetError(msg);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutGoogle();
    setGoogleUser(null);
    setNeedsAuth(true);
    setSheetError(null);
  };

  const handleConnectExistingSheet = async () => {
    setSheetError(null);
    const id = extractSpreadsheetId(sheetInput);
    if (!id) {
      setSheetError('Paste a valid Google Sheets URL or Spreadsheet ID.');
      return;
    }

    setSheetLoading(true);
    try {
      const meta = await fetchSpreadsheetMetadata(id);
      setSheetMeta(meta);
      const firstTab = meta.sheets[0]?.title || '';
      setSelectedTab(firstTab);
      if (firstTab) {
        saveSheetPrefs({
          spreadsheetId: meta.spreadsheetId,
          title: meta.title,
          spreadsheetUrl: meta.spreadsheetUrl,
          sheetName: firstTab,
        });
      }
      setSheetInput(meta.spreadsheetId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to load spreadsheet.';
      setSheetError(msg);
      if (msg.toLowerCase().includes('session expired')) {
        setNeedsAuth(true);
      }
    } finally {
      setSheetLoading(false);
    }
  };

  const handleTabChange = (tabName: string) => {
    setSelectedTab(tabName);
    if (sheetMeta) {
      saveSheetPrefs({
        spreadsheetId: sheetMeta.spreadsheetId,
        title: sheetMeta.title,
        spreadsheetUrl: sheetMeta.spreadsheetUrl,
        sheetName: tabName,
      });
    }
  };

  const handleDisconnectSheet = () => {
    setSheetMeta(null);
    setSelectedTab('');
    setSheetInput('');
    saveSheetPrefs(null);
  };

  const handleFieldChange = (field: ConsultationField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (touched[field] || hasAttemptedSubmit) {
      const nextErr = validateField(field, value);
      setErrors((prev) => {
        if (!nextErr) {
          const { [field]: _removed, ...rest } = prev;
          return rest;
        }
        return { ...prev, [field]: nextErr };
      });
    }
  };

  const handleFieldBlur = (field: ConsultationField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const nextErr = validateField(field, form[field]);
    setErrors((prev) => {
      if (!nextErr) {
        const { [field]: _removed, ...rest } = prev;
        return rest;
      }
      return { ...prev, [field]: nextErr };
    });
  };

  const validate = (): boolean => {
    const next = validateConsultationForm(form);
    setErrors(next);
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      phone: true,
      company: true,
      productInterest: true,
      message: true,
    });

    const firstInvalidField = Object.keys(next)[0] as ConsultationField | undefined;
    if (firstInvalidField) {
      const el = document.getElementById(firstInvalidField);
      el?.focus();
    }
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSheetError(null);
    setHasAttemptedSubmit(true);
    if (!validate()) return;

    const refId = `SPL-${Math.floor(100000 + Math.random() * 900000)}`;
    const lead: ConsultationLeadRow = {
      timestamp: new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
      referenceId: refId,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      company: form.company.trim(),
      productInterest: form.productInterest,
      message: form.message.trim(),
    };

    // If connected to Google Sheets and authenticated, require explicit user confirmation before writing
    if (!needsAuth && sheetMeta && selectedTab) {
      setPendingAction({ type: 'append', lead });
      return;
    }

    // Otherwise show standard receipt (user can still connect a Google Sheet above)
    setSubmittedReceipt({
      refId,
      savedToSheet: false,
    });
  };

  const handleConfirmMutation = async () => {
    if (!pendingAction) return;
    setMutating(true);
    setSheetError(null);

    try {
      if (pendingAction.type === 'create-sheet') {
        const created = await createConsultationSpreadsheet();
        const firstTab = created.sheets[0]?.title || 'Consultation Leads';
        setSheetMeta(created);
        setSelectedTab(firstTab);
        setSheetInput(created.spreadsheetId);
        saveSheetPrefs({
          spreadsheetId: created.spreadsheetId,
          title: created.title,
          spreadsheetUrl: created.spreadsheetUrl,
          sheetName: firstTab,
        });
        setPendingAction(null);
      } else if (pendingAction.type === 'append' && sheetMeta && selectedTab) {
        const result = await appendConsultationLead(
          sheetMeta.spreadsheetId,
          selectedTab,
          pendingAction.lead
        );
        setSubmittedReceipt({
          refId: pendingAction.lead.referenceId,
          savedToSheet: true,
          sheetTitle: sheetMeta.title,
          updatedRange: result.updatedRange,
          sheetUrl: sheetMeta.spreadsheetUrl,
        });
        setPendingAction(null);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Google Sheets update failed.';
      setSheetError(msg);
      if (msg.toLowerCase().includes('session expired')) {
        setNeedsAuth(true);
      }
      setPendingAction(null);
    } finally {
      setMutating(false);
    }
  };

  const handleReset = () => {
    setForm({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      productInterest: defaultProduct,
      message: '',
    });
    setErrors({});
    setTouched({});
    setHasAttemptedSubmit(false);
    setSubmittedReceipt(null);
    setSheetError(null);
  };

  const getInputClass = (field: ConsultationField) => {
    const hasError = Boolean(errors[field]);
    const isValidTouched = Boolean(touched[field] && !hasError && form[field].trim());
    return `w-full rounded-lg border px-4 py-3 text-sm text-[#14291E] dark:text-white placeholder:text-[#789182] dark:placeholder:text-[#5B7265] bg-[#FBFDF9] dark:bg-[#070D0A] focus:outline-none transition-colors ${
      hasError
        ? 'border-red-500 dark:border-red-400 focus:border-red-600 dark:focus:border-red-400'
        : isValidTouched
          ? 'border-[#3E7817] dark:border-[#6EA826] focus:border-[#3E7817] dark:focus:border-[#A8FF29]'
          : 'border-[#C9D8C0] dark:border-[#1E3327] focus:border-[#3E7817] dark:focus:border-[#A8FF29]'
    }`;
  };

  const errorCount = Object.keys(errors).length;

  const isSheetReady = !needsAuth && Boolean(sheetMeta && selectedTab);

  return (
    <section
      id="inquire"
      className="py-20 sm:py-24 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F2F7EE] dark:bg-[#070C09]"
    >
      <div className="mx-auto max-w-[920px] px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
            Get Started Today
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#14291E] dark:text-white">
            Request Your{' '}
            <span className="text-[#3E7817] dark:text-[#A8FF29]">Free Consultation</span>
          </h2>
          <p className="text-base text-[#3D5748] dark:text-[#9DB0A5] leading-relaxed">
            Fill out the form below and one of our industrial automation and power efficiency
            experts will reach out within 24 hours.
          </p>
        </div>

        {/* Google Sheets Sync Destination Bar */}
        <div className="mb-6 rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <FileSpreadsheet
                className="w-5 h-5 text-[#3E7817] dark:text-[#A8FF29] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="font-display text-sm font-bold text-[#14291E] dark:text-white">
                  Google Sheets Destination
                </p>
                {needsAuth ? (
                  <p className="text-xs text-[#4D6A59] dark:text-[#8FA599]">
                    Sign in with Google to save consultation inquiries directly into your Google
                    Sheet.
                  </p>
                ) : isSheetReady && sheetMeta ? (
                  <p className="text-xs text-[#3E7817] dark:text-[#A8FF29] font-medium">
                    Connected to {sheetMeta.title} · Tab: {selectedTab}
                  </p>
                ) : (
                  <p className="text-xs text-[#4D6A59] dark:text-[#8FA599]">
                    Signed in as {googleUser?.email} · Select or create a Google Sheet below.
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {needsAuth ? (
                <GoogleSignInButton onClick={handleGoogleLogin} loading={isLoggingIn} />
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setShowSheetConfig((prev) => !prev)}
                    className="px-3.5 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {showSheetConfig ? 'Hide Settings' : 'Configure Sheet'}
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    aria-label="Sign out of Google"
                    className="px-3 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-medium text-[#4D6A59] dark:text-[#96AAA0] hover:text-[#14291E] dark:hover:text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {sheetError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{sheetError}</span>
            </div>
          )}

          {!needsAuth && (showSheetConfig || !isSheetReady) && (
            <div className="pt-4 border-t border-[#E4EDE0] dark:border-[#182920] space-y-4">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex-1">
                  <label htmlFor="sheetUrlInput" className="sr-only">
                    Google Sheet URL or Spreadsheet ID
                  </label>
                  <input
                    id="sheetUrlInput"
                    type="text"
                    value={sheetInput}
                    onChange={(e) => setSheetInput(e.target.value)}
                    placeholder="Paste your Google Sheet URL or Spreadsheet ID..."
                    className="w-full rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#FBFDF9] dark:bg-[#070D0A] px-3.5 py-2.5 text-xs text-[#14291E] dark:text-white placeholder:text-[#789182] focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleConnectExistingSheet}
                  disabled={sheetLoading}
                  className="px-4 py-2.5 rounded-lg bg-[#14291E] dark:bg-[#A8FF29] text-white dark:text-[#050806] text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  {sheetLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>Connect Sheet</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPendingAction({ type: 'create-sheet' })}
                  disabled={sheetLoading}
                  className="px-4 py-2.5 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                >
                  <Plus className="w-3.5 h-3.5 text-[#3E7817] dark:text-[#A8FF29]" aria-hidden="true" />
                  <span>Create New Sheet</span>
                </button>
              </div>

              {sheetMeta && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="worksheetTabSelect"
                      className="text-xs font-medium text-[#4D6A59] dark:text-[#8FA599]"
                    >
                      Worksheet Tab:
                    </label>
                    <select
                      id="worksheetTabSelect"
                      value={selectedTab}
                      onChange={(e) => handleTabChange(e.target.value)}
                      className="rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#FBFDF9] dark:bg-[#070D0A] px-3 py-1.5 text-xs font-medium text-[#14291E] dark:text-white focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29]"
                    >
                      {sheetMeta.sheets.map((tab) => (
                        <option key={tab.sheetId + tab.title} value={tab.title}>
                          {tab.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <a
                      href={sheetMeta.spreadsheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#3E7817] dark:text-[#A8FF29] hover:underline"
                    >
                      <span>Open Sheet</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={handleDisconnectSheet}
                      className="text-[#547060] dark:text-[#869C90] hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer"
                    >
                      Disconnect
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Main Consultation Form Card */}
        <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-6 sm:p-8 lg:p-10">
          {submittedReceipt ? (
            <div className="py-6 text-center space-y-5">
              <div className="w-14 h-14 rounded-full bg-[#EDF6E6] dark:bg-[#162B1E] text-[#3E7817] dark:text-[#A8FF29] mx-auto flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-[#14291E] dark:text-white">
                  {submittedReceipt.savedToSheet
                    ? 'Inquiry Saved to Google Sheets'
                    : 'Consultation Request Received'}
                </h3>
                <p className="text-sm text-[#435E4E] dark:text-[#9DB0A5] max-w-md mx-auto">
                  Thank you,{' '}
                  <strong className="text-[#14291E] dark:text-white">
                    {form.firstName} {form.lastName}
                  </strong>
                  . Our AVDTECH specialist will contact you at{' '}
                  <strong className="text-[#14291E] dark:text-white">{form.email}</strong> within
                  24 hours regarding the{' '}
                  <strong className="text-[#14291E] dark:text-white">
                    {form.productInterest}
                  </strong>
                  .
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <span className="font-mono-tabular text-xs font-semibold text-[#3E7817] dark:text-[#A8FF29] px-4 py-2 rounded-md border border-[#D4E1CC] dark:border-[#1E3327] bg-[#F7FAF4] dark:bg-[#070D0A]">
                  Reference ID: {submittedReceipt.refId}
                </span>
                {submittedReceipt.savedToSheet && submittedReceipt.updatedRange && (
                  <span className="font-mono-tabular text-xs font-medium text-[#4D6A59] dark:text-[#9DB0A5] px-4 py-2 rounded-md border border-[#D4E1CC] dark:border-[#1E3327] bg-[#F7FAF4] dark:bg-[#070D0A]">
                    Row Added: {submittedReceipt.updatedRange}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {submittedReceipt.sheetUrl && (
                  <a
                    href={submittedReceipt.sheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#14291E] dark:bg-[#A8FF29] text-white dark:text-[#050806] inline-flex items-center gap-2 transition-colors"
                  >
                    <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                    <span>View in Google Sheets</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-5 py-2.5 text-sm font-semibold rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-[#14291E] dark:text-white hover:bg-[#F2F7EE] dark:hover:bg-[#121F17] transition-colors cursor-pointer"
                >
                  Submit Another Inquiry
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {hasAttemptedSubmit && errorCount > 0 && (
                <div
                  role="alert"
                  aria-live="polite"
                  className="flex items-start gap-2.5 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs text-red-700 dark:text-red-300"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Please review and correct the{' '}
                    <strong>
                      {errorCount} highlighted {errorCount === 1 ? 'field' : 'fields'}
                    </strong>{' '}
                    below before submitting your inquiry.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    First Name *
                  </label>
                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    required
                    placeholder="John"
                    value={form.firstName}
                    aria-invalid={Boolean(errors.firstName)}
                    aria-describedby={errors.firstName ? 'firstName-error' : undefined}
                    onChange={(e) => handleFieldChange('firstName', e.target.value)}
                    onBlur={() => handleFieldBlur('firstName')}
                    className={getInputClass('firstName')}
                  />
                  {errors.firstName && (
                    <p
                      id="firstName-error"
                      role="alert"
                      className="flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errors.firstName}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    Last Name *
                  </label>
                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    autoComplete="family-name"
                    required
                    placeholder="Smith"
                    value={form.lastName}
                    aria-invalid={Boolean(errors.lastName)}
                    aria-describedby={errors.lastName ? 'lastName-error' : undefined}
                    onChange={(e) => handleFieldChange('lastName', e.target.value)}
                    onBlur={() => handleFieldBlur('lastName')}
                    className={getInputClass('lastName')}
                  />
                  {errors.lastName && (
                    <p
                      id="lastName-error"
                      role="alert"
                      className="flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errors.lastName}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                    >
                      Email Address *
                    </label>
                    {touched.email && !errors.email && form.email.trim() && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3E7817] dark:text-[#A8FF29]">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Valid format</span>
                      </span>
                    )}
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="john@company.com"
                    value={form.email}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                    onBlur={() => handleFieldBlur('email')}
                    className={getInputClass('email')}
                  />
                  {errors.email && (
                    <p
                      id="email-error"
                      role="alert"
                      className="flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errors.email}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="phone"
                      className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                    >
                      Phone Number
                    </label>
                    {touched.phone && !errors.phone && form.phone.trim() && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#3E7817] dark:text-[#A8FF29]">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Valid format</span>
                      </span>
                    )}
                  </div>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+63 917 000 0000"
                    value={form.phone}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'phone-error' : 'phone-hint'}
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                    onBlur={() => handleFieldBlur('phone')}
                    className={getInputClass('phone')}
                  />
                  {errors.phone ? (
                    <p
                      id="phone-error"
                      role="alert"
                      className="flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errors.phone}</span>
                    </p>
                  ) : (
                    <p id="phone-hint" className="text-xs text-[#547060] dark:text-[#7D9286]">
                      Optional · Include country or area code (7–15 digits)
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="company"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    Company Name
                  </label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    placeholder="Your Company Inc."
                    value={form.company}
                    aria-invalid={Boolean(errors.company)}
                    aria-describedby={errors.company ? 'company-error' : undefined}
                    onChange={(e) => handleFieldChange('company', e.target.value)}
                    onBlur={() => handleFieldBlur('company')}
                    className={getInputClass('company')}
                  />
                  {errors.company && (
                    <p
                      id="company-error"
                      role="alert"
                      className="flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errors.company}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="productInterest"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    Product Interest *
                  </label>
                  <select
                    id="productInterest"
                    name="productInterest"
                    required
                    value={form.productInterest}
                    aria-invalid={Boolean(errors.productInterest)}
                    aria-describedby={
                      errors.productInterest ? 'productInterest-error' : undefined
                    }
                    onChange={(e) => handleFieldChange('productInterest', e.target.value)}
                    onBlur={() => handleFieldBlur('productInterest')}
                    className={getInputClass('productInterest')}
                  >
                    <option value="" disabled>
                      Select a product...
                    </option>
                    <option value="Residential Package">Residential Package</option>
                    <option value="Commercial Package">Commercial Package</option>
                    <option value="Industrial Package">Industrial Package</option>
                    <option value="Business Opportunities">Business Opportunities</option>
                  </select>
                  {errors.productInterest && (
                    <p
                      id="productInterest-error"
                      role="alert"
                      className="flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errors.productInterest}</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="message"
                    className="block text-sm font-medium text-[#14291E] dark:text-[#E6EFEA]"
                  >
                    Tell Us About You
                  </label>
                  <span
                    className={`font-mono-tabular text-xs ${
                      form.message.trim().length > MAX_MESSAGE_LENGTH
                        ? 'text-red-600 dark:text-red-400 font-semibold'
                        : 'text-[#547060] dark:text-[#7D9286]'
                    }`}
                  >
                    {form.message.length}/{MAX_MESSAGE_LENGTH}
                  </span>
                </div>
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  placeholder="Describe your current electrical setup, monthly bill, challenges, or goals..."
                  value={form.message}
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'message-error' : undefined}
                  onChange={(e) => handleFieldChange('message', e.target.value)}
                  onBlur={() => handleFieldBlur('message')}
                  className={getInputClass('message')}
                />
                {errors.message && (
                  <p
                    id="message-error"
                    role="alert"
                    className="flex items-start gap-1.5 text-xs text-red-600 dark:text-red-400"
                  >
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errors.message}</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white font-display font-bold text-sm tracking-wide inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85B02] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B120E]"
              >
                <span>
                  {isSheetReady ? 'Submit Inquiry & Save to Google Sheet' : 'Submit Inquiry'}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <p className="text-center text-xs text-[#547060] dark:text-[#7D9286]">
                By submitting, you agree to our privacy policy. We will never share or sell your
                information.
              </p>
            </form>
          )}
        </div>
      </div>

      {/* Explicit Confirmation Modal for Mutating Google Sheets Operations */}
      {pendingAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="sheets-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-4"
          onClick={() => !mutating && setPendingAction(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[#D4E1CC] dark:border-[#1E3327] bg-white dark:bg-[#0B120E] text-[#14291E] dark:text-white shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E4EDE0] dark:border-[#182920] flex items-center justify-between gap-4">
              <h3 id="sheets-confirm-title" className="font-display text-lg font-bold">
                {pendingAction.type === 'create-sheet'
                  ? 'Create New Google Spreadsheet?'
                  : 'Save Inquiry Row to Google Sheet?'}
              </h3>
              <button
                type="button"
                disabled={mutating}
                aria-label="Cancel confirmation dialog"
                onClick={() => setPendingAction(null)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#547060] dark:text-[#8CA497] hover:bg-[#F2F7EE] dark:hover:bg-[#132119] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm">
              {pendingAction.type === 'create-sheet' ? (
                <div className="space-y-2.5 text-[#3D5748] dark:text-[#A4B7AC]">
                  <p>
                    This will create a new spreadsheet in your Google account titled{' '}
                    <strong className="text-[#14291E] dark:text-white">
                      SMART Power Living — Consultation Leads
                    </strong>{' '}
                    with a <strong className="text-[#14291E] dark:text-white">Consultation Leads</strong>{' '}
                    tab and column headers for all inquiry fields.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 text-[#3D5748] dark:text-[#A4B7AC]">
                  <p>
                    Confirm appending 1 new row to{' '}
                    <strong className="text-[#14291E] dark:text-white">
                      {sheetMeta?.title}
                    </strong>{' '}
                    (tab:{' '}
                    <strong className="text-[#14291E] dark:text-white">{selectedTab}</strong>):
                  </p>
                  <div className="rounded-lg border border-[#DCE6D5] dark:border-[#1A2D22] bg-[#F7FAF4] dark:bg-[#060C08] p-3.5 space-y-1.5 text-xs">
                    <p>
                      <span className="text-[#547060] dark:text-[#869C90]">Name:</span>{' '}
                      <strong className="text-[#14291E] dark:text-white">
                        {pendingAction.lead.firstName} {pendingAction.lead.lastName}
                      </strong>
                    </p>
                    <p>
                      <span className="text-[#547060] dark:text-[#869C90]">Email:</span>{' '}
                      <strong className="text-[#14291E] dark:text-white">
                        {pendingAction.lead.email}
                      </strong>
                    </p>
                    <p>
                      <span className="text-[#547060] dark:text-[#869C90]">Package:</span>{' '}
                      <strong className="text-[#14291E] dark:text-white">
                        {pendingAction.lead.productInterest}
                      </strong>
                    </p>
                    <p>
                      <span className="text-[#547060] dark:text-[#869C90]">Reference:</span>{' '}
                      <span className="font-mono-tabular text-[#3E7817] dark:text-[#A8FF29]">
                        {pendingAction.lead.referenceId}
                      </span>
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={mutating}
                  onClick={() => setPendingAction(null)}
                  className="px-4 py-2.5 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white hover:bg-[#F2F7EE] dark:hover:bg-[#121F17] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={mutating}
                  onClick={handleConfirmMutation}
                  className="px-5 py-2.5 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {mutating && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  <span>
                    {pendingAction.type === 'create-sheet'
                      ? 'Confirm & Create Sheet'
                      : 'Confirm & Save Row'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
