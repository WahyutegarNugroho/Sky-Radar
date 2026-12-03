import React from 'react';
import PropTypes from 'prop-types';
import { Compass } from 'lucide-react';
import WeatherSkyCanvas from './WeatherSkyCanvas';
import HeroWidgetCarousel from './HeroWidgetCarousel';

const HERO_SKY_STOPS = ['#0B4FE0', '#2E7DFF', '#B4D6FF'];

/**
 * Hero atmosferik dengan langit biru cerah, awan fBm lembut melarut ke hamparan putih #FBFCFE,
 * judul display 2 baris rapat, dek 8 kartu geser/klik, serta CTA akses SkyRadar.
 */
function HeroSectionV2({ onGuestAccess, onLoginClick, onRegisterClick }) {
  return (
    <section
      id="hero"
      aria-labelledby="hero-v2-heading"
      className="relative w-full pt-28 sm:pt-32 pb-0 overflow-hidden bg-[#FBFCFE]"
    >
      <WeatherSkyCanvas
        weatherType="sunny"
        skyStops={HERO_SKY_STOPS}
        cloudLight="#FFFFFF"
        cloudShadow="#B7D4FA"
        cloudCover={0.16}
        horizonMist
        sunBeams={false}
      />

      <div className="relative z-10 w-full mx-auto px-2 sm:px-6 flex flex-col items-center text-center">
        <h1
          id="hero-v2-heading"
          className="text-4xl sm:text-6xl lg:text-[5.25rem] font-semibold tracking-[-0.045em] leading-[0.95] text-white max-w-4xl mb-2 drop-shadow-sm"
        >
          <span className="block">Pantau hujan dan awan</span>
          <span className="block">Indonesia di satu peta.</span>
        </h1>

        <HeroWidgetCarousel />
      </div>

      <div className="relative z-10 w-full bg-gradient-to-b from-transparent via-[#FBFCFE]/85 to-[#FBFCFE] pt-10 pb-10 sm:pb-14">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
          <p className="text-base sm:text-lg text-[#475569] max-w-[54ch] leading-relaxed mb-6 font-medium">
            Lihat pergerakan awan hujan per jam, pantau citra satelit, dan cek prakiraan cuaca di berbagai kota Indonesia.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onGuestAccess}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-3 rounded-full bg-[#0B1424] hover:bg-slate-900 text-white text-base font-semibold cursor-pointer shadow-lg transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D55E0]"
            >
              <Compass className="w-5 h-5" aria-hidden="true" />
              <span>Buka Peta Tanpa Login</span>
            </button>

            <button
              type="button"
              onClick={onLoginClick}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-full bg-white hover:bg-slate-100 text-[#0B1424] border border-slate-400 text-base font-semibold cursor-pointer shadow-sm transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1424]"
            >
              Masuk
            </button>

            <button
              type="button"
              onClick={onRegisterClick}
              className="inline-flex items-center justify-center min-h-[44px] px-6 py-3 rounded-full bg-white hover:bg-slate-100 text-[#0B1424] border border-slate-400 text-base font-semibold cursor-pointer shadow-sm transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1424]"
            >
              Daftar Akun
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

HeroSectionV2.propTypes = {
  onGuestAccess: PropTypes.func.isRequired,
  onLoginClick: PropTypes.func.isRequired,
  onRegisterClick: PropTypes.func.isRequired,
};

export default HeroSectionV2;
