import { useState, useMemo } from 'react';

type ViewMode = 'monthly' | 'yearly';

const MONTHLY_FACTORS = [
  { label: 'Month 1', mult: 0.96, reduction: 0.34 },
  { label: 'Month 2', mult: 1.01, reduction: 0.36 },
  { label: 'Month 3', mult: 1.04, reduction: 0.37 },
  { label: 'Month 4', mult: 1.02, reduction: 0.38 },
  { label: 'Month 5', mult: 0.99, reduction: 0.38 },
  { label: 'Month 6', mult: 0.98, reduction: 0.39 },
];

const YEARLY_FACTORS = [
  { label: 'Year 1', mult: 12.0, reduction: 0.37 },
  { label: 'Year 2', mult: 12.4, reduction: 0.38 },
  { label: 'Year 3', mult: 12.8, reduction: 0.39 },
  { label: 'Year 4', mult: 13.2, reduction: 0.39 },
  { label: 'Year 5', mult: 13.6, reduction: 0.4 },
];

function formatPeso(amount: number): string {
  if (amount >= 1000000) {
    return `₱${(amount / 1000000).toFixed(2)}M`;
  }
  if (amount >= 1000) {
    return `₱${(amount / 1000).toFixed(1)}k`;
  }
  return `₱${Math.round(amount).toLocaleString()}`;
}

export function SavingsSection() {
  const [view, setView] = useState<ViewMode>('monthly');
  // Default 13,150/mo produces the exact 6-month benchmark: ₱78.9k Before, ₱49.7k After, ₱29.2k (37%) Saved
  const [monthlyBill, setMonthlyBill] = useState<number>(13150);

  const chartData = useMemo(() => {
    const source = view === 'monthly' ? MONTHLY_FACTORS : YEARLY_FACTORS;
    return source.map((item) => {
      const before = monthlyBill * item.mult;
      const after = before * (1 - item.reduction);
      return {
        label: item.label,
        before,
        after,
        saved: before - after,
      };
    });
  }, [view, monthlyBill]);

  const totals = useMemo(() => {
    const totalBefore = chartData.reduce((acc, d) => acc + d.before, 0);
    const totalAfter = chartData.reduce((acc, d) => acc + d.after, 0);
    const totalSaved = totalBefore - totalAfter;
    const pct = totalBefore > 0 ? Math.round((totalSaved / totalBefore) * 100) : 37;
    return { totalBefore, totalAfter, totalSaved, pct };
  }, [chartData]);

  const maxValue = useMemo(
    () => Math.max(...chartData.map((d) => d.before), 1),
    [chartData]
  );

  return (
    <section
      id="savings"
      className="py-20 sm:py-24 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F2F7EE] dark:bg-[#070C09]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
              Real Savings, Real Results
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#14291E] dark:text-white">
              See Your{' '}
              <span className="text-[#3E7817] dark:text-[#A8FF29]">Energy Bill Drop</span>
            </h2>
            <p className="text-base text-[#3D5748] dark:text-[#9DB0A5] leading-relaxed">
              Customers see an average{' '}
              <strong className="font-semibold text-[#14291E] dark:text-white">
                37% reduction
              </strong>{' '}
              in energy costs after installing the Power Efficiency Enhancer. Adjust your monthly
              bill below to model your estimated projection.
            </p>
          </div>

          {/* Interactive Segmented Toggle */}
          <div
            role="tablist"
            aria-label="Savings projection view"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#E4EDE0] dark:bg-[#101C15] border border-[#D4E1CC] dark:border-[#1E3327] self-start lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === 'monthly'}
              onClick={() => setView('monthly')}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'monthly'
                  ? 'bg-white dark:bg-[#A8FF29] text-[#14291E] dark:text-[#050806] shadow-sm'
                  : 'text-[#446150] dark:text-[#9DB0A5] hover:text-[#14291E] dark:hover:text-white'
              }`}
            >
              Monthly View
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === 'yearly'}
              onClick={() => setView('yearly')}
              className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'yearly'
                  ? 'bg-white dark:bg-[#A8FF29] text-[#14291E] dark:text-[#050806] shadow-sm'
                  : 'text-[#446150] dark:text-[#9DB0A5] hover:text-[#14291E] dark:hover:text-white'
              }`}
            >
              Yearly View
            </button>
          </div>
        </div>

        {/* Single-elevation container */}
        <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] p-6 sm:p-8 space-y-8">
          {/* Interactive Monthly Bill Input */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E4EDE0] dark:border-[#182920]">
            <div>
              <label
                htmlFor="monthlyBillRange"
                className="block text-sm font-semibold text-[#14291E] dark:text-white"
              >
                Current Average Monthly Electricity Bill
              </label>
              <p className="text-xs text-[#547060] dark:text-[#849B8E] mt-0.5">
                Drag slider or select a preset to preview residential, commercial, or industrial scale
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                {[
                  { label: 'Home (₱13.2k)', val: 13150 },
                  { label: 'Shop (₱45k)', val: 45000 },
                  { label: 'Plant (₱180k)', val: 180000 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setMonthlyBill(preset.val)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap cursor-pointer ${
                      monthlyBill === preset.val
                        ? 'border-[#3E7817] dark:border-[#A8FF29] bg-[#EDF6E6] dark:bg-[#172A1E] text-[#14291E] dark:text-[#A8FF29]'
                        : 'border-[#D4E1CC] dark:border-[#1F3328] text-[#4C6858] dark:text-[#96AAA0] hover:border-[#3E7817] dark:hover:border-[#A8FF29]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <span className="font-mono-tabular text-lg font-bold text-[#14291E] dark:text-[#A8FF29] min-w-[100px] text-right">
                ₱{monthlyBill.toLocaleString()}/mo
              </span>
            </div>
          </div>

          <input
            id="monthlyBillRange"
            type="range"
            min={3000}
            max={250000}
            step={50}
            value={monthlyBill}
            onChange={(e) => setMonthlyBill(Number(e.target.value))}
            className="w-full accent-[#3E7817] dark:accent-[#A8FF29] cursor-pointer"
            aria-label="Current average monthly electricity bill in Philippine Pesos"
          />

          {/* Grouped Bar Comparison Chart */}
          <div className="pt-2">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <span className="text-xs font-medium text-[#526E5E] dark:text-[#849B8E]">
                {view === 'monthly'
                  ? '6-Month Electricity Expense Comparison'
                  : '5-Year Cumulative Electricity Cost Comparison'}
              </span>
              <div className="flex items-center gap-5 text-xs font-medium">
                <span className="inline-flex items-center gap-2 text-[#4B6657] dark:text-[#9BB0A4]">
                  <span className="w-3 h-3 rounded-xs bg-[#CBD5C9] dark:bg-[#2A3D33]" />
                  Before AVDTECH
                </span>
                <span className="inline-flex items-center gap-2 text-[#14291E] dark:text-white">
                  <span className="w-3 h-3 rounded-xs bg-[#3E7817] dark:bg-[#A8FF29]" />
                  After AVDTECH
                </span>
              </div>
            </div>

            <div
              className={`grid gap-3 sm:gap-5 items-end h-56 sm:h-64 pt-6 border-b border-[#E4EDE0] dark:border-[#182920] pb-2 ${
                view === 'monthly' ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-5'
              }`}
            >
              {chartData.map((bar) => {
                const beforePct = Math.max(12, Math.round((bar.before / maxValue) * 100));
                const afterPct = Math.max(8, Math.round((bar.after / maxValue) * 100));
                return (
                  <div
                    key={bar.label}
                    className="flex flex-col items-center h-full justify-end gap-2"
                  >
                    <div className="w-full flex items-end justify-center gap-1.5 sm:gap-2 h-full">
                      <div className="flex-1 max-w-[30px] h-full flex flex-col justify-end group relative">
                        <span className="font-mono-tabular text-[10px] text-center text-[#5A7566] dark:text-[#7E9689] mb-1 truncate">
                          {formatPeso(bar.before)}
                        </span>
                        <div
                          style={{ height: `${beforePct}%` }}
                          className="w-full rounded-t-sm bg-[#CBD5C9] dark:bg-[#26382E] transition-transform duration-200 origin-bottom"
                        />
                      </div>
                      <div className="flex-1 max-w-[30px] h-full flex flex-col justify-end group relative">
                        <span className="font-mono-tabular text-[10px] font-semibold text-center text-[#3E7817] dark:text-[#A8FF29] mb-1 truncate">
                          {formatPeso(bar.after)}
                        </span>
                        <div
                          style={{ height: `${afterPct}%` }}
                          className="w-full rounded-t-sm bg-[#3E7817] dark:bg-[#A8FF29] transition-transform duration-200 origin-bottom"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div
              className={`grid gap-3 sm:gap-5 pt-2.5 text-center text-xs font-medium text-[#4D6A59] dark:text-[#8EA498] ${
                view === 'monthly' ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-5'
              }`}
            >
              {chartData.map((bar) => (
                <div key={bar.label}>{bar.label}</div>
              ))}
            </div>
          </div>

          {/* Summary KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-[#E4EDE0] dark:border-[#182920]">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#526E5E] dark:text-[#869C90]">
                {view === 'monthly' ? '6-Month Cost · Before' : '5-Year Cost · Before'}
              </p>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#14291E] dark:text-white">
                {formatPeso(totals.totalBefore)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#526E5E] dark:text-[#869C90]">
                {view === 'monthly' ? '6-Month Cost · After' : '5-Year Cost · After'}
              </p>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#14291E] dark:text-white">
                {formatPeso(totals.totalAfter)}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#526E5E] dark:text-[#869C90]">
                Total Estimated Savings
              </p>
              <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#3E7817] dark:text-[#A8FF29]">
                {formatPeso(totals.totalSaved)}{' '}
                <span className="text-base font-semibold">({totals.pct}%)</span>
              </p>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs text-[#547060] dark:text-[#7D9286]">
          * Illustrative figures based on average customer results. Actual savings vary by usage,
          facility size, and electrical load.
        </p>
      </div>
    </section>
  );
}
