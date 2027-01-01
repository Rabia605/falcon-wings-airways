import { useEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export function Layout({
  children,
  hideFooter = false,
}: {
  children: ReactNode;
  hideFooter?: boolean;
}) {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#0A1F44]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:rounded-xl focus:bg-[#C9A24B] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#071530]"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" key={pathname} className="flex-1 animate-page-in">
        {children}
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
}
