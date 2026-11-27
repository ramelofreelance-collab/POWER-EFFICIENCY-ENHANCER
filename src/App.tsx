import { useState, useEffect, useCallback } from 'react';
import { PACKAGES } from './data/siteData';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { ProductKnowledgePage } from './components/ProductKnowledgePage';
import { BlogPage } from './components/BlogPage';
import { LegalPage } from './components/LegalPage';
import { AdminInquiriesPage } from './components/AdminInquiriesPage';
import { FloatingWidgets } from './components/FloatingWidgets';

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export default function App() {
  const [path, setPath] = useState<string>(() => normalizePath(window.location.pathname));
  const [isDark, setIsDark] = useState<boolean>(true);

  // Keep <html> .dark class synchronized with theme state
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((targetPath: string, hash?: string) => {
    const clean = normalizePath(targetPath);
    const nextUrl = hash ? `${clean === '/' ? '' : clean}/#${hash}` : clean;
    try {
      window.history.pushState({}, '', nextUrl.replace('//', '/'));
    } catch {
      // Fallback safely inside restricted iframe origins
    }
    setPath(clean);

    if (hash) {
      window.setTimeout(() => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const renderPage = () => {
    if (path === '/products/residential-package') {
      return <ProductDetailPage pkg={PACKAGES[0]} onNavigate={navigate} />;
    }
    if (path === '/products/commercial-package') {
      return <ProductDetailPage pkg={PACKAGES[1]} onNavigate={navigate} />;
    }
    if (path === '/products/industrial-package') {
      return <ProductDetailPage pkg={PACKAGES[2]} onNavigate={navigate} />;
    }
    if (path === '/product-knowledge') {
      return <ProductKnowledgePage onNavigate={navigate} />;
    }
    if (path === '/blog') {
      return <BlogPage onNavigate={navigate} />;
    }
    if (path.startsWith('/blog/')) {
      const slug = path.replace('/blog/', '');
      return <BlogPage activeSlug={slug} onNavigate={navigate} />;
    }
    if (path === '/privacy-policy') {
      return <LegalPage type="privacy" onNavigate={navigate} />;
    }
    if (path === '/terms-of-service') {
      return <LegalPage type="terms" onNavigate={navigate} />;
    }
    if (path === '/admin' || path === '/admin/inquiries') {
      return <AdminInquiriesPage onNavigate={navigate} />;
    }
    return <HomePage onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF4] text-[#14291E] dark:bg-[#050806] dark:text-[#F4F7F5]">
      <Navbar currentPath={path} onNavigate={navigate} />
      <main className="flex-1">{renderPage()}</main>
      <Footer onNavigate={navigate} />
      <FloatingWidgets
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onJumpToInquiry={() => navigate('/', 'inquire')}
      />
    </div>
  );
}
