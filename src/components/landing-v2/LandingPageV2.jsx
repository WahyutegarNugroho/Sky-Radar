import React from 'react';
import PropTypes from 'prop-types';
import LandingHeaderV2 from './LandingHeaderV2';
import HeroSectionV2 from './HeroSectionV2';
import SkyShowcaseSection from './SkyShowcaseSection';
import LiveJakartaSection from './LiveJakartaSection';
import FaqSection from './FaqSection';

/**
 * Orkestrator landing page versi pratinjau (non-destruktif):
 * Floating Pill Header -> Hero Sky + Draggable Carousel -> 6-State Scroll Showcase -> Live Jakarta -> FAQ -> Footer.
 */
function LandingPageV2({ onGuestAccess, onLoginClick, onRegisterClick }) {
  return (
    <div className="min-h-screen w-full bg-[#FBFCFE] text-[#0B1424] flex flex-col font-sans">
      <LandingHeaderV2 onGuestAccess={onGuestAccess} onLoginClick={onLoginClick} />

      <main id="main-content" className="flex-1 w-full">
        <HeroSectionV2
          onGuestAccess={onGuestAccess}
          onLoginClick={onLoginClick}
          onRegisterClick={onRegisterClick}
        />

        <SkyShowcaseSection />

        <LiveJakartaSection onGuestAccess={onGuestAccess} />

        <FaqSection />
      </main>

      <footer className="w-full bg-[#FBFCFE] border-t border-slate-200">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-600">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[#0B1424]">SkyRadar</span>
            <span>Pemantau Radar Hujan & Satelit Cuaca</span>
          </div>
          <span>&copy; 2026 SkyRadar &middot; Versi 1.2.0</span>
        </div>
      </footer>
    </div>
  );
}

LandingPageV2.propTypes = {
  onGuestAccess: PropTypes.func.isRequired,
  onLoginClick: PropTypes.func.isRequired,
  onRegisterClick: PropTypes.func.isRequired,
};

export default LandingPageV2;
