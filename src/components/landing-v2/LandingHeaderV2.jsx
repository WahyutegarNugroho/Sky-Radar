import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { CloudRain, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { href: '#hero', label: 'Beranda' },
  { href: '#sky-showcase', label: 'Simulasi Langit' },
  { href: '#telemetri', label: 'Cuaca Jakarta' },
  { href: '#faq', label: 'FAQ' },
];

/**
 * Floating pill glass navbar ala Weather Widget Magic (satu-satunya elemen backdrop-blur)
 * dengan navigasi jangkar nyata, menu mobile responsif, dan CTA Masuk / Buka Peta.
 */
function LandingHeaderV2({ onGuestAccess, onLoginClick }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-4 left-0 right-0 z-50 px-3 sm:px-6 pointer-events-none">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:px-4 focus:py-3 focus:rounded-full focus:bg-[#1D55E0] focus:text-white focus:text-base focus:font-semibold pointer-events-auto"
      >
        Lewati ke konten utama
      </a>

      <div className="w-full max-w-4xl mx-auto pointer-events-auto">
        <nav
          aria-label="Navigasi utama"
          className="flex items-center justify-between gap-2 p-2 rounded-full bg-white/85 backdrop-blur-xl border border-white/80 shadow-lg shadow-blue-950/15"
        >
          <a
            href="#hero"
            className="inline-flex items-center gap-2.5 pl-1.5 pr-3 min-h-[44px] rounded-full text-[#0B1424] font-semibold text-base tracking-tight shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D55E0]"
          >
            <span className="w-9 h-9 rounded-full bg-[#2A62F4] text-white flex items-center justify-center shrink-0">
              <CloudRain className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="whitespace-nowrap">SkyRadar</span>
          </a>

          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex items-center min-h-[44px] px-3.5 rounded-full text-sm font-medium text-[#0B1424] hover:bg-slate-900/6 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D55E0]"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onLoginClick}
              className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-4 rounded-full text-sm font-semibold text-[#0B1424] hover:bg-slate-900/6 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D55E0]"
            >
              Masuk
            </button>

            <button
              type="button"
              onClick={onGuestAccess}
              className="inline-flex items-center justify-center min-h-[44px] px-4 sm:px-5 rounded-full bg-[#2A62F4] hover:bg-[#1F54E0] text-white text-sm sm:text-base font-semibold transition-colors cursor-pointer whitespace-nowrap shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1424]"
            >
              Buka Peta
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#0B1424] hover:bg-slate-900/6 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D55E0]"
            >
              {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="md:hidden mt-2 p-3 rounded-2xl bg-white border border-slate-300 shadow-xl flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center min-h-[44px] px-4 rounded-xl text-base font-medium text-[#0B1424] hover:bg-slate-100"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onLoginClick();
              }}
              className="flex items-center min-h-[44px] px-4 rounded-xl text-base font-semibold text-[#1D55E0] hover:bg-blue-50 text-left cursor-pointer"
            >
              Masuk ke Akun
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

LandingHeaderV2.propTypes = {
  onGuestAccess: PropTypes.func.isRequired,
  onLoginClick: PropTypes.func.isRequired,
};

export default LandingHeaderV2;
