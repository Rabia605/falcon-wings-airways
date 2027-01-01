import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { FalconLogo } from './FalconLogo';
import { SERVICE_ITEMS } from '../lib/navigation';

export function Navbar() {
  const { pathname } = useLocation();
  const isTransparentRoute = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setServicesOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setServicesOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const solid = !isTransparentRoute || scrolled || mobileOpen || servicesOpen;
  const servicePaths = SERVICE_ITEMS.map((item) => item.path);
  const onServiceRoute = servicePaths.includes(pathname);

  const linkClass = (active: boolean) =>
    `relative py-1 text-sm font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors duration-200 ${
      active
        ? 'text-[#E6CF9B]'
        : solid
          ? 'text-white/88 hover:text-[#E6CF9B]'
          : 'text-white/92 hover:text-[#E6CF9B]'
    } after:content-[""] after:absolute after:left-0 after:bottom-0 after:h-[1px] after:bg-[#C9A24B] after:transition-all after:duration-200 ${
      active ? 'after:w-full' : 'after:w-0 hover:after:w-full'
    }`;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        solid
          ? 'bg-[#071530]/96 backdrop-blur-md shadow-[0_8px_28px_-14px_rgba(7,21,48,0.55)] border-b border-white/10'
          : 'bg-gradient-to-b from-[#071530]/78 via-[#071530]/35 to-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link to="/" aria-label="Falcon Wings Airways home" className="shrink-0">
          <FalconLogo tone="light" />
        </Link>

        {/* Zone 2: Primary Nav Links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          <Link to="/" className={linkClass(pathname === '/')}>
            Home
          </Link>

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setServicesOpen((prev) => !prev)}
              aria-expanded={servicesOpen}
              aria-haspopup="menu"
              className={`inline-flex items-center gap-1.5 cursor-pointer ${linkClass(onServiceRoute)}`}
            >
              Services
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${servicesOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {servicesOpen && (
              <div
                role="menu"
                aria-label="Passenger services menu"
                className="fixed left-1/2 -translate-x-1/2 top-20 w-[min(92vw,860px)] rounded-2xl bg-white text-[#0A1F44] shadow-[var(--shadow-luxury)] border border-[#0A1F44]/10 overflow-hidden animate-page-in"
              >
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div className="md:col-span-4 bg-[#071530] text-white p-7 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#E6CF9B]">
                        Passenger Services
                      </p>
                      <h3 className="mt-3 text-xl font-medium text-white leading-snug">
                        Dedicated tools for every stage of your journey
                      </h3>
                      <p className="mt-3 text-xs leading-relaxed text-white/75">
                        Each service opens on its own page, from SkyAssist guidance to live flight schedules and seat reservations.
                      </p>
                    </div>
                    <div className="pt-6 mt-6 border-t border-white/12">
                      <Link
                        to="/chat"
                        role="menuitem"
                        className="inline-flex items-center text-xs font-medium tracking-wide text-[#E6CF9B] hover:text-white transition-colors whitespace-nowrap"
                      >
                        Open SkyAssist Desk →
                      </Link>
                    </div>
                  </div>

                  <div className="md:col-span-8 p-6 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SERVICE_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const active = pathname === item.path;
                      return (
                        <Link
                          key={item.id}
                          to={item.path}
                          role="menuitem"
                          className={`group flex items-start gap-3.5 rounded-xl p-3.5 transition-colors ${
                            active
                              ? 'bg-[#FAF7F0] text-[#0A1F44]'
                              : 'hover:bg-[#FAF7F0] text-[#0A1F44]'
                          }`}
                        >
                          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0A1F44]/6 text-[#0A1F44] group-hover:bg-[#C9A24B]/18 group-hover:text-[#0A1F44] transition-colors">
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-[#0A1F44] group-hover:text-[#0A1F44]">
                              {item.label}
                            </span>
                            <span className="mt-0.5 block text-xs leading-relaxed text-[#5B6478]">
                              {item.shortDesc}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link to="/chat" className={linkClass(pathname === '/chat')}>
            SkyAssist
          </Link>
          <Link to="/explore" className={linkClass(pathname === '/explore')}>
            Explore
          </Link>
          <Link to="/contact" className={linkClass(pathname === '/contact')}>
            Contact
          </Link>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/booking"
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase bg-[#C9A24B] text-[#071530] hover:bg-[#D7B362] transition-colors whitespace-nowrap shrink-0"
          >
            Reserve a Seat
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#071530] border-t border-white/10 px-5 pt-4 pb-8 max-h-[calc(100dvh-5rem)] overflow-y-auto animate-page-in">
          <div className="space-y-1">
            <Link
              to="/"
              className="block py-3 text-base font-medium text-white border-b border-white/10"
            >
              Home
            </Link>
            <p className="pt-5 pb-2 text-[11px] font-medium tracking-[0.2em] uppercase text-[#E6CF9B]">
              Services
            </p>
            {SERVICE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`flex items-center gap-3 py-3 px-3 rounded-xl text-sm transition-colors ${
                    pathname === item.path
                      ? 'bg-white/12 text-[#E6CF9B]'
                      : 'text-white/88 hover:bg-white/8'
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              to="/contact"
              className="block py-3 mt-2 text-base font-medium text-white border-t border-white/10"
            >
              Contact
            </Link>
          </div>

          <Link
            to="/booking"
            className="mt-5 flex w-full items-center justify-center py-3.5 rounded-xl text-xs font-semibold tracking-wider uppercase bg-[#C9A24B] text-[#071530]"
          >
            Reserve a Seat
          </Link>
        </div>
      )}
    </header>
  );
}
