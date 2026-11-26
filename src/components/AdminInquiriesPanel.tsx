import { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Trash2,
  Check,
  Inbox,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  StoredInquiry,
  InquiryStatus,
  updateInquiryStatus,
} from '../services/inquiriesService';
import { formatUserFriendlyFirestoreError } from '../services/firebase';

interface AdminInquiriesPanelProps {
  inquiries: StoredInquiry[];
  loading: boolean;
  loadError: string | null;
  sheetReady: boolean;
  onRequestSyncLeads: (leads: StoredInquiry[]) => void;
  onRequestDeleteLead: (lead: StoredInquiry) => void;
}

const STATUS_OPTIONS: { value: InquiryStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'closed', label: 'Closed' },
];

export function AdminInquiriesPanel({
  inquiries,
  loading,
  loadError,
  sheetReady,
  onRequestSyncLeads,
  onRequestDeleteLead,
}: AdminInquiriesPanelProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | InquiryStatus>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const unsyncedLeads = useMemo(
    () => inquiries.filter((item) => !item.syncedToSheet),
    [inquiries]
  );

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return inquiries;
    return inquiries.filter((item) => item.status === statusFilter);
  }, [inquiries, statusFilter]);

  const handleStatusChange = async (id: string, nextStatus: InquiryStatus) => {
    setUpdatingId(id);
    setActionError(null);
    try {
      await updateInquiryStatus(id, nextStatus);
    } catch (err) {
      setActionError(formatUserFriendlyFirestoreError(err));
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="mb-6 rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] overflow-hidden">
      <div className="p-5 border-b border-[#E4EDE0] dark:border-[#182920] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Inbox
              className="w-4 h-4 text-[#3E7817] dark:text-[#A8FF29]"
              aria-hidden="true"
            />
            <h3 className="font-display text-sm font-bold text-[#14291E] dark:text-white">
              Submitted Consultation Inquiries
            </h3>
          </div>
          <p className="text-xs text-[#4D6A59] dark:text-[#8FA599] font-mono-tabular">
            {inquiries.length} total saved · {unsyncedLeads.length} pending Google Sheet sync
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {unsyncedLeads.length > 0 && (
            <button
              type="button"
              disabled={!sheetReady}
              title={
                sheetReady
                  ? 'Append all unsynced inquiries to your connected Google Sheet'
                  : 'Connect a Google Sheet above first'
              }
              onClick={() => onRequestSyncLeads(unsyncedLeads)}
              className="px-3.5 py-2 rounded-lg bg-[#14291E] dark:bg-[#A8FF29] text-white dark:text-[#050806] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sync {unsyncedLeads.length} to Sheet</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="px-5 py-3 border-b border-[#E4EDE0] dark:border-[#182920] flex flex-wrap items-center gap-1.5 bg-[#F8FBF5] dark:bg-[#080E0A]">
        {(['all', 'new', 'contacted', 'scheduled', 'closed'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer ${
              statusFilter === tab
                ? 'bg-[#14291E] dark:bg-[#A8FF29] text-white dark:text-[#050806]'
                : 'text-[#4D6A59] dark:text-[#8FA599] hover:text-[#14291E] dark:hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {(loadError || actionError) && (
        <div
          role="alert"
          className="mx-5 mt-4 flex items-start gap-2 rounded-lg border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{loadError || actionError}</span>
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-xs text-[#4D6A59] dark:text-[#8FA599] inline-flex items-center justify-center gap-2 w-full">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>Loading saved inquiries...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-center text-xs text-[#547060] dark:text-[#7E9689]">
          {inquiries.length === 0
            ? 'No consultation inquiries have been submitted yet. Submit the form below to test.'
            : 'No inquiries match the selected status filter.'}
        </div>
      ) : (
        <div className="divide-y divide-[#E4EDE0] dark:divide-[#182920] max-h-[420px] overflow-y-auto">
          {filtered.map((lead) => (
            <div
              key={lead.id}
              className="p-4 sm:px-5 flex flex-col md:flex-row md:items-start justify-between gap-4 hover:bg-[#FAFDF8] dark:hover:bg-[#0D1611] transition-colors"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-mono-tabular font-semibold text-[#3E7817] dark:text-[#A8FF29]">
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
                  <span className="text-[#4D6A59] dark:text-[#98ACA0] font-medium">
                    {lead.productInterest}
                  </span>
                </div>

                <p className="text-xs text-[#435E4E] dark:text-[#96AAA0] break-all">
                  {lead.email}
                  {lead.phone ? ` · ${lead.phone}` : ''}
                  {lead.company ? ` · ${lead.company}` : ''}
                </p>

                {lead.message && (
                  <p className="text-xs text-[#526E5E] dark:text-[#849B8E] line-clamp-2 pt-0.5">
                    {lead.message}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-[#5B7767] dark:text-[#789184] font-mono-tabular">
                  <span>
                    {lead.createdAt
                      ? lead.createdAt.toLocaleString('en-US', {
                          month: 'short',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : 'Just now'}
                  </span>
                  <span aria-hidden="true">·</span>
                  {lead.syncedToSheet ? (
                    <span className="inline-flex items-center gap-1 text-[#3E7817] dark:text-[#A8FF29] font-medium">
                      <Check className="w-3 h-3" aria-hidden="true" />
                      <span>Synced ({lead.sheetRowRange || 'Sheet'})</span>
                    </span>
                  ) : (
                    <span>Saved in Database · Not yet in Sheet</span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <select
                  aria-label={`Follow-up status for ${lead.firstName} ${lead.lastName}`}
                  disabled={updatingId === lead.id}
                  value={lead.status}
                  onChange={(e) =>
                    handleStatusChange(lead.id, e.target.value as InquiryStatus)
                  }
                  className="rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#FBFDF9] dark:bg-[#070D0A] px-2.5 py-1.5 text-xs font-medium text-[#14291E] dark:text-white focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29]"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                {!lead.syncedToSheet && (
                  <button
                    type="button"
                    disabled={!sheetReady}
                    title={
                      sheetReady
                        ? 'Save this lead row to your Google Sheet'
                        : 'Connect a Google Sheet above first'
                    }
                    onClick={() => onRequestSyncLeads([lead])}
                    className="px-2.5 py-1.5 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#3E7817] dark:text-[#A8FF29]" />
                    <span>Sync</span>
                  </button>
                )}

                <button
                  type="button"
                  aria-label={`Delete inquiry ${lead.referenceId}`}
                  onClick={() => onRequestDeleteLead(lead)}
                  className="w-8 h-8 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-[#547060] dark:text-[#869C90] hover:text-red-600 dark:hover:text-red-400 hover:border-red-400 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
