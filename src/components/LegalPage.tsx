import { ArrowLeft } from 'lucide-react';
import { PRIVACY_SECTIONS, TERMS_SECTIONS } from '../data/siteData';

interface LegalPageProps {
  type: 'privacy' | 'terms';
  onNavigate: (path: string, hash?: string) => void;
}

export function LegalPage({ type, onNavigate }: LegalPageProps) {
  const isPrivacy = type === 'privacy';
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  return (
    <div className="bg-[#F7FAF4] dark:bg-[#050806] py-12 sm:py-16">
      <div className="mx-auto max-w-[820px] px-4 sm:px-6 lg:px-8 space-y-8">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4D6A59] dark:text-[#96AAA0] hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <header className="space-y-2 pb-6 border-b border-[#DCE6D5] dark:border-[#182920]">
          <p className="text-xs font-medium text-[#526E5E] dark:text-[#869C90]">
            SMART Power Living · Authorized Distributor of AVDTECH International · Last updated:
            September 15, 2026
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#14291E] dark:text-white">
            {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
          </h1>
        </header>

        <div className="space-y-8">
          {sections.map((section) => (
            <section key={section.title} className="space-y-2.5">
              <h2 className="font-display text-xl font-bold text-[#14291E] dark:text-white">
                {section.title}
              </h2>
              {section.body.map((paragraph, i) => (
                <p
                  key={i}
                  className="text-sm sm:text-base text-[#354E40] dark:text-[#B5C6BC] leading-relaxed"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
