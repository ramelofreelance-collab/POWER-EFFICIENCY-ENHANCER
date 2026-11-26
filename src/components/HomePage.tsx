import { useState, useCallback } from 'react';
import { ArrowRight, BookOpen, ShieldCheck } from 'lucide-react';
import {
  PACKAGES,
  TRUST_STATS,
  WHY_CHOOSE_ITEMS,
  HOW_IT_WORKS_STEPS,
  SITE_IMAGES,
} from '../data/siteData';
import { ResilientImage } from './ResilientImage';
import {
  EnergySavingsCalculator,
  SavingsEstimate,
} from './EnergySavingsCalculator';
import { SavingsSection } from './SavingsSection';
import { DemosSection } from './DemosSection';
import { InquiryForm } from './InquiryForm';

interface HomePageProps {
  onNavigate: (path: string, hash?: string) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const [estimate, setEstimate] = useState<SavingsEstimate | null>(null);
  const [requestedProduct, setRequestedProduct] = useState<string>('');

  const handleEstimateChange = useCallback((next: SavingsEstimate) => {
    setEstimate(next);
  }, []);

  const handleRequestQuote = useCallback(
    (packageInquiryValue: string) => {
      setRequestedProduct(packageInquiryValue);
      onNavigate('/', 'inquire');
    },
    [onNavigate]
  );
  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#F7FAF4] dark:bg-[#050806] pt-14 pb-20 sm:pt-20 sm:pb-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top_right,rgba(168,255,41,0.14),transparent_60%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(168,255,41,0.12),transparent_62%)]"
        />
        <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-5">
                <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                  Residential, Commercial &amp; Industrial Solutions · Authorized AVDTECH Distributor
                </p>

                <h1 className="font-display text-[clamp(2.35rem,4.4vw,3.75rem)] font-extrabold leading-[1.08] tracking-tight text-[#14291E] dark:text-white">
                  Smart Power.{' '}
                  <span className="text-[#3E7817] dark:text-[#A8FF29]">Better Efficiency.</span>
                </h1>

                <p className="text-base sm:text-lg text-[#3D5748] dark:text-[#A8BBB0] leading-relaxed max-w-xl">
                  Premium residential and industrial power stabilization device that delivers{' '}
                  <strong className="font-semibold text-[#14291E] dark:text-white">
                    higher efficiency
                  </strong>{' '}
                  and helps reduce operational costs by up to{' '}
                  <strong className="font-semibold text-[#3E7817] dark:text-[#A8FF29]">45%</strong>.
                </p>

                <div className="rounded-lg border border-[#D4E1CC] dark:border-[#1E3327] bg-white dark:bg-[#0B120E] p-4 max-w-xl">
                  <p className="font-display text-sm font-bold text-[#14291E] dark:text-white">
                    Smoother Power, Mas Protektadong Appliances.
                  </p>
                  <p className="text-sm text-[#435E4E] dark:text-[#96AAA0] mt-1">
                    Kilalanin ang Power Efficiency Enhancer by AVDTECH International — engineered
                    with Electricity Stabilization Technology (EST).
                  </p>
                </div>
              </div>

              <div className="space-y-5 pt-2">
                <div className="flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('/', 'inquire')}
                    className="px-6 py-3.5 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white font-display font-bold text-sm tracking-wide inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85B02] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050806]"
                  >
                    <span>Request a Free Consultation</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('/product-knowledge')}
                    className="px-5 py-3.5 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] bg-white dark:bg-[#0B120E] hover:border-[#3E7817] dark:hover:border-[#A8FF29] text-[#14291E] dark:text-white font-display font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-[#3E7817] dark:text-[#A8FF29]" aria-hidden="true" />
                    <span>Product Knowledge</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#526E5E] dark:text-[#869C90]">
                  <span>Free Consultation</span>
                  <span aria-hidden="true">·</span>
                  <span>No Obligation</span>
                  <span aria-hidden="true">·</span>
                  <span>Response Within 24hrs</span>
                </div>
              </div>
            </div>

            {/* Right Dominant Visual Carrier */}
            <div className="lg:col-span-6 flex">
              <div className="relative w-full rounded-xl overflow-hidden border border-[#D4E1CC] dark:border-[#1E3327] bg-[#080E0A] flex flex-col">
                <div className="relative flex-1 min-h-[280px] sm:min-h-[340px]">
                  <ResilientImage
                    src={SITE_IMAGES.hero}
                    alt="AVDTECH International Power Efficiency Enhancer hardware unit"
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                  <div className="absolute bottom-4 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-white">
                    <div>
                      <p className="text-xs font-medium text-[#A8FF29]">
                        AVDTECH International · Model A+ Series
                      </p>
                      <p className="font-display text-base sm:text-lg font-bold">
                        Power Efficiency Enhancer
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90">
                      <ShieldCheck className="w-4 h-4 text-[#A8FF29]" aria-hidden="true" />
                      <span>Authorized Distributor</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-Column Trust KPI Strip Below Hero Split */}
          <div className="mt-14 pt-10 border-t border-[#DCE6D5] dark:border-[#182920] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {TRUST_STATS.map((stat) => (
              <div key={stat.label} className="space-y-1">
                <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#14291E] dark:text-[#A8FF29]">
                  {stat.value}
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#4D6A59] dark:text-[#8FA599]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Lineup Section */}
      <section
        id="products"
        className="py-20 sm:py-24 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F2F7EE] dark:bg-[#070C09]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
              Our Product Lineup
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#14291E] dark:text-white">
              Choose Your <span className="text-[#3E7817] dark:text-[#A8FF29]">Solution</span>
            </h2>
            <p className="text-base text-[#3D5748] dark:text-[#9DB0A5] leading-relaxed">
              From standalone home units to enterprise-grade ecosystems — we have the right
              equipment for every scale of operation.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PACKAGES.map((pkg) => (
              <article
                key={pkg.slug}
                className={`rounded-xl overflow-hidden border bg-white dark:bg-[#0B120E] flex flex-col transition-colors ${
                  pkg.popular
                    ? 'border-[#3E7817] dark:border-[#A8FF29]'
                    : 'border-[#D4E1CC] dark:border-[#1A2D22] hover:border-[#3E7817] dark:hover:border-[#A8FF29]'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#0A110D]">
                  <ResilientImage
                    src={pkg.image}
                    alt={pkg.imageAlt}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-[#4F6D5C] dark:text-[#86A092]">
                      {pkg.popular ? `Most Popular · ${pkg.seriesLabel}` : pkg.seriesLabel}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[#14291E] dark:text-white">
                      {pkg.title}
                    </h3>
                    <p className="text-sm text-[#435E4E] dark:text-[#98ACA0] leading-relaxed">
                      {pkg.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#E4EDE0] dark:border-[#182920] flex items-center justify-between gap-4">
                    <span className="font-mono-tabular text-xs font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                      {pkg.ratedCurrent}
                    </span>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/products/${pkg.slug}`)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#14291E] dark:bg-[#A8FF29] text-white dark:text-[#050806] hover:bg-[#1E3B2B] dark:hover:bg-[#BEFF57] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>Learn More</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Industry Leaders Choose AVDTECH */}
      <section
        id="why-avdtech"
        className="py-20 sm:py-24 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F7FAF4] dark:bg-[#050806]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-14">
            <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
              Proven Reliability Since 2008
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#14291E] dark:text-white">
              Why Industry Leaders Choose{' '}
              <span className="text-[#3E7817] dark:text-[#A8FF29]">AVDTECH</span>
            </h2>
            <p className="text-base text-[#3D5748] dark:text-[#9DB0A5] leading-relaxed">
              Six reasons why 2,000+ residential, commercial, and industrial facilities trust us
              with their critical electrical operations.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {WHY_CHOOSE_ITEMS.map((item) => (
              <div
                key={item.index}
                className="pt-6 border-t border-[#D4E1CC] dark:border-[#1A2D22] space-y-2.5"
              >
                <span className="font-mono-tabular text-xs font-bold text-[#3E7817] dark:text-[#A8FF29]">
                  {item.index}.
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
      </section>

      {/* Interactive Energy Savings Calculator */}
      <EnergySavingsCalculator
        onNavigate={onNavigate}
        onRequestQuote={handleRequestQuote}
        onEstimateChange={handleEstimateChange}
      />

      {/* Visual Energy Bill Drop Projection */}
      <SavingsSection
        monthlyBill={estimate?.monthlyBill ?? 13150}
        reductionRate={estimate?.reductionRate ?? 0.35}
        usageLabel={
          estimate?.usageCategory === 'commercial' ? 'Commercial Usage' : 'Household Usage'
        }
      />

      {/* How Does It Work — 3 Layers of Protection */}
      <section className="py-20 sm:py-24 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F7FAF4] dark:bg-[#050806]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
              The Technology
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#14291E] dark:text-white">
              How Does It <span className="text-[#3E7817] dark:text-[#A8FF29]">Work?</span>
            </h2>
            <p className="text-base text-[#3D5748] dark:text-[#9DB0A5] leading-relaxed">
              Three layers of electrical protection working together continuously to deliver
              smoother, cleaner, and safer power to your appliances.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {HOW_IT_WORKS_STEPS.map((layer) => (
              <div
                key={layer.step}
                className="rounded-xl overflow-hidden border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] flex flex-col"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#0A110D]">
                  <ResilientImage
                    src={layer.image}
                    alt={`${layer.title} technical visual`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono-tabular">
                      <span className="font-bold text-[#3E7817] dark:text-[#A8FF29]">
                        Layer {layer.step}
                      </span>
                      <span className="text-[#547060] dark:text-[#869C90]">{layer.metric}</span>
                    </div>
                    <h3 className="font-display text-xl font-bold text-[#14291E] dark:text-white">
                      {layer.title}
                    </h3>
                    <p className="text-xs font-medium text-[#3E7817] dark:text-[#A8FF29]">
                      {layer.subtitle}
                    </p>
                    <p className="text-sm text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
                      {layer.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Product Demos Section */}
      <DemosSection />

      {/* Free Consultation Form */}
      <InquiryForm defaultProduct={requestedProduct} />

      {/* Bottom Conversion Section */}
      <section className="py-20 sm:py-24 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#14291E] dark:bg-[#09120D] text-white">
        <div className="mx-auto max-w-[960px] px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            Smart Power. <span className="text-[#A8FF29]">Better Efficiency.</span>
          </h2>
          <p className="text-base sm:text-lg text-[#C6D8CE] max-w-2xl mx-auto leading-relaxed">
            Join 2,000+ facilities already using AVDTECH solutions. Get started with a free
            consultation — no commitment required.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('/', 'inquire')}
              className="px-7 py-3.5 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white font-display font-bold text-sm tracking-wide inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/', 'products')}
              className="px-6 py-3.5 rounded-lg border border-white/25 hover:border-[#A8FF29] text-white hover:text-[#A8FF29] font-display font-semibold text-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              View Products
            </button>
          </div>
          <p className="text-xs text-[#9AB8A8] pt-2">
            <strong className="text-white">Limited slots available</strong> · Next consultation
            openings: This week
          </p>
        </div>
      </section>
    </div>
  );
}
