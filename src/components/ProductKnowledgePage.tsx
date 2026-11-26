import { useState, useMemo } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Calculator,
  CheckCircle2,
} from 'lucide-react';
import {
  KNOWLEDGE_SLIDES,
  TRAINING_OBJECTIVES,
  HIDDEN_INEFFICIENCIES,
  SITE_IMAGES,
} from '../data/siteData';
import { ResilientImage } from './ResilientImage';

interface ProductKnowledgePageProps {
  onNavigate: (path: string, hash?: string) => void;
}

export function ProductKnowledgePage({ onNavigate }: ProductKnowledgePageProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  // Interactive Power Factor Calculator state
  const [realPowerKw, setRealPowerKw] = useState(12);
  const [currentPf, setCurrentPf] = useState(0.74);
  const [targetPf, setTargetPf] = useState(0.95);
  const [voltage, setVoltage] = useState(230);
  const [monthlyKwhRate, setMonthlyKwhRate] = useState(12.5);

  const calc = useMemo(() => {
    const safeCurrentPf = Math.max(0.5, Math.min(0.98, currentPf));
    const safeTargetPf = Math.max(safeCurrentPf, Math.min(0.99, targetPf));
    const apparentBefore = realPowerKw / safeCurrentPf;
    const apparentAfter = realPowerKw / safeTargetPf;
    const reactiveBefore = Math.sqrt(Math.max(0, apparentBefore ** 2 - realPowerKw ** 2));
    const reactiveAfter = Math.sqrt(Math.max(0, apparentAfter ** 2 - realPowerKw ** 2));
    const kvarNeeded = Math.max(0, reactiveBefore - reactiveAfter);
    const currentBefore = (apparentBefore * 1000) / voltage;
    const currentAfter = (apparentAfter * 1000) / voltage;
    const currentReductionPct =
      currentBefore > 0 ? ((currentBefore - currentAfter) / currentBefore) * 100 : 0;
    const lineLossReductionPct =
      currentBefore > 0 ? (1 - (currentAfter / currentBefore) ** 2) * 100 : 0;
    const estimatedMonthlySavings = realPowerKw * 180 * monthlyKwhRate * (currentReductionPct / 100) * 0.45;

    return {
      apparentBefore,
      apparentAfter,
      reactiveBefore,
      reactiveAfter,
      kvarNeeded,
      currentBefore,
      currentAfter,
      currentReductionPct,
      lineLossReductionPct,
      estimatedMonthlySavings,
    };
  }, [realPowerKw, currentPf, targetPf, voltage, monthlyKwhRate]);

  const currentSlide = KNOWLEDGE_SLIDES[slideIdx];

  const prevSlide = () =>
    setSlideIdx((i) => (i === 0 ? KNOWLEDGE_SLIDES.length - 1 : i - 1));
  const nextSlide = () =>
    setSlideIdx((i) => (i === KNOWLEDGE_SLIDES.length - 1 ? 0 : i + 1));

  return (
    <div className="bg-[#F7FAF4] dark:bg-[#050806]">
      {/* Academy Header */}
      <section className="pt-10 pb-14 sm:pt-14 sm:pb-16 border-b border-[#DCE6D5] dark:border-[#16261E]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-6">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4D6A59] dark:text-[#96AAA0] hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-4">
              <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                Official Technical Academy · AVDTECH Masterclass
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#14291E] dark:text-white leading-[1.1]">
                Product Knowledge{' '}
                <span className="text-[#3E7817] dark:text-[#A8FF29]">Training Module</span>
              </h1>
              <p className="text-base sm:text-lg text-[#3D5748] dark:text-[#A4B7AC] leading-relaxed max-w-2xl">
                Understanding Electrical Efficiency, Power Factor Correction, and Power Quality
                Improvement for AVDTECH Power Efficiency Enhancers.
              </p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <a
                href="#slide-deck"
                className="px-4 py-2.5 rounded-lg bg-[#14291E] dark:bg-[#A8FF29] text-white dark:text-[#050806] text-xs font-bold whitespace-nowrap"
              >
                Browse Presentation Slides
              </a>
              <a
                href="#pf-calculator"
                className="px-4 py-2.5 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-[#14291E] dark:text-white text-xs font-semibold whitespace-nowrap hover:border-[#3E7817] dark:hover:border-[#A8FF29] transition-colors"
              >
                Power Factor Calculator
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Presentation Slide Deck */}
      <section id="slide-deck" className="py-16 sm:py-20 bg-[#F2F7EE] dark:bg-[#070C09]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                Official Presentation Slides
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#14291E] dark:text-white">
                Interactive Slide Deck
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevSlide}
                className="px-3 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] bg-white dark:bg-[#0B120E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
              <span className="font-mono-tabular text-xs font-semibold text-[#4D6A59] dark:text-[#9DB0A5] px-2">
                {slideIdx + 1} / {KNOWLEDGE_SLIDES.length}
              </span>
              <button
                type="button"
                onClick={nextSlide}
                className="px-3 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] bg-white dark:bg-[#0B120E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setFullscreen((f) => !f)}
                aria-label={fullscreen ? 'Exit expanded slide view' : 'Expand slide view'}
                className="px-3 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] bg-white dark:bg-[#0B120E] text-xs font-semibold text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] inline-flex items-center gap-1.5 cursor-pointer"
              >
                {fullscreen ? (
                  <>
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>Standard</span>
                  </>
                ) : (
                  <>
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Fullscreen</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div
            className={`${
              fullscreen
                ? 'fixed inset-0 z-50 bg-[#050806] p-6 sm:p-10 flex flex-col justify-center overflow-y-auto'
                : ''
            }`}
          >
            {fullscreen && (
              <div className="max-w-5xl w-full mx-auto flex justify-end mb-4">
                <button
                  type="button"
                  onClick={() => setFullscreen(false)}
                  className="px-4 py-2 rounded-lg border border-[#243B2E] text-xs font-semibold text-white hover:border-[#A8FF29] cursor-pointer"
                >
                  Close Fullscreen
                </button>
              </div>
            )}

            <div className="max-w-5xl w-full mx-auto rounded-xl border border-[#D4E1CC] dark:border-[#1E3327] bg-white dark:bg-[#0B120E] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <p className="font-mono-tabular text-xs font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                    {currentSlide.module}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#14291E] dark:text-white leading-snug">
                    {currentSlide.title}
                  </h3>
                  <p className="text-sm font-medium text-[#4D6A59] dark:text-[#8CA497]">
                    {currentSlide.subtitle}
                  </p>
                  <ul className="space-y-3 pt-2">
                    {currentSlide.keyPoints.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2.5 text-sm text-[#2C4637] dark:text-[#D7E4DC] leading-relaxed"
                      >
                        <CheckCircle2
                          className="w-4 h-4 text-[#3E7817] dark:text-[#A8FF29] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#E4EDE0] dark:border-[#182920] text-xs text-[#4D6A59] dark:text-[#8CA497]">
                  <strong className="text-[#14291E] dark:text-white">Engineering Note:</strong>{' '}
                  {currentSlide.technicalNote}
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#09100C] relative min-h-[260px]">
                <ResilientImage
                  src={
                    slideIdx % 2 === 0 ? SITE_IMAGES.techEst : SITE_IMAGES.hero
                  }
                  alt={currentSlide.title}
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-white">
                  <p className="font-mono-tabular text-xs text-[#A8FF29]">
                    Slide 0{slideIdx + 1} of 0{KNOWLEDGE_SLIDES.length}
                  </p>
                  <p className="font-display text-sm font-bold mt-0.5">
                    AVDTECH International · Technical Standards
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Slide Module Selector */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {KNOWLEDGE_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSlideIdx(idx)}
                className={`text-left p-3 rounded-lg border text-xs transition-colors cursor-pointer ${
                  slideIdx === idx
                    ? 'border-[#3E7817] dark:border-[#A8FF29] bg-white dark:bg-[#111E16] text-[#14291E] dark:text-white font-semibold'
                    : 'border-[#D4E1CC] dark:border-[#1A2D22] bg-transparent text-[#4D6A59] dark:text-[#8CA497] hover:border-[#3E7817] dark:hover:border-[#A8FF29]'
                }`}
              >
                <span className="block font-mono-tabular text-[11px] text-[#3E7817] dark:text-[#A8FF29]">
                  0{s.id}
                </span>
                <span className="line-clamp-2 mt-0.5">{s.title}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Power Factor Calculator */}
      <section
        id="pf-calculator"
        className="py-16 sm:py-20 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F7FAF4] dark:bg-[#050806]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2.5 mb-10">
            <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29] inline-flex items-center gap-1.5">
              <Calculator className="w-4 h-4" aria-hidden="true" />
              <span>Interactive Electrical Physics Tool</span>
            </p>
            <h2 className="font-display text-3xl font-extrabold text-[#14291E] dark:text-white">
              Power Factor &amp; Efficiency Calculator
            </h2>
            <p className="text-sm text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
              Model how improving your facility&apos;s power factor lowers apparent kVA demand,
              reduces circulating line amperes, and cuts I²R conductor heat losses.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 rounded-xl border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] p-6 space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <label htmlFor="realPower" className="font-medium text-[#14291E] dark:text-white">
                    Active Load (Real Power, kW)
                  </label>
                  <span className="font-mono-tabular font-bold text-[#3E7817] dark:text-[#A8FF29]">
                    {realPowerKw} kW
                  </span>
                </div>
                <input
                  id="realPower"
                  type="range"
                  min={2}
                  max={100}
                  step={1}
                  value={realPowerKw}
                  onChange={(e) => setRealPowerKw(Number(e.target.value))}
                  className="w-full accent-[#3E7817] dark:accent-[#A8FF29] cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <label htmlFor="currentPf" className="font-medium text-[#14291E] dark:text-white">
                    Existing Power Factor (Before)
                  </label>
                  <span className="font-mono-tabular font-bold text-[#E85B02]">
                    {currentPf.toFixed(2)} PF
                  </span>
                </div>
                <input
                  id="currentPf"
                  type="range"
                  min={0.55}
                  max={0.92}
                  step={0.01}
                  value={currentPf}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setCurrentPf(next);
                    if (targetPf < next) setTargetPf(Math.min(0.99, next + 0.05));
                  }}
                  className="w-full accent-[#E85B02] cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <label htmlFor="targetPf" className="font-medium text-[#14291E] dark:text-white">
                    Corrected Power Factor (Target)
                  </label>
                  <span className="font-mono-tabular font-bold text-[#3E7817] dark:text-[#A8FF29]">
                    {targetPf.toFixed(2)} PF
                  </span>
                </div>
                <input
                  id="targetPf"
                  type="range"
                  min={Math.min(0.98, Number((currentPf + 0.02).toFixed(2)))}
                  max={0.99}
                  step={0.01}
                  value={targetPf}
                  onChange={(e) => setTargetPf(Number(e.target.value))}
                  className="w-full accent-[#3E7817] dark:accent-[#A8FF29] cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="space-y-1">
                  <label htmlFor="voltageInput" className="text-xs font-medium text-[#4D6A59] dark:text-[#8CA497]">
                    Line Voltage (V)
                  </label>
                  <select
                    id="voltageInput"
                    value={voltage}
                    onChange={(e) => setVoltage(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#F7FAF4] dark:bg-[#070D0A] px-3 py-2 text-sm font-mono-tabular text-[#14291E] dark:text-white"
                  >
                    <option value={220}>220 V</option>
                    <option value={230}>230 V</option>
                    <option value={240}>240 V</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="rateInput" className="text-xs font-medium text-[#4D6A59] dark:text-[#8CA497]">
                    Utility Rate (₱ / kWh)
                  </label>
                  <input
                    id="rateInput"
                    type="number"
                    min={5}
                    max={30}
                    step={0.5}
                    value={monthlyKwhRate}
                    onChange={(e) => setMonthlyKwhRate(Math.max(1, Number(e.target.value)))}
                    className="w-full rounded-lg border border-[#C9D8C0] dark:border-[#1E3327] bg-[#F7FAF4] dark:bg-[#070D0A] px-3 py-2 text-sm font-mono-tabular text-[#14291E] dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] p-6 flex flex-col justify-between space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-[#F4F9F0] dark:bg-[#070E0A] border border-[#E4EDE0] dark:border-[#182920]">
                  <p className="text-xs text-[#526E5E] dark:text-[#869C90]">Apparent Power</p>
                  <p className="font-mono-tabular text-lg font-bold text-[#14291E] dark:text-white mt-1">
                    {calc.apparentBefore.toFixed(1)} → {calc.apparentAfter.toFixed(1)} kVA
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[#F4F9F0] dark:bg-[#070E0A] border border-[#E4EDE0] dark:border-[#182920]">
                  <p className="text-xs text-[#526E5E] dark:text-[#869C90]">Line Current Draw</p>
                  <p className="font-mono-tabular text-lg font-bold text-[#14291E] dark:text-white mt-1">
                    {calc.currentBefore.toFixed(1)} → {calc.currentAfter.toFixed(1)} A
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[#F4F9F0] dark:bg-[#070E0A] border border-[#E4EDE0] dark:border-[#182920]">
                  <p className="text-xs text-[#526E5E] dark:text-[#869C90]">Current Reduction</p>
                  <p className="font-mono-tabular text-2xl font-bold text-[#3E7817] dark:text-[#A8FF29] mt-1">
                    -{calc.currentReductionPct.toFixed(1)}%
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-[#F4F9F0] dark:bg-[#070E0A] border border-[#E4EDE0] dark:border-[#182920]">
                  <p className="text-xs text-[#526E5E] dark:text-[#869C90]">I²R Heat Loss Drop</p>
                  <p className="font-mono-tabular text-2xl font-bold text-[#3E7817] dark:text-[#A8FF29] mt-1">
                    -{calc.lineLossReductionPct.toFixed(1)}%
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#E4EDE0] dark:border-[#182920] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#526E5E] dark:text-[#869C90]">
                    Capacitive Compensation Needed
                  </p>
                  <p className="font-mono-tabular text-xl font-bold text-[#14291E] dark:text-white">
                    {calc.kvarNeeded.toFixed(2)} kVAR
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#526E5E] dark:text-[#869C90]">
                    Est. Monthly Efficiency Gain
                  </p>
                  <p className="font-mono-tabular text-xl font-bold text-[#3E7817] dark:text-[#A8FF29]">
                    ~₱{Math.round(calc.estimatedMonthlySavings).toLocaleString()}/mo
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Training Objectives & Real vs Reactive Power */}
      <section className="py-16 sm:py-20 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F2F7EE] dark:bg-[#070C09]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 space-y-16">
          {/* Real Power vs Reactive Power */}
          <div className="space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                Module 4 Physics
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#14291E] dark:text-white">
                Real Power (kW) vs. Reactive Power (kVAR)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] p-6 space-y-3">
                <p className="font-mono-tabular text-xs font-bold text-[#3E7817] dark:text-[#A8FF29]">
                  kW · Useful Energy
                </p>
                <h3 className="font-display text-xl font-bold text-[#14291E] dark:text-white">
                  Real Power (kW)
                </h3>
                <p className="text-sm text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
                  The actual power that performs useful work — running motors, lighting, air
                  conditioning, and refrigeration. This is the energy you turn into productive
                  output.
                </p>
                <p className="text-xs text-[#547060] dark:text-[#7E9689] pt-2 border-t border-[#E4EDE0] dark:border-[#182920]">
                  Examples: Lighting, computer logic processing, heater filaments, conveyor motion.
                </p>
              </div>

              <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] p-6 space-y-3">
                <p className="font-mono-tabular text-xs font-bold text-[#E85B02]">
                  kVAR · Circulating Energy
                </p>
                <h3 className="font-display text-xl font-bold text-[#14291E] dark:text-white">
                  Reactive Power (kVAR)
                </h3>
                <p className="text-sm text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
                  Power that circulates in the system without performing direct work. Required by
                  inductive coils to sustain magnetic fields — creating extra electrical demand
                  without delivering mechanical output.
                </p>
                <p className="text-xs text-[#547060] dark:text-[#7E9689] pt-2 border-t border-[#E4EDE0] dark:border-[#182920]">
                  Primary Sources: Air conditioner compressors, water pumps, transformers, welding
                  equipment.
                </p>
              </div>
            </div>
          </div>

          {/* 6 Hidden Inefficiencies */}
          <div className="space-y-8">
            <div className="max-w-2xl space-y-2">
              <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                Module 3 Breakdown
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#14291E] dark:text-white">
                Why Do We Need Electrical Efficiency?
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {HIDDEN_INEFFICIENCIES.map((item, idx) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] p-6 space-y-2"
                >
                  <span className="font-mono-tabular text-xs font-bold text-[#3E7817] dark:text-[#A8FF29]">
                    0{idx + 1}.
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#14291E] dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Training Objectives List */}
          <div className="space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#14291E] dark:text-white">
              Training Objectives &amp; Compliant Product Claims
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {TRAINING_OBJECTIVES.map((obj) => (
                <div
                  key={obj.title}
                  className="flex items-start gap-3 p-4 rounded-lg border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E]"
                >
                  <CheckCircle2
                    className="w-4 h-4 text-[#3E7817] dark:text-[#A8FF29] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-sm font-bold text-[#14291E] dark:text-white">
                      {obj.title}
                    </p>
                    <p className="text-xs text-[#4D6A59] dark:text-[#96AAA0] mt-0.5 leading-relaxed">
                      {obj.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
