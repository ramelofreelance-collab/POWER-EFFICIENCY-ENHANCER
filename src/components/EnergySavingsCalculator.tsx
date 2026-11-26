import { useState, useMemo, useEffect } from 'react';
import { Home, Building2, ArrowRight, RotateCcw } from 'lucide-react';

export type UsageCategory = 'household' | 'commercial';
export type LoadIntensity = 'light' | 'typical' | 'heavy';

export interface SavingsEstimate {
  usageCategory: UsageCategory;
  monthlyBill: number;
  reductionRate: number;
  monthlySavings: number;
  newMonthlyBill: number;
  annualSavings: number;
  recommendedPackage: {
    name: string;
    slug: 'residential-package' | 'commercial-package' | 'industrial-package';
    inquiryValue: string;
    rating: string;
  };
}

interface EnergySavingsCalculatorProps {
  onNavigate?: (path: string, hash?: string) => void;
  onRequestQuote?: (packageInquiryValue: string) => void;
  onEstimateChange?: (estimate: SavingsEstimate) => void;
}

const HOUSEHOLD_PRESETS = [
  { label: 'Condo / Studio', bill: 5500, intensity: 'light' as LoadIntensity },
  { label: 'Family Home', bill: 13150, intensity: 'typical' as LoadIntensity },
  { label: 'Large Residence', bill: 28000, intensity: 'heavy' as LoadIntensity },
];

const COMMERCIAL_PRESETS = [
  { label: 'Retail / Cafe', bill: 35000, intensity: 'typical' as LoadIntensity },
  { label: 'Office / Clinic', bill: 75000, intensity: 'typical' as LoadIntensity },
  { label: 'Restaurant / Plant', bill: 180000, intensity: 'heavy' as LoadIntensity },
];

const INTENSITY_CONFIG: Record<
  UsageCategory,
  Record<LoadIntensity, { label: string; detail: string; rate: number }>
> = {
  household: {
    light: {
      label: 'Light Load',
      detail: '1–2 AC units, standard refrigerator & lighting',
      rate: 0.24,
    },
    typical: {
      label: 'Typical Home',
      detail: '2–4 AC units, fridge, water pump & home office',
      rate: 0.35,
    },
    heavy: {
      label: 'Heavy Inductive',
      detail: '4+ AC units, pool/pressure pumps & continuous cooling',
      rate: 0.41,
    },
  },
  commercial: {
    light: {
      label: 'Standard Office',
      detail: 'Lighting, workstations, printers & split-type AC',
      rate: 0.28,
    },
    typical: {
      label: 'Active Commercial',
      detail: 'Multiple chillers, HVAC, display freezers & POS',
      rate: 0.37,
    },
    heavy: {
      label: 'Continuous Motors',
      detail: 'Cold storage, compressors, pumps & industrial machinery',
      rate: 0.43,
    },
  },
};

function formatCurrency(value: number): string {
  return `₱${Math.round(value).toLocaleString()}`;
}

export function EnergySavingsCalculator({
  onNavigate,
  onRequestQuote,
  onEstimateChange,
}: EnergySavingsCalculatorProps) {
  const [usageCategory, setUsageCategory] = useState<UsageCategory>('household');
  const [monthlyBill, setMonthlyBill] = useState<number>(13150);
  const [intensity, setIntensity] = useState<LoadIntensity>('typical');
  const [billInputText, setBillInputText] = useState<string>('13150');

  const minBill = usageCategory === 'household' ? 2000 : 15000;
  const maxBill = usageCategory === 'household' ? 60000 : 350000;
  const step = usageCategory === 'household' ? 250 : 1000;

  const handleCategoryChange = (next: UsageCategory) => {
    setUsageCategory(next);
    const defaultBill = next === 'household' ? 13150 : 45000;
    setMonthlyBill(defaultBill);
    setBillInputText(String(defaultBill));
    setIntensity('typical');
  };

  const handleBillSliderChange = (val: number) => {
    setMonthlyBill(val);
    setBillInputText(String(val));
  };

  const handleBillTextChange = (raw: string) => {
    const digitsOnly = raw.replace(/[^\d]/g, '');
    setBillInputText(digitsOnly);
    const parsed = Number(digitsOnly);
    if (!Number.isNaN(parsed) && parsed > 0) {
      setMonthlyBill(Math.min(1000000, parsed));
    }
  };

  const handleBillTextBlur = () => {
    const clamped = Math.max(minBill, Math.min(1000000, monthlyBill || minBill));
    setMonthlyBill(clamped);
    setBillInputText(String(clamped));
  };

  const handleReset = () => {
    setUsageCategory('household');
    setMonthlyBill(13150);
    setBillInputText('13150');
    setIntensity('typical');
  };

  const estimate = useMemo<SavingsEstimate>(() => {
    const reductionRate = INTENSITY_CONFIG[usageCategory][intensity].rate;
    const monthlySavings = monthlyBill * reductionRate;
    const newMonthlyBill = Math.max(0, monthlyBill - monthlySavings);
    const annualSavings = monthlySavings * 12;

    let recommendedPackage: SavingsEstimate['recommendedPackage'];
    if (usageCategory === 'household' && monthlyBill <= 35000) {
      recommendedPackage = {
        name: 'Residential Package',
        slug: 'residential-package',
        inquiryValue: 'Residential Package',
        rating: monthlyBill <= 15000 ? '25A+ Unit' : '50A+ Unit',
      };
    } else if (monthlyBill >= 140000) {
      recommendedPackage = {
        name: 'Industrial Package',
        slug: 'industrial-package',
        inquiryValue: 'Industrial Package',
        rating: '50A+ / 100A+ Multi-Bay',
      };
    } else {
      recommendedPackage = {
        name: 'Commercial Package 1 & 2',
        slug: 'commercial-package',
        inquiryValue: 'Commercial Package',
        rating: '100A+ Commercial System',
      };
    }

    return {
      usageCategory,
      monthlyBill,
      reductionRate,
      monthlySavings,
      newMonthlyBill,
      annualSavings,
      recommendedPackage,
    };
  }, [usageCategory, monthlyBill, intensity]);

  useEffect(() => {
    onEstimateChange?.(estimate);
  }, [estimate, onEstimateChange]);

  const presets = usageCategory === 'household' ? HOUSEHOLD_PRESETS : COMMERCIAL_PRESETS;
  const reductionPct = Math.round(estimate.reductionRate * 100);
  const retainedPct = 100 - reductionPct;

  return (
    <section
      id="calculator"
      className="py-20 sm:py-24 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F7FAF4] dark:bg-[#050806]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
              Interactive Estimator
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#14291E] dark:text-white">
              Energy Savings{' '}
              <span className="text-[#3E7817] dark:text-[#A8FF29]">Calculator</span>
            </h2>
            <p className="text-base text-[#3D5748] dark:text-[#9DB0A5] leading-relaxed">
              Estimate your potential monthly and annual electricity bill reduction based on
              typical household or commercial usage patterns.
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="self-start md:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#435E4E] dark:text-[#9DB0A5] hover:text-[#14291E] dark:hover:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1C3025] bg-white dark:bg-[#0B120E] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Inputs Column */}
          <div className="lg:col-span-7 p-6 sm:p-8 space-y-7 border-b lg:border-b-0 lg:border-r border-[#E4EDE0] dark:border-[#182920]">
            {/* Usage Type Selector */}
            <div className="space-y-2.5">
              <span className="block text-sm font-semibold text-[#14291E] dark:text-white">
                1. Property Type
              </span>
              <div
                role="tablist"
                aria-label="Select property usage type"
                className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-[#EFF5EB] dark:bg-[#0F1A14] border border-[#D4E1CC] dark:border-[#1E3327]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={usageCategory === 'household'}
                  onClick={() => handleCategoryChange('household')}
                  className={`py-2.5 px-4 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                    usageCategory === 'household'
                      ? 'bg-white dark:bg-[#A8FF29] text-[#14291E] dark:text-[#050806] shadow-sm'
                      : 'text-[#435E4E] dark:text-[#96AAA0] hover:text-[#14291E] dark:hover:text-white'
                  }`}
                >
                  <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Household</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={usageCategory === 'commercial'}
                  onClick={() => handleCategoryChange('commercial')}
                  className={`py-2.5 px-4 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
                    usageCategory === 'commercial'
                      ? 'bg-white dark:bg-[#A8FF29] text-[#14291E] dark:text-[#050806] shadow-sm'
                      : 'text-[#435E4E] dark:text-[#96AAA0] hover:text-[#14291E] dark:hover:text-white'
                  }`}
                >
                  <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Commercial</span>
                </button>
              </div>
            </div>

            {/* Monthly Bill Slider + Direct Input + Presets */}
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  htmlFor="calc-bill-input"
                  className="text-sm font-semibold text-[#14291E] dark:text-white"
                >
                  2. Current Monthly Electricity Bill
                </label>
                <div className="flex items-center rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] bg-[#F7FAF4] dark:bg-[#070D0A] px-3 py-1.5">
                  <span className="text-sm font-semibold text-[#547060] dark:text-[#869C90] mr-1">
                    ₱
                  </span>
                  <input
                    id="calc-bill-input"
                    type="text"
                    inputMode="numeric"
                    value={billInputText}
                    onChange={(e) => handleBillTextChange(e.target.value)}
                    onBlur={handleBillTextBlur}
                    aria-label="Current monthly electricity bill in Pesos"
                    className="w-24 bg-transparent font-mono-tabular text-sm font-bold text-[#14291E] dark:text-[#A8FF29] focus:outline-none text-right"
                  />
                  <span className="text-xs text-[#547060] dark:text-[#869C90] ml-1.5">/mo</span>
                </div>
              </div>

              <input
                type="range"
                min={minBill}
                max={maxBill}
                step={step}
                value={Math.min(maxBill, Math.max(minBill, monthlyBill))}
                onChange={(e) => handleBillSliderChange(Number(e.target.value))}
                aria-label="Adjust monthly electricity bill"
                className="w-full accent-[#3E7817] dark:accent-[#A8FF29] cursor-pointer"
              />

              <div className="flex items-center justify-between text-xs font-mono-tabular text-[#547060] dark:text-[#7E9689]">
                <span>{formatCurrency(minBill)}</span>
                <span>{formatCurrency(maxBill)}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-[#547060] dark:text-[#849B8E] mr-1">
                  Quick presets:
                </span>
                {presets.map((preset) => {
                  const active = monthlyBill === preset.bill;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setMonthlyBill(preset.bill);
                        setBillInputText(String(preset.bill));
                        setIntensity(preset.intensity);
                      }}
                      className={`px-3 py-1.5 rounded-md border text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[#3E7817] dark:border-[#A8FF29] bg-[#EDF6E6] dark:bg-[#172A1E] text-[#14291E] dark:text-[#A8FF29]'
                          : 'border-[#D4E1CC] dark:border-[#1E3327] text-[#435E4E] dark:text-[#96AAA0] hover:border-[#3E7817] dark:hover:border-[#A8FF29]'
                      }`}
                    >
                      {preset.label} · {formatCurrency(preset.bill)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Appliance / Equipment Load Profile */}
            <div className="space-y-2.5">
              <span className="block text-sm font-semibold text-[#14291E] dark:text-white">
                3. Typical Equipment &amp; Inductive Load
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(['light', 'typical', 'heavy'] as LoadIntensity[]).map((tier) => {
                  const cfg = INTENSITY_CONFIG[usageCategory][tier];
                  const selected = intensity === tier;
                  return (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setIntensity(tier)}
                      className={`text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#3E7817] dark:border-[#A8FF29] bg-[#F2F8ED] dark:bg-[#112017]'
                          : 'border-[#D4E1CC] dark:border-[#1C3025] bg-[#FAFDF8] dark:bg-[#070D0A] hover:border-[#3E7817] dark:hover:border-[#A8FF29]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-xs font-bold text-[#14291E] dark:text-white">
                          {cfg.label}
                        </span>
                        <span className="font-mono-tabular text-xs font-bold text-[#3E7817] dark:text-[#A8FF29]">
                          ~{Math.round(cfg.rate * 100)}%
                        </span>
                      </div>
                      <p className="text-xs text-[#4D6A59] dark:text-[#8CA497] mt-1.5 leading-relaxed">
                        {cfg.detail}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Results Summary Column */}
          <div className="lg:col-span-5 p-6 sm:p-8 bg-[#F4F9F0] dark:bg-[#08100C] flex flex-col justify-between space-y-6">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                  Estimated Monthly Reduction · {reductionPct}%
                </p>
                <p className="font-mono-tabular text-4xl sm:text-5xl font-extrabold text-[#14291E] dark:text-[#A8FF29] mt-1.5">
                  {formatCurrency(estimate.monthlySavings)}
                  <span className="text-base font-semibold text-[#4D6A59] dark:text-[#8CA497]">
                    /mo
                  </span>
                </p>
              </div>

              {/* Proportional Visual Bill Split Bar */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-medium text-[#4D6A59] dark:text-[#8CA497]">
                  <span>Projected Bill ({retainedPct}%)</span>
                  <span className="text-[#3E7817] dark:text-[#A8FF29] font-semibold">
                    Savings ({reductionPct}%)
                  </span>
                </div>
                <div className="h-3 w-full rounded-full overflow-hidden bg-[#DCE7D5] dark:bg-[#192B21] flex">
                  <div
                    style={{ width: `${retainedPct}%` }}
                    className="h-full bg-[#354E40] dark:bg-[#3A5446] transition-all duration-200"
                  />
                  <div
                    style={{ width: `${reductionPct}%` }}
                    className="h-full bg-[#3E7817] dark:bg-[#A8FF29] transition-all duration-200"
                  />
                </div>
              </div>

              {/* Clean Metric Breakdown */}
              <div className="divide-y divide-[#DCE6D5] dark:divide-[#182920] border-t border-b border-[#DCE6D5] dark:border-[#182920] text-sm">
                <div className="py-3 flex items-center justify-between">
                  <span className="text-[#4D6A59] dark:text-[#96AAA0]">Current Monthly Bill</span>
                  <span className="font-mono-tabular font-semibold text-[#14291E] dark:text-white">
                    {formatCurrency(estimate.monthlyBill)}
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="text-[#4D6A59] dark:text-[#96AAA0]">Estimated New Bill</span>
                  <span className="font-mono-tabular font-bold text-[#14291E] dark:text-white">
                    {formatCurrency(estimate.newMonthlyBill)}
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="text-[#4D6A59] dark:text-[#96AAA0]">Estimated Annual Savings</span>
                  <span className="font-mono-tabular font-bold text-[#3E7817] dark:text-[#A8FF29]">
                    {formatCurrency(estimate.annualSavings)} / yr
                  </span>
                </div>
                <div className="py-3 flex items-center justify-between">
                  <span className="text-[#4D6A59] dark:text-[#96AAA0]">Recommended Package</span>
                  <span className="font-display font-bold text-[#14291E] dark:text-white text-right">
                    {estimate.recommendedPackage.name}
                    <span className="block font-mono-tabular text-[11px] font-medium text-[#3E7817] dark:text-[#A8FF29]">
                      {estimate.recommendedPackage.rating}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  if (onRequestQuote) {
                    onRequestQuote(estimate.recommendedPackage.inquiryValue);
                  } else {
                    onNavigate?.('/', 'inquire');
                  }
                }}
                className="w-full py-3.5 px-5 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Request Quote for {estimate.recommendedPackage.name}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate(`/products/${estimate.recommendedPackage.slug}`)}
                  className="w-full py-2.5 px-4 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] transition-colors cursor-pointer"
                >
                  Inspect {estimate.recommendedPackage.name} Specifications
                </button>
              )}

              <p className="text-[11px] text-[#547060] dark:text-[#7B9285] leading-relaxed">
                * Illustrative estimate only. Actual reduction depends on electrical load profile,
                inductive equipment mix, and utility rate structure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
