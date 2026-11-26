import { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  RotateCw,
  Pause,
  Play,
} from 'lucide-react';
import { ProductPackage } from '../data/siteData';
import { ResilientImage } from './ResilientImage';
import { InquiryForm } from './InquiryForm';

interface ProductDetailPageProps {
  pkg: ProductPackage;
  onNavigate: (path: string, hash?: string) => void;
}

export function ProductDetailPage({ pkg, onNavigate }: ProductDetailPageProps) {
  const [autoRotate, setAutoRotate] = useState(true);
  const [yaw, setYaw] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const lastXRef = useRef(0);
  const [brochureDownloaded, setBrochureDownloaded] = useState(false);

  useEffect(() => {
    if (!autoRotate || isDragging) return;
    const id = window.setInterval(() => {
      setYaw((prev) => (prev + 1.2) % 360);
    }, 50);
    return () => window.clearInterval(id);
  }, [autoRotate, isDragging]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    setAutoRotate(false);
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relY = (e.clientY - rect.top) / rect.height - 0.5;
    setPitch(Math.max(-14, Math.min(14, -relY * 22)));

    if (isDragging) {
      const dx = e.clientX - lastXRef.current;
      lastXRef.current = e.clientX;
      setYaw((prev) => (prev + dx * 0.7 + 360) % 360);
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleDownloadBrochure = () => {
    const lines = [
      `AVDTECH INTERNATIONAL — ${pkg.title.toUpperCase()}`,
      `Distributed by SMART Power Living (Authorized Distributor)`,
      `Series: ${pkg.seriesLabel}`,
      ``,
      `OVERVIEW`,
      pkg.heroDescription,
      ``,
      `TECHNICAL SPECIFICATIONS`,
      ...pkg.specs.map((s) => `- ${s.label}: ${s.value}`),
      ``,
      `KEY FEATURES`,
      ...pkg.features.map((f) => `- ${f.title}: ${f.description}`),
      ``,
      `BENEFITS`,
      ...pkg.benefits.map((b) => `- ${b}`),
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AVDTECH-${pkg.slug}-brochure.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setBrochureDownloaded(true);
    window.setTimeout(() => setBrochureDownloaded(false), 2500);
  };

  const normalizedAngle = Math.round(yaw % 360);
  const visualRotateY = Math.sin((yaw * Math.PI) / 180) * 18;

  return (
    <div className="bg-[#F7FAF4] dark:bg-[#050806]">
      {/* Hero */}
      <section className="pt-10 pb-16 sm:pt-14 sm:pb-20">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#4D6A59] dark:text-[#96AAA0] hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                  {pkg.seriesLabel}
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#14291E] dark:text-white leading-[1.1]">
                  {pkg.title}
                </h1>
                <p className="text-base sm:text-lg text-[#3D5748] dark:text-[#A4B7AC] leading-relaxed">
                  {pkg.heroDescription}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href="#inquire"
                  className="px-6 py-3 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white font-display font-bold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>Request a Free Consultation</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
                <a
                  href="#specs"
                  className="px-4 py-3 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  View Specifications
                </a>
                <button
                  type="button"
                  onClick={handleDownloadBrochure}
                  className="px-4 py-3 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] text-[#14291E] dark:text-white hover:border-[#3E7817] dark:hover:border-[#A8FF29] text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-4 h-4 text-[#3E7817] dark:text-[#A8FF29]" aria-hidden="true" />
                  <span>{brochureDownloaded ? 'Brochure Saved' : 'Download Brochure'}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="w-full rounded-xl overflow-hidden border border-[#D4E1CC] dark:border-[#1E3327] bg-[#0B120E]">
                <ResilientImage
                  src={pkg.image}
                  alt={pkg.imageAlt}
                  loading="eager"
                  className="w-full h-full object-cover min-h-[280px]"
                />
              </div>
            </div>
          </div>

          {/* Package Stats Row */}
          <div className="mt-12 pt-8 border-t border-[#DCE6D5] dark:border-[#182920] grid grid-cols-2 lg:grid-cols-4 gap-6">
            {pkg.stats.map((st) => (
              <div key={st.label} className="space-y-1">
                <p className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#14291E] dark:text-[#A8FF29]">
                  {st.value}
                </p>
                <p className="text-xs sm:text-sm font-medium text-[#4D6A59] dark:text-[#8EA498]">
                  {st.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="py-16 sm:py-20 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F2F7EE] dark:bg-[#070C09]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2.5 mb-12">
            <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">Key Features</p>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#14291E] dark:text-white">
              Built for {pkg.shortTitle} Performance
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {pkg.features.map((feat, idx) => (
              <div
                key={feat.title}
                className="rounded-xl border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] p-6 space-y-2.5"
              >
                <span className="font-mono-tabular text-xs font-bold text-[#3E7817] dark:text-[#A8FF29]">
                  0{idx + 1}.
                </span>
                <h3 className="font-display text-xl font-bold text-[#14291E] dark:text-white">
                  {feat.title}
                </h3>
                <p className="text-sm text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
                  {feat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 360° Product Explorer */}
      <section className="py-16 sm:py-20 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F7FAF4] dark:bg-[#050806]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                Interactive Product View
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#14291E] dark:text-white">
                See It from Every{' '}
                <span className="text-[#3E7817] dark:text-[#A8FF29]">Angle</span>
              </h2>
              <p className="text-sm text-[#435E4E] dark:text-[#96AAA0]">
                Drag the product horizontally to spin it 360° and tilt your pointer to inspect it
                in 3D perspective.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setAutoRotate((prev) => !prev)}
                className="px-4 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] bg-white dark:bg-[#0B120E] text-xs font-semibold text-[#14291E] dark:text-white inline-flex items-center gap-2 hover:border-[#3E7817] dark:hover:border-[#A8FF29] transition-colors cursor-pointer"
              >
                {autoRotate ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#3E7817] dark:text-[#A8FF29]" />
                    <span>Auto-Rotate On</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#3E7817] dark:text-[#A8FF29]" />
                    <span>Auto-Rotate Off</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setYaw(0);
                  setPitch(0);
                }}
                className="px-3 py-2 rounded-lg border border-[#C9D8C0] dark:border-[#243B2E] bg-white dark:bg-[#0B120E] text-xs font-semibold text-[#4D6A59] dark:text-[#96AAA0] hover:text-[#14291E] dark:hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              setIsDragging(false);
              setPitch(0);
            }}
            style={{ perspective: '1100px' }}
            className="select-none cursor-grab active:cursor-grabbing rounded-xl border border-[#D4E1CC] dark:border-[#1E3327] bg-gradient-to-b from-[#EAF2E5] to-[#DFE9D8] dark:from-[#0C1510] dark:to-[#050A07] p-8 sm:p-12 flex flex-col items-center justify-center min-h-[380px]"
          >
            <div
              style={{
                transform: `rotateX(${pitch.toFixed(1)}deg) rotateY(${visualRotateY.toFixed(1)}deg)`,
                transition: isDragging ? 'none' : 'transform 120ms ease-out',
              }}
              className="w-full max-w-xl rounded-xl overflow-hidden border border-[#C5D6BC] dark:border-[#294334] shadow-2xl bg-[#09100C]"
            >
              <ResilientImage
                src={pkg.image}
                alt={`${pkg.title} interactive 3D view`}
                className="w-full aspect-[4/3] object-cover pointer-events-none"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-[#4B6858] dark:text-[#8CA497]">
              <span>Drag to rotate · Move to tilt</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular font-semibold text-[#14291E] dark:text-[#A8FF29]">
                Rotation {normalizedAngle}°
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Specs & Benefits */}
      <section
        id="specs"
        className="py-16 sm:py-20 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F2F7EE] dark:bg-[#070C09]"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                Technical Details
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#14291E] dark:text-white">
                Product Specifications
              </h2>
            </div>

            <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] overflow-hidden">
              <table className="w-full text-left text-sm">
                <tbody className="divide-y divide-[#E4EDE0] dark:divide-[#182920]">
                  {pkg.specs.map((spec) => (
                    <tr key={spec.label}>
                      <th className="py-3.5 px-5 font-medium text-[#4D6A59] dark:text-[#8CA497] w-1/2">
                        {spec.label}
                      </th>
                      <td className="py-3.5 px-5 font-mono-tabular font-semibold text-[#14291E] dark:text-white">
                        {spec.value}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
                Why Choose It
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#14291E] dark:text-white">
                Real Benefits You&apos;ll Feel
              </h2>
            </div>

            <div className="rounded-xl border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] p-6">
              <ul className="space-y-3.5">
                {pkg.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-3 text-sm text-[#2C4637] dark:text-[#D5E3DB]">
                    <Check
                      className="w-4 h-4 text-[#3E7817] dark:text-[#A8FF29] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pre-selected Inquiry Form */}
      <InquiryForm
        defaultProduct={
          pkg.slug === 'residential-package'
            ? 'Residential Package'
            : pkg.slug === 'commercial-package'
              ? 'Commercial Package'
              : 'Industrial Package'
        }
      />
    </div>
  );
}
