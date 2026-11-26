import { useState } from 'react';
import { Sun, Moon, MessageCircle, X, Copy, Check, ArrowRight } from 'lucide-react';

interface FloatingWidgetsProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onJumpToInquiry: () => void;
}

export function FloatingWidgets({
  isDark,
  onToggleTheme,
  onJumpToInquiry,
}: FloatingWidgetsProps) {
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState('Residential Package');
  const [note, setNote] = useState('');
  const [copied, setCopied] = useState(false);

  const composedMessage = `Hi SMART Power Living! I'm interested in the AVDTECH ${selectedPkg}.${
    note.trim() ? ` Details: ${note.trim()}` : ' Can I request a free consultation?'
  }`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(composedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      {/* Bottom-left Light / Dark Mode Switch */}
      <div className="fixed bottom-4 left-4 z-30">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          className="w-11 h-11 rounded-full border border-[#CBDAC3] dark:border-[#23382C] bg-white/95 dark:bg-[#0D1611]/95 text-[#14291E] dark:text-[#A8FF29] shadow-md hover:border-[#3E7817] dark:hover:border-[#A8FF29] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E7817] dark:focus-visible:ring-[#A8FF29]"
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* Bottom-right Quick WhatsApp / Consultation Drawer */}
      <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-3">
        {chatOpen && (
          <div className="w-80 sm:w-88 rounded-xl border border-[#D4E1CC] dark:border-[#1E3327] bg-white dark:bg-[#0B120E] shadow-2xl overflow-hidden">
            <div className="px-4 py-3.5 bg-[#14291E] dark:bg-[#102017] text-white flex items-center justify-between">
              <div>
                <p className="font-display text-sm font-bold">SMART Power Living Support</p>
                <p className="text-xs text-[#A7C4B4]">Authorized AVDTECH Distributor</p>
              </div>
              <button
                type="button"
                aria-label="Close chat panel"
                onClick={() => setChatOpen(false)}
                className="w-8 h-8 rounded-md flex items-center justify-center text-[#A7C4B4] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3.5 text-sm">
              <p className="text-xs text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
                Prepare your consultation message for our engineering specialists or jump directly
                to the full inquiry form.
              </p>

              <div className="space-y-1.5">
                <label
                  htmlFor="quickPkg"
                  className="block text-xs font-semibold text-[#14291E] dark:text-[#DCE8E1]"
                >
                  Select Package
                </label>
                <select
                  id="quickPkg"
                  value={selectedPkg}
                  onChange={(e) => setSelectedPkg(e.target.value)}
                  className="w-full rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#F7FAF4] dark:bg-[#060B08] px-3 py-2 text-xs text-[#14291E] dark:text-white focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29]"
                >
                  <option value="Residential Package">Residential Package (25A+ / 50A+)</option>
                  <option value="Commercial Package 1 & 2">Commercial Package 1 &amp; 2 (100A+)</option>
                  <option value="Industrial Package">Industrial Package</option>
                  <option value="Business Opportunities">Authorized Distributor Inquiry</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="quickNote"
                  className="block text-xs font-semibold text-[#14291E] dark:text-[#DCE8E1]"
                >
                  Optional Note
                </label>
                <textarea
                  id="quickNote"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Monthly bill or facility type..."
                  className="w-full rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#F7FAF4] dark:bg-[#060B08] px-3 py-2 text-xs text-[#14291E] dark:text-white placeholder:text-[#789182] focus:outline-none focus:border-[#3E7817] dark:focus:border-[#A8FF29]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex-1 py-2 px-3 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white hover:bg-[#F2F7EE] dark:hover:bg-[#121F17] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#3E7817] dark:text-[#A8FF29]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Message</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChatOpen(false);
                    onJumpToInquiry();
                  }}
                  className="flex-1 py-2 px-3 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Inquire Form</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          aria-label="Open quick consultation chat"
          aria-expanded={chatOpen}
          onClick={() => setChatOpen((prev) => !prev)}
          className="h-11 px-4 rounded-full bg-[#1E7A44] hover:bg-[#176437] text-white text-xs font-semibold shadow-lg inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A8FF29]"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>Quick Inquiry</span>
        </button>
      </div>
    </>
  );
}
