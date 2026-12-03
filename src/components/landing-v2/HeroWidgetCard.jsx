import React from 'react';
import PropTypes from 'prop-types';
import { CloudSun, Wind, Droplets, Sun } from 'lucide-react';

const CARD_SHELL_CLASS =
  'w-[216px] h-[216px] sm:w-[236px] sm:h-[236px] rounded-2xl p-3.5 sm:p-4 shadow-xl transition-colors';

/**
 * Renderer 8 variasi kartu widget cuaca SkyRadar dengan ukuran seragam
 * agar lengkungan carousel hero terlihat rapi dan simetris di semua posisi.
 */
function HeroWidgetCard({ card, isActive }) {
  const activeBorder = isActive ? 'border-[#2A62F4]' : 'border-slate-300';

  if (card.kind === 'main-forecast') {
    return (
      <div
        className={`${CARD_SHELL_CLASS} bg-white text-[#0B1424] border ${activeBorder} shadow-2xl flex flex-col justify-between text-left`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <CloudSun className="w-6 h-6 sm:w-7 sm:h-7 text-amber-500 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-bold leading-tight truncate">{card.title}</p>
              <p className="text-xs sm:text-sm text-slate-600 truncate">{card.subtitle}</p>
            </div>
          </div>
          <div className="text-right tabular-nums shrink-0">
            <span className="text-xl sm:text-2xl font-bold leading-none">{card.value}</span>
            <p className="text-xs sm:text-sm text-slate-600">{card.meta}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-1 py-1.5 border-y border-slate-200 text-center tabular-nums">
          {[
            ['Kini', '30°'],
            ['17:00', '29°'],
            ['18:00', '28°'],
            ['19:00', '27°'],
          ].map(([jam, suhu]) => (
            <div key={jam} className="flex flex-col items-center gap-0.5">
              <span className="text-xs text-slate-600">{jam}</span>
              <span className="text-xs sm:text-sm font-bold text-[#0B1424]">{suhu}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-0.5 text-xs sm:text-sm tabular-nums">
          <div className="flex items-center justify-between text-slate-700">
            <span>Kamis</span>
            <span className="font-semibold text-[#0B1424]">31° / 24°</span>
          </div>
          <div className="flex items-center justify-between text-slate-700">
            <span>Jumat</span>
            <span className="font-semibold text-[#0B1424]">29° / 24°</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1.5 border-t border-slate-200 text-xs sm:text-sm text-slate-700 tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Wind className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#2A62F4]" aria-hidden="true" />
            13 km/jam
          </span>
          <span className="inline-flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0369A1]" aria-hidden="true" />
            64%
          </span>
        </div>
      </div>
    );
  }

  if (card.kind === 'moon') {
    return (
      <div
        className={`${CARD_SHELL_CLASS} bg-gradient-to-b from-[#0C4DE0] to-[#082B8A] text-white border border-blue-400/60 flex flex-col items-center justify-between text-center`}
      >
        <p className="text-xs sm:text-sm font-semibold text-blue-100 m-0">{card.meta}</p>
        <svg className="w-16 h-16 sm:w-20 sm:h-20" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#1E3A8A" />
          <path d="M32 10 A22 22 0 1 1 32 54 A14 22 0 1 0 32 10 Z" fill="#E2E8F0" />
        </svg>
        <div className="tabular-nums">
          <p className="text-2xl sm:text-3xl font-bold leading-none">{card.value}</p>
          <p className="text-xs sm:text-sm text-blue-100 mt-1">{card.subtitle}</p>
        </div>
      </div>
    );
  }

  if (card.kind === 'date') {
    return (
      <div
        className={`${CARD_SHELL_CLASS} bg-[#0B111C] text-white border border-slate-700 flex flex-col justify-between text-left`}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="text-4xl sm:text-5xl font-bold tabular-nums leading-none tracking-tight">02</p>
          <span className="text-xs sm:text-sm text-slate-300 font-medium tabular-nums">{card.meta}</span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden" aria-hidden="true">
          <div className="h-full w-2/3 bg-[#2A62F4] rounded-full" />
        </div>
        <div className="flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate">{card.title}</p>
            <p className="text-xs sm:text-sm text-slate-300 truncate">{card.subtitle}</p>
          </div>
          <span className="text-xl sm:text-2xl font-bold tabular-nums leading-none">{card.value}</span>
        </div>
      </div>
    );
  }

  if (card.kind === 'wide-sky') {
    return (
      <div
        className={`${CARD_SHELL_CLASS} relative bg-gradient-to-b from-[#0E7490] via-[#0284C7] to-[#0F172A] text-white border border-sky-300/60 flex flex-col justify-between text-left overflow-hidden`}
      >
        <svg
          className="absolute inset-x-0 bottom-0 w-full h-28 opacity-85 pointer-events-none"
          viewBox="0 0 260 96"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 96 L48 42 L95 72 L152 24 L208 66 L260 36 L260 96 Z" fill="#0F172A" />
          <path d="M132 45 L152 24 L170 43 L156 38 L146 47 Z" fill="#E2E8F0" />
        </svg>
        <div className="relative z-10 flex items-baseline justify-between gap-2">
          <p className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums leading-none">
            {card.value}
          </p>
          <span className="text-xs text-sky-100 font-medium truncate">{card.meta}</span>
        </div>
        <div className="relative z-10">
          <p className="text-sm sm:text-base font-semibold">{card.title}</p>
          <p className="text-xs sm:text-sm text-sky-100">{card.subtitle}</p>
        </div>
      </div>
    );
  }

  if (card.kind === 'temp-range') {
    return (
      <div
        className={`${CARD_SHELL_CLASS} bg-[#0B111C] text-white border border-slate-700 flex justify-between text-left`}
      >
        <div className="flex flex-col justify-between">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-slate-300">{card.title}</p>
            <p className="text-xs text-slate-400">{card.subtitle}</p>
          </div>
          <span className="text-3xl sm:text-4xl font-bold tabular-nums leading-none">{card.value}</span>
          <div className="text-xs sm:text-sm tabular-nums">
            <p className="text-orange-400 font-semibold">32&deg; maks</p>
            <p className="text-sky-400 font-semibold">24&deg; min</p>
          </div>
        </div>
        <div className="flex flex-col justify-between items-end py-1" aria-hidden="true">
          {Array.from({ length: 9 }).map((_, i) => (
            <span
              key={i}
              className={`h-0.5 rounded-full ${i === 3 ? 'w-6 bg-[#2A62F4]' : 'w-3.5 bg-slate-600'}`}
            />
          ))}
        </div>
      </div>
    );
  }

  if (card.kind === 'aqi') {
    return (
      <div
        className={`${CARD_SHELL_CLASS} bg-[#063B2C] text-white border border-emerald-500/50 flex flex-col justify-between text-left`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm sm:text-base font-bold truncate">{card.title}</span>
          <span className="text-xs sm:text-sm font-semibold text-emerald-300 shrink-0">{card.subtitle}</span>
        </div>
        <div className="flex items-baseline justify-between tabular-nums">
          <span className="text-3xl sm:text-4xl font-bold">{card.value}</span>
          <span className="text-xs sm:text-sm text-emerald-100">{card.meta}</span>
        </div>
        <svg className="w-full h-11" viewBox="0 0 120 32" aria-hidden="true">
          <path
            d="M2 24 C24 22, 42 12, 64 16 C86 20, 102 8, 118 11"
            fill="none"
            stroke="#34D399"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  if (card.kind === 'warm-horizon') {
    return (
      <div
        className={`${CARD_SHELL_CLASS} relative bg-gradient-to-b from-[#0284C7] via-[#FDBA74] to-[#EA580C] text-white border border-amber-200/70 flex flex-col justify-between text-left overflow-hidden`}
      >
        <svg
          className="absolute inset-x-0 bottom-0 w-full h-24 pointer-events-none"
          viewBox="0 0 250 64"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 36 Q70 18 140 34 T250 28 L250 64 L0 64 Z" fill="#C2410C" opacity="0.9" />
        </svg>
        <div className="relative z-10 flex items-baseline justify-between gap-2">
          <p className="text-3xl sm:text-4xl font-bold tracking-tight tabular-nums leading-none drop-shadow-sm">
            10:00
          </p>
          <span className="text-xs font-semibold text-white/95">WITA</span>
        </div>
        <div className="relative z-10 flex items-end justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm sm:text-base font-semibold truncate">{card.title}</p>
            <p className="text-xs sm:text-sm text-white/95 truncate">{card.subtitle}</p>
          </div>
          <span className="text-xl sm:text-2xl font-bold tabular-nums leading-none shrink-0">{card.value}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`${CARD_SHELL_CLASS} bg-white text-[#0B1424] border ${activeBorder} flex flex-col items-center justify-between text-center`}
    >
      <div className="flex flex-col items-center">
        <p className="text-sm sm:text-base font-bold text-[#0B1424]">{card.title}</p>
        <p className="text-xs text-slate-600">{card.subtitle}</p>
      </div>
      <div className="relative flex items-center justify-center w-16 h-16" aria-hidden="true">
        <span className="w-11 h-11 rounded-full bg-gradient-to-br from-rose-400 to-amber-300 translate-x-2 -translate-y-1" />
        <Sun className="w-7 h-7 text-amber-500 absolute" />
      </div>
      <div className="tabular-nums">
        <p className="text-3xl font-bold leading-none">{card.value}</p>
        <p className="text-xs text-slate-600 mt-1">{card.meta}</p>
      </div>
    </div>
  );
}

HeroWidgetCard.propTypes = {
  card: PropTypes.shape({
    id: PropTypes.string.isRequired,
    kind: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    subtitle: PropTypes.string.isRequired,
    value: PropTypes.string.isRequired,
    meta: PropTypes.string.isRequired,
  }).isRequired,
  isActive: PropTypes.bool.isRequired,
};

export default HeroWidgetCard;
