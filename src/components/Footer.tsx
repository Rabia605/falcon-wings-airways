import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { FalconLogo } from './FalconLogo';
import { SERVICE_ITEMS } from '../lib/navigation';

export function Footer() {
  return (
    <footer className="bg-[#071530] text-white border-t border-[#C9A24B]/20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4 space-y-5">
            <FalconLogo tone="light" />
            <p className="font-[var(--font-display)] text-lg italic text-[#E6CF9B]">
              Fly with Pride, Arrive with Joy
            </p>
            <p className="text-sm leading-relaxed text-white/70 max-w-sm">
              Connecting flagship cities across the Gulf, Europe, and Asia with serene cabins, thoughtful hospitality, and dedicated digital concierge services.
            </p>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-[var(--font-sans)] text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E6CF9B] mb-5">
              Passenger Services
            </h3>
            <ul className="space-y-2.5">
              {SERVICE_ITEMS.slice(0, 5).map((item) => (
                <li key={item.id}>
                  <Link
                    to={item.path}
                    className="text-sm text-white/75 hover:text-[#E6CF9B] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-[var(--font-sans)] text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E6CF9B] mb-5">
              Travel & Desk
            </h3>
            <ul className="space-y-2.5">
              <li>
                <Link to="/booking" className="text-sm text-white/75 hover:text-[#E6CF9B] transition-colors">
                  Seat Reservation
                </Link>
              </li>
              <li>
                <Link to="/explore" className="text-sm text-white/75 hover:text-[#E6CF9B] transition-colors">
                  Travel Explorer
                </Link>
              </li>
              <li>
                <Link to="/knowledge" className="text-sm text-white/75 hover:text-[#E6CF9B] transition-colors">
                  Policies & Lounges
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-sm text-white/75 hover:text-[#E6CF9B] transition-colors">
                  Contact Offices
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-[var(--font-sans)] text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E6CF9B] mb-5">
              Global Headquarters
            </h3>
            <div className="flex items-start gap-3 text-sm text-white/75">
              <MapPin className="w-4 h-4 text-[#C9A24B] shrink-0 mt-1" aria-hidden="true" />
              <span>Falcon Wings Tower, Aviation Boulevard, Terminal 1 District, Dubai</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-white/75 tabular-nums">
              <Phone className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
              <span>+971 4 800 3252</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-white/75">
              <Mail className="w-4 h-4 text-[#C9A24B] shrink-0" aria-hidden="true" />
              <span>concierge@falconwings.aero</span>
            </div>
          </div>
        </div>

        <div className="gold-hairline my-10 opacity-50" aria-hidden="true" />

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/55">
          <p>© {new Date().getFullYear()} Falcon Wings Airways. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to="/knowledge" className="hover:text-[#E6CF9B] transition-colors">
              Baggage & Refunds
            </Link>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <Link to="/register" className="hover:text-[#E6CF9B] transition-colors">
              Passenger Profile
            </Link>
            <span aria-hidden="true" className="text-white/25">
              ·
            </span>
            <Link to="/contact" className="hover:text-[#E6CF9B] transition-colors">
              Customer Care
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
