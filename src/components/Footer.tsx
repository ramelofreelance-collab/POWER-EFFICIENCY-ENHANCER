interface FooterProps {
  onNavigate: (path: string, hash?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const handleNav = (e: React.MouseEvent, path: string, hash?: string) => {
    e.preventDefault();
    onNavigate(path, hash);
  };

  return (
    <footer className="border-t border-[#DCE6D5] dark:border-[#16261E] bg-[#F0F5EC] dark:bg-[#030604] text-[#354E40] dark:text-[#9AAEA3]">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#DCE6D5] dark:border-[#16261E]">
          <div className="md:col-span-5 space-y-4">
            <div className="space-y-1">
              <div className="font-display text-xl font-extrabold tracking-tight text-[#14291E] dark:text-white">
                AVDTECH <span className="text-[#3E7817] dark:text-[#A8FF29]">International</span>
              </div>
              <p className="text-xs font-medium text-[#4D6A59] dark:text-[#7E9688]">
                SMART Power Living · Authorized Distributor
              </p>
            </div>
            <p className="text-sm leading-relaxed max-w-md text-[#3D5748] dark:text-[#98ACA0]">
              Premium industrial automation device and manufacturing solutions. Transforming
              production lines and residential electrical efficiency worldwide since 2008.
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="font-display text-sm font-bold text-[#14291E] dark:text-white">
              Products
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/products/residential-package"
                  onClick={(e) => handleNav(e, '/products/residential-package')}
                  className="hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors"
                >
                  Residential Package
                </a>
              </li>
              <li>
                <a
                  href="/products/commercial-package"
                  onClick={(e) => handleNav(e, '/products/commercial-package')}
                  className="hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors"
                >
                  Commercial Package 1 &amp; 2
                </a>
              </li>
              <li>
                <a
                  href="/products/industrial-package"
                  onClick={(e) => handleNav(e, '/products/industrial-package')}
                  className="hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors"
                >
                  Industrial Package
                </a>
              </li>
              <li>
                <a
                  href="/product-knowledge"
                  onClick={(e) => handleNav(e, '/product-knowledge')}
                  className="hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors font-medium text-[#3E7817] dark:text-[#A8FF29]"
                >
                  Product Knowledge Academy
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display text-sm font-bold text-[#14291E] dark:text-white">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="/#why-avdtech"
                  onClick={(e) => handleNav(e, '/', 'why-avdtech')}
                  className="hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/blog"
                  onClick={(e) => handleNav(e, '/blog')}
                  className="hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors"
                >
                  Blog
                </a>
              </li>
              <li>
                <a
                  href="/#savings"
                  onClick={(e) => handleNav(e, '/', 'savings')}
                  className="hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors"
                >
                  Case Studies &amp; Savings
                </a>
              </li>
              <li>
                <a
                  href="/#demos"
                  onClick={(e) => handleNav(e, '/', 'demos')}
                  className="hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors"
                >
                  Product Demos
                </a>
              </li>
              <li>
                <a
                  href="/#inquire"
                  onClick={(e) => handleNav(e, '/', 'inquire')}
                  className="hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors"
                >
                  Contact
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(e) => handleNav(e, '/admin')}
                  className="hover:text-[#14291E] dark:hover:text-[#A8FF29] transition-colors"
                >
                  Admin Lead Inbox
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#4D6A59] dark:text-[#7D9286] border-b border-[#DCE6D5] dark:border-[#16261E]">
          <div className="flex flex-wrap items-center gap-2">
            <span>© 2026 AVDTECH International. All rights reserved.</span>
            <span aria-hidden="true">·</span>
            <span>Last updated: Sep 19, 2026</span>
          </div>
          <div className="flex items-center gap-6">
            <a
              href="/privacy-policy"
              onClick={(e) => handleNav(e, '/privacy-policy')}
              className="hover:text-[#14291E] dark:hover:text-white transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="/terms-of-service"
              onClick={(e) => handleNav(e, '/terms-of-service')}
              className="hover:text-[#14291E] dark:hover:text-white transition-colors"
            >
              Terms of Service
            </a>
          </div>
        </div>

        {/* Compliance & Legal Disclaimers */}
        <div className="pt-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs leading-relaxed text-[#526E5E] dark:text-[#72887B]">
          <div className="space-y-1.5">
            <p className="font-semibold text-[#1E3B2B] dark:text-[#B4C7BC]">
              Earnings &amp; Results Disclaimer
            </p>
            <p>
              The results, case studies, and testimonials shared on this page are not typical and
              are not a guarantee that you will achieve similar outcomes. Your results will depend
              on factors unique to you, including your business, your level of effort, your market,
              and other conditions beyond our control. This is not a promise of fixed financial
              returns or a get-rich-quick scheme.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold text-[#1E3B2B] dark:text-[#B4C7BC]">
              Meta / Facebook Disclaimer
            </p>
            <p>
              This site is not part of the Facebook™ website or Meta Platforms, Inc., and is not
              endorsed by, affiliated with, or sponsored by Facebook, Instagram, WhatsApp, or Meta
              Platforms, Inc. in any way. FACEBOOK™, INSTAGRAM™, and META™ are trademarks of Meta
              Platforms, Inc.
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-semibold text-[#1E3B2B] dark:text-[#B4C7BC]">
              Third-Party Disclaimer
            </p>
            <p>
              SMART Power Living is an Authorized Distributor of AVDTECH International, an
              independent company, and is not affiliated with, endorsed by, or sponsored by
              Anthropic, Zoom, Google, Xendit, GCash, Maya, or any other third-party platform
              mentioned on this site. All product names, logos, and brands referenced are the
              property of their respective owners.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
