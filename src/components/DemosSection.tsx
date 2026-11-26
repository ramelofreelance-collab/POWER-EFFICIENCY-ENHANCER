import { useState, useEffect } from 'react';
import { Play, X, Activity, ShieldCheck, Radio, Layers, Wrench, BarChart3 } from 'lucide-react';
import { DEMO_VIDEOS, DemoItem, SITE_IMAGES } from '../data/siteData';
import { ResilientImage } from './ResilientImage';

function DemoThumbVisual({ mode }: { mode: DemoItem['simMode'] }) {
  switch (mode) {
    case 'stabilization':
      return <Activity className="w-5 h-5 text-[#A8FF29]" aria-hidden="true" />;
    case 'surge':
      return <ShieldCheck className="w-5 h-5 text-[#A8FF29]" aria-hidden="true" />;
    case 'emf':
      return <Radio className="w-5 h-5 text-[#A8FF29]" aria-hidden="true" />;
    case 'walkthrough':
      return <Layers className="w-5 h-5 text-[#A8FF29]" aria-hidden="true" />;
    case 'installation':
      return <Wrench className="w-5 h-5 text-[#A8FF29]" aria-hidden="true" />;
    case 'results':
      return <BarChart3 className="w-5 h-5 text-[#A8FF29]" aria-hidden="true" />;
  }
}

function getPreviewImage(mode: DemoItem['simMode']): string {
  switch (mode) {
    case 'stabilization':
    case 'emf':
      return SITE_IMAGES.techEst;
    case 'surge':
    case 'walkthrough':
      return SITE_IMAGES.hero;
    case 'installation':
      return SITE_IMAGES.residential;
    case 'results':
      return SITE_IMAGES.commercial;
  }
}

function InteractiveTestbench({ demo }: { demo: DemoItem }) {
  const [unitActive, setUnitActive] = useState(true);
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPhase((p) => (p + 1) % 360);
    }, 90);
    return () => window.clearInterval(id);
  }, []);

  const buildWave = (noisy: boolean) => {
    const points: string[] = [];
    for (let x = 0; x <= 400; x += 8) {
      const rad = ((x + phase * 3) / 400) * Math.PI * 6;
      let y = 70 + Math.sin(rad) * 38;
      if (noisy) {
        const harmonic = Math.sin(rad * 5) * 11 + Math.cos(rad * 9) * 6;
        const spike = demo.simMode === 'surge' && (x === 160 || x === 312) ? -34 : 0;
        y += harmonic + spike;
      }
      points.push(`${x},${Math.max(12, Math.min(128, y)).toFixed(1)}`);
    }
    return points.join(' ');
  };

  return (
    <div className="bg-[#060B08] border border-[#1E3327] rounded-lg p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#8EA699]">Interactive Bench Simulation</p>
          <p className="font-display text-sm font-bold text-white">{demo.title}</p>
        </div>
        <div className="inline-flex items-center gap-1 p-1 rounded-md bg-[#101C15] border border-[#1E3327]">
          <button
            type="button"
            onClick={() => setUnitActive(false)}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              !unitActive
                ? 'bg-[#E85B02] text-white'
                : 'text-[#8FA89B] hover:text-white'
            }`}
          >
            Unfiltered Grid
          </button>
          <button
            type="button"
            onClick={() => setUnitActive(true)}
            className={`px-3 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer ${
              unitActive
                ? 'bg-[#A8FF29] text-[#050806]'
                : 'text-[#8FA89B] hover:text-white'
            }`}
          >
            AVDTECH Active
          </button>
        </div>
      </div>

      <div className="relative rounded-md bg-[#030705] border border-[#16291F] p-4 overflow-hidden">
        <svg viewBox="0 0 400 140" className="w-full h-36" role="img" aria-label="Electrical waveform comparison">
          <line x1="0" y1="70" x2="400" y2="70" stroke="#182C21" strokeDasharray="4 4" />
          <line x1="0" y1="35" x2="400" y2="35" stroke="#122119" />
          <line x1="0" y1="105" x2="400" y2="105" stroke="#122119" />
          <polyline
            fill="none"
            stroke={unitActive ? '#A8FF29' : '#E85B02'}
            strokeWidth="2.5"
            points={buildWave(!unitActive)}
          />
        </svg>
      </div>

      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="rounded-md border border-[#1A2D22] bg-[#0B130E] p-3">
          <p className="text-[11px] text-[#849B8E]">Line Voltage</p>
          <p className="font-mono-tabular text-sm sm:text-base font-bold text-white mt-0.5">
            {unitActive ? '230.1 V' : '214.6 V'}
          </p>
        </div>
        <div className="rounded-md border border-[#1A2D22] bg-[#0B130E] p-3">
          <p className="text-[11px] text-[#849B8E]">Power Factor</p>
          <p className="font-mono-tabular text-sm sm:text-base font-bold text-[#A8FF29] mt-0.5">
            {unitActive ? '0.96 PF' : '0.73 PF'}
          </p>
        </div>
        <div className="rounded-md border border-[#1A2D22] bg-[#0B130E] p-3">
          <p className="text-[11px] text-[#849B8E]">Harmonic Noise</p>
          <p className="font-mono-tabular text-sm sm:text-base font-bold text-white mt-0.5">
            {unitActive ? '180 mV' : '1,420 mV'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function DemosSection() {
  const [activeDemo, setActiveDemo] = useState<DemoItem | null>(null);
  const [playerMode, setPlayerMode] = useState<'video' | 'sim'>('video');
  const [videoError, setVideoError] = useState(false);

  const openDemo = (demo: DemoItem) => {
    setActiveDemo(demo);
    setPlayerMode('video');
    setVideoError(false);
  };

  return (
    <section
      id="demos"
      className="py-20 sm:py-24 border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F7FAF4] dark:bg-[#050806]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-3 mb-12">
          <p className="text-sm font-semibold text-[#3E7817] dark:text-[#A8FF29]">
            See It For Yourself
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#14291E] dark:text-white">
            Product <span className="text-[#3E7817] dark:text-[#A8FF29]">Demos</span>
          </h2>
          <p className="text-base text-[#3D5748] dark:text-[#9DB0A5] leading-relaxed">
            Real footage and interactive testbench breakdowns of the Power Efficiency Enhancer
            delivering cleaner, safer, more efficient power.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DEMO_VIDEOS.map((demo) => (
            <button
              key={demo.id}
              type="button"
              onClick={() => openDemo(demo)}
              className="group text-left rounded-xl overflow-hidden border border-[#D4E1CC] dark:border-[#1A2D22] bg-white dark:bg-[#0B120E] hover:border-[#3E7817] dark:hover:border-[#A8FF29] transition-colors flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E7817] dark:focus-visible:ring-[#A8FF29]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A110D]">
                <ResilientImage
                  src={getPreviewImage(demo.simMode)}
                  alt={demo.title}
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-12 h-12 rounded-full bg-[#E85B02] group-hover:bg-[#FF6E1A] text-white flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                    <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white/90">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <DemoThumbVisual mode={demo.simMode} />
                    {demo.metricValue}
                  </span>
                  <span className="font-mono-tabular text-white/80">{demo.duration}</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-2">
                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-bold text-[#14291E] dark:text-white group-hover:text-[#3E7817] dark:group-hover:text-[#A8FF29] transition-colors">
                    {demo.title}
                  </h3>
                  <p className="text-sm text-[#435E4E] dark:text-[#96AAA0] leading-relaxed">
                    {demo.description}
                  </p>
                </div>
                <p className="pt-2 text-xs font-medium text-[#526E5E] dark:text-[#7E9689]">
                  {demo.metricLabel} · Click to inspect demo
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Video & Simulation Modal */}
      {activeDemo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setActiveDemo(null)}
        >
          <div
            className="w-full max-w-3xl rounded-xl border border-[#1E3327] bg-[#0B120E] text-white overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#1A2D22]">
              <div>
                <h3 id="demo-modal-title" className="font-display text-lg font-bold text-white">
                  {activeDemo.title}
                </h3>
                <p className="text-xs text-[#8FA89B] mt-0.5">
                  {activeDemo.metricLabel}: {activeDemo.metricValue} · {activeDemo.duration}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close demo viewer"
                onClick={() => setActiveDemo(null)}
                className="w-10 h-10 rounded-lg border border-[#1E3327] flex items-center justify-center text-[#9DB0A5] hover:text-white hover:bg-[#132119] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#101C15] border border-[#1E3327]">
                  <button
                    type="button"
                    onClick={() => {
                      setPlayerMode('video');
                      setVideoError(false);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      playerMode === 'video' && !videoError
                        ? 'bg-[#A8FF29] text-[#050806]'
                        : 'text-[#9DB0A5] hover:text-white'
                    }`}
                  >
                    Field Footage
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlayerMode('sim')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      playerMode === 'sim' || videoError
                        ? 'bg-[#A8FF29] text-[#050806]'
                        : 'text-[#9DB0A5] hover:text-white'
                    }`}
                  >
                    Interactive Testbench
                  </button>
                </div>
                <span className="text-xs text-[#849B8E] font-mono-tabular">
                  AVDTECH Certified Demo
                </span>
              </div>

              {playerMode === 'video' && !videoError ? (
                <div className="rounded-lg overflow-hidden bg-black border border-[#1A2D22] aspect-video">
                  <video
                    key={activeDemo.videoUrl}
                    src={activeDemo.videoUrl}
                    controls
                    autoPlay
                    playsInline
                    onError={() => setVideoError(true)}
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <InteractiveTestbench demo={activeDemo} />
              )}

              <p className="text-sm text-[#A5B8AD] leading-relaxed">{activeDemo.description}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
