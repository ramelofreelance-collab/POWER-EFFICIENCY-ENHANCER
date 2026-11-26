import { useState } from 'react';
import { Menu, X } from 'lucide-react';

export interface NavProps {
  currentPath: string;
  onNavigate: (path: string, hash?: string) => void;
}

const NAV_LINKS = [
  { label: 'Solutions', path: '/', hash: 'products' },
  { label: 'Calculator', path: '/', hash: 'calculator' },
  { label: 'Demos', path: '/', hash: 'demos' },
  { label: 'Knowledge', path: '/product-knowledge' },
  { label: 'Blog', path: '/blog' },
];

export function Navbar({ currentPath, onNavigate }: NavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (path: string, hash?: string) => {
    setMobileOpen(false);
    onNavigate(path, hash);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#DCE6D5] dark:border-[#182920] bg-[#F7FAF4]/95 dark:bg-[#050806]/95 backdrop-blur-md">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="font-display text-lg font-extrabold tracking-tight text-[#14291E] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3E7817] dark:focus-visible:ring-[#A8FF29] rounded"
        >
          SMART <span className="text-[#3E7817] dark:text-[#A8FF29]">Power Living</span>
        </a>

        {/* Zone 2: 5 Single-line Nav Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#3D5748] dark:text-[#A7B8AE]"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.path !== '/'
                ? currentPath.startsWith(item.path)
                : false;
            return (
              <a
                key={item.label}
                href={item.hash ? `/#${item.hash}` : item.path}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.path, item.hash);
                }}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors hover:text-[#14291E] dark:hover:text-white hover:underline underline-offset-4 ${
                  isActive
                    ? 'text-[#3E7817] dark:text-[#A8FF29] underline underline-offset-4'
                    : ''
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLinkClick('/', 'inquire')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#E85B02] hover:bg-[#CF4F00] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E85B02] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050806]"
          >
            Free Consultation
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#DCE6D5] dark:border-[#1C3025] text-[#14291E] dark:text-white hover:bg-[#EDF3E8] dark:hover:bg-[#0D1611] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#DCE6D5] dark:border-[#182920] bg-[#F7FAF4] dark:bg-[#070C09] px-4 py-4 space-y-1">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.hash ? `/#${item.hash}` : item.path}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.path, item.hash);
              }}
              className="block px-3 py-3 rounded-lg text-base font-medium text-[#14291E] dark:text-[#E7EFEA] hover:bg-[#E9F1E3] dark:hover:bg-[#101C15] transition-colors"
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleLinkClick('/', 'inquire')}
              className="w-full py-3 px-4 rounded-lg bg-[#E85B02] hover:bg-[#CF4F00] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Request Free Consultation
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
