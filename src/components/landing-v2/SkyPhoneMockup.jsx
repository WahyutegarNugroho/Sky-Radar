import React, { useState, useEffect, useId } from 'react';
import PropTypes from 'prop-types';
import { motion } from 'framer-motion';
import {
  Wind,
  Droplets,
  Gauge,
  CloudSun,
  Thermometer,
  Map,
  CloudRain,
  Home,
  Satellite,
  Search,
  Wifi,
} from 'lucide-react';
import WeatherSkyCanvas from './WeatherSkyCanvas';

const STAR_POINTS = [
  { top: '8%', left: '16%', size: 2.5, opacity: 0.85 },
  { top: '12%', left: '72%', size: 2, opacity: 0.7 },
  { top: '16%', left: '54%', size: 3, opacity: 0.9 },
  { top: '18%', left: '84%', size: 2, opacity: 0.65 },
  { top: '24%', left: '28%', size: 2, opacity: 0.75 },
  { top: '27%', left: '66%', size: 2.5, opacity: 0.85 },
  { top: '31%', left: '12%', size: 2, opacity: 0.6 },
  { top: '34%', left: '44%', size: 2, opacity: 0.7 },
  { top: '36%', left: '88%', size: 2.5, opacity: 0.8 },
];

const RAIN_STREAKS = [
  { left: '10%', top: '6%', height: 42, opacity: 0.25 },
  { left: '22%', top: '14%', height: 54, opacity: 0.35 },
  { left: '34%', top: '4%', height: 38, opacity: 0.2 },
  { left: '48%', top: '18%', height: 48, opacity: 0.3 },
  { left: '62%', top: '8%', height: 52, opacity: 0.32 },
  { left: '76%', top: '15%', height: 44, opacity: 0.28 },
  { left: '88%', top: '10%', height: 40, opacity: 0.22 },
  { left: '18%', top: '30%', height: 36, opacity: 0.18 },
  { left: '56%', top: '32%', height: 40, opacity: 0.22 },
  { left: '82%', top: '29%', height: 34, opacity: 0.18 },
];

function WeatherIllustration({ iconKey, className = 'w-14 h-14' }) {
  const uid = useId();

  if (iconKey === 'sun') {
    const gradId = `${uid}-sun`;
    return (
      <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_14px_rgba(251,191,36,0.45)]`} aria-hidden="true">
        <defs>
          <radialGradient id={gradId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>
        </defs>
        <circle cx="32" cy="32" r="20" fill={`url(#${gradId})`} />
      </svg>
    );
  }

  if (iconKey === 'partly') {
    const sunId = `${uid}-psun`;
    const cloudId = `${uid}-pcloud`;
    return (
      <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_14px_rgba(15,23,42,0.28)]`} aria-hidden="true">
        <defs>
          <radialGradient id={sunId} cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="100%" stopColor="#F59E0B" />
          </radialGradient>
          <linearGradient id={cloudId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        <circle cx="39" cy="24" r="13" fill={`url(#${sunId})`} />
        <path
          d="M19 46h25a9 9 0 0 0 1.4-17.9A12.5 12.5 0 0 0 21.5 26a10 10 0 0 0-2.5 20Z"
          fill={`url(#${cloudId})`}
        />
      </svg>
    );
  }

  if (iconKey === 'rain') {
    const rainCloudId = `${uid}-rcloud`;
    return (
      <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_14px_rgba(15,23,42,0.35)]`} aria-hidden="true">
        <defs>
          <linearGradient id={rainCloudId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>
        <path
          d="M17 38h28a9.5 9.5 0 0 0 1.5-18.9A13 13 0 0 0 21 17.5a10.5 10.5 0 0 0-4 20.5Z"
          fill={`url(#${rainCloudId})`}
        />
        <g fill="#38BDF8">
          <ellipse cx="22" cy="45" rx="2" ry="3.5" transform="rotate(14 22 45)" />
          <ellipse cx="32" cy="47" rx="2" ry="3.5" transform="rotate(14 32 47)" />
          <ellipse cx="42" cy="45" rx="2" ry="3.5" transform="rotate(14 42 45)" />
          <ellipse cx="27" cy="53" rx="1.8" ry="3.2" transform="rotate(14 27 53)" />
          <ellipse cx="37" cy="53" rx="1.8" ry="3.2" transform="rotate(14 37 53)" />
        </g>
      </svg>
    );
  }

  if (iconKey === 'moon') {
    const moonId = `${uid}-moon`;
    return (
      <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_4px_14px_rgba(226,232,240,0.45)]`} aria-hidden="true">
        <defs>
          <linearGradient id={moonId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
        </defs>
        <path
          d="M36 14a18 18 0 1 0 14 29A15 15 0 0 1 36 14Z"
          fill={`url(#${moonId})`}
        />
        <path d="M44 16l1.5 3.5L49 21l-3.5 1.5L44 26l-1.5-3.5L39 21l3.5-1.5Z" fill="#F8FAFC" />
      </svg>
    );
  }

  const overcastId = `${uid}-cloud`;
  return (
    <svg viewBox="0 0 64 64" className={`${className} drop-shadow-[0_6px_14px_rgba(15,23,42,0.3)]`} aria-hidden="true">
      <defs>
        <linearGradient id={overcastId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      <path
        d="M17 44h29a10 10 0 0 0 1.6-19.8A13.5 13.5 0 0 0 21 22.2a11 11 0 0 0-4 21.8Z"
        fill={`url(#${overcastId})`}
      />
    </svg>
  );
}

WeatherIllustration.propTypes = {
  iconKey: PropTypes.string.isRequired,
  className: PropTypes.string,
};

function PhoneAtmosphere({ weatherType }) {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {/* Berkas cahaya matahari memancar tepat dari pojok kanan atas (100% 0%) seperti referensi */}
      {(weatherType === 'sunny' || weatherType === 'partly-cloudy') && (
        <>
          <div
            className="absolute top-0 right-0 w-full h-80 opacity-45 mix-blend-screen blur-[6px]"
            style={{
              background:
                'conic-gradient(from 196deg at 100% 0%, rgba(255,250,232,0) 0deg, rgba(255,250,232,0.52) 9deg, rgba(255,255,255,0) 18deg, rgba(255,248,225,0.44) 28deg, rgba(255,255,255,0) 38deg, rgba(255,252,240,0.48) 48deg, rgba(255,255,255,0) 60deg, rgba(255,250,234,0.30) 68deg, rgba(255,255,255,0) 78deg)',
              maskImage:
                'radial-gradient(circle at 100% 0%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.68) 38%, rgba(0,0,0,0.20) 72%, rgba(0,0,0,0) 98%)',
              WebkitMaskImage:
                'radial-gradient(circle at 100% 0%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.68) 38%, rgba(0,0,0,0.20) 72%, rgba(0,0,0,0) 98%)',
            }}
          />
          <div
            className="absolute -top-10 -right-10 w-44 h-44 rounded-full opacity-45 blur-2xl"
            style={{
              background: 'radial-gradient(circle, rgba(255,249,220,0.85) 0%, rgba(255,255,255,0) 70%)',
            }}
          />
        </>
      )}

      {/* Bintang ekstra tajam di bagian atas langit malam */}
      {weatherType === 'clear-night' &&
        STAR_POINTS.map((star, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-white"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              boxShadow: '0 0 6px rgba(255,255,255,0.9)',
            }}
          />
        ))}

      {/* Garis hujan tajam berlapis di paruh atas layar ponsel */}
      {(weatherType === 'rain' || weatherType === 'rainy-night') &&
        RAIN_STREAKS.map((drop, idx) => (
          <span
            key={idx}
            className="absolute w-px bg-gradient-to-b from-transparent via-sky-100 to-transparent"
            style={{
              left: drop.left,
              top: drop.top,
              height: `${drop.height}px`,
              opacity: drop.opacity + 0.08,
              transform: 'rotate(14deg)',
            }}
          />
        ))}

      {/* Vignette atmosfer halus di separuh bawah agar panel kaca tetap kontras dan terbaca jelas */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(4,10,26,0.10) 0%, rgba(4,10,26,0.02) 32%, rgba(4,10,26,0.22) 64%, rgba(4,10,26,0.42) 100%)',
        }}
      />
    </div>
  );
}

PhoneAtmosphere.propTypes = {
  weatherType: PropTypes.string.isRequired,
};

/**
 * Mockup ponsel atmosferik SkyRadar (ATM dari UI referensi):
 * atmosfer cuaca dinamis di layar, ilustrasi 3D berlapis, strip per-jam dengan legenda,
 * pil prakiraan 3 hari, dan dock navigasi kaca melayang.
 */
function SkyPhoneMockup({ scene }) {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const canAnimate = hasMounted;
  const isNight = scene.weatherType === 'clear-night' || scene.weatherType === 'rainy-night';
  const isRain = scene.weatherType === 'rain' || scene.weatherType === 'rainy-night';
  const mainIconKey =
    scene.weatherType === 'sunny'
      ? 'sun'
      : scene.weatherType === 'partly-cloudy'
        ? 'partly'
        : isRain
          ? 'rain'
          : scene.weatherType === 'clear-night'
            ? 'moon'
            : 'cloud';

  const rainAmounts = ['1,8 mm', '1,1 mm', '0,6 mm', '0,2 mm'];
  const skyStops = scene.skyStops ?? ['#0B4FE0', '#2E7DFF', '#7CB8FF'];

  return (
    <div className="w-full max-w-[306px] mx-auto rounded-[44px] bg-[#161922] p-[9px] shadow-[0_28px_65px_-16px_rgba(2,8,23,0.68)] ring-1 ring-white/25">
      <div
        className="relative rounded-[35px] px-4 pt-3 pb-3.5 text-white flex flex-col gap-3 min-h-[548px] justify-between overflow-hidden"
        style={{ background: scene.phoneGradient }}
      >
        {/* Langit 3D volumetrik WebGL nyata di dalam layar mockup ponsel */}
        <WeatherSkyCanvas
          weatherType={scene.weatherType}
          skyStops={skyStops}
          cloudLight={scene.cloudLight}
          cloudShadow={scene.cloudShadow}
          cloudCover={scene.cloudCover}
        />
        <PhoneAtmosphere weatherType={scene.weatherType} />

        {/* Status bar + Dynamic Island */}
        <div className="relative z-10 flex items-center justify-between text-[11px] font-semibold px-1 tabular-nums">
          <span>{isNight ? '21:41' : '09:41'}</span>
          <div className="w-[74px] h-[19px] rounded-full bg-black shadow-inner" aria-hidden="true" />
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <Wifi className="w-3.5 h-3.5" />
            <span className="inline-flex items-center w-5 h-2.5 rounded-[3px] border border-white/80 p-[1px]">
              <span className="w-3.5 h-full rounded-[1px] bg-emerald-400" />
            </span>
          </div>
        </div>

        {/* Konten utama ponsel dengan transisi halus */}
        <motion.div
          key={`content-${scene.id}`}
          initial={canAnimate ? { opacity: 0.25, y: 8 } : false}
          animate={{ opacity: 1, y: 0 }}
          transition={
            canAnimate
              ? { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
              : { duration: 0 }
          }
          className="relative z-10 flex flex-col gap-3 flex-1 justify-between"
        >
          {/* Lokasi + Suhu Hero + 3 Mini Stats */}
          <div className="flex flex-col gap-2.5">
            <div className="px-0.5">
              <p className="text-[22px] font-normal tracking-tight leading-tight">{scene.city}</p>
              <p className="text-xs text-white/75">{scene.dateLabel}</p>
            </div>

            <div className="flex items-center justify-between gap-2 px-1 py-0.5">
              <WeatherIllustration iconKey={mainIconKey} className="w-16 h-16 shrink-0" />
              <div className="text-right tabular-nums">
                <p className="text-[52px] font-light tracking-tight leading-none">{scene.temp}&deg;</p>
                <p className="text-xs text-white/85 mt-1">{scene.condition}</p>
              </div>
            </div>

            {/* 3 Mini Stats bergaya squircle badge */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-center tabular-nums">
              <div className="flex flex-col items-center gap-1">
                <span className="w-8 h-8 rounded-xl bg-white/12 border border-white/20 flex items-center justify-center backdrop-blur-xs">
                  <Gauge className="w-4 h-4 text-white/90" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold leading-tight">{scene.metrics.aqi.value} AQI</span>
                <span className="text-[11px] text-white/70 leading-none">Udara</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="w-8 h-8 rounded-xl bg-white/12 border border-white/20 flex items-center justify-center backdrop-blur-xs">
                  <Wind className="w-4 h-4 text-white/90" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold leading-tight">{scene.metrics.wind.speed} km/jam</span>
                <span className="text-[11px] text-white/70 leading-none">Angin</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="w-8 h-8 rounded-xl bg-white/12 border border-white/20 flex items-center justify-center backdrop-blur-xs">
                  <Droplets className="w-4 h-4 text-white/90" aria-hidden="true" />
                </span>
                <span className="text-xs font-semibold leading-tight">{scene.metrics.humidity.value}%</span>
                <span className="text-[11px] text-white/70 leading-none">Lembap</span>
              </div>
            </div>
          </div>

          {/* Kartu Prakiraan Per-Jam dengan kolom legenda kiri */}
          <div className="rounded-2xl bg-white/[0.08] border border-white/15 backdrop-blur-sm px-2.5 py-2.5 grid grid-cols-5 gap-1 items-center text-center tabular-nums">
            <div className="flex flex-col items-center justify-between gap-2 text-white/80 pr-1 border-r border-white/10">
              <span className="w-6 h-6 rounded-full bg-white/12 flex items-center justify-center">
                <CloudSun className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
              {isRain ? (
                <Droplets className="w-3.5 h-3.5 text-sky-200" aria-hidden="true" />
              ) : null}
              <Thermometer className="w-3.5 h-3.5 text-white/80" aria-hidden="true" />
            </div>
            {scene.hourly.map((slot, idx) => (
              <div
                key={slot.time}
                className="flex flex-col items-center gap-1 py-1"
              >
                <span className="text-[11px] text-white/80">
                  {slot.time === 'Kini' ? 'Kini' : slot.time.replace(':00', '')}
                </span>
                <WeatherIllustration iconKey={slot.icon} className="w-5 h-5" />
                {isRain ? (
                  <span className="text-[10px] text-sky-200 leading-none">{rainAmounts[idx] ?? '0,2 mm'}</span>
                ) : null}
                <span className="text-xs font-semibold">{slot.temp}&deg;</span>
              </div>
            ))}
          </div>

          {/* 3 Baris Prakiraan Harian bergaya glass pill */}
          <div className="flex flex-col gap-1.5">
            {scene.daily.map((row) => (
              <div
                key={row.day}
                className="rounded-full bg-white/[0.08] border border-white/15 px-3.5 py-1.5 flex items-center justify-between text-xs tabular-nums"
              >
                <span className="font-medium text-white/95 w-16">{row.day}</span>
                <WeatherIllustration iconKey={row.icon} className="w-5 h-5" />
                <span className="font-semibold">
                  {row.high}&deg; <span className="text-white/60 font-normal">/ {row.low}&deg;</span>
                </span>
              </div>
            ))}
          </div>

          {/* Floating Glass Bottom Navigation Dock */}
          <div
            className="rounded-full bg-white/[0.09] border border-white/15 backdrop-blur-md px-3 py-1 flex items-center justify-between text-white/75"
            aria-hidden="true"
          >
            <Map className="w-4 h-4" />
            <CloudRain className="w-4 h-4" />
            <span className="px-3 py-1 rounded-full bg-white/18 text-white">
              <Home className="w-4 h-4" />
            </span>
            <Satellite className="w-4 h-4" />
            <Search className="w-4 h-4" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

SkyPhoneMockup.propTypes = {
  scene: PropTypes.shape({
    id: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    dateLabel: PropTypes.string.isRequired,
    temp: PropTypes.number.isRequired,
    condition: PropTypes.string.isRequired,
    weatherType: PropTypes.string.isRequired,
    phoneGradient: PropTypes.string.isRequired,
    skyStops: PropTypes.arrayOf(PropTypes.string),
    cloudLight: PropTypes.string,
    cloudShadow: PropTypes.string,
    cloudCover: PropTypes.number,
    hourly: PropTypes.arrayOf(
      PropTypes.shape({
        time: PropTypes.string.isRequired,
        temp: PropTypes.number.isRequired,
        icon: PropTypes.string.isRequired,
      })
    ).isRequired,
    daily: PropTypes.arrayOf(
      PropTypes.shape({
        day: PropTypes.string.isRequired,
        icon: PropTypes.string.isRequired,
        high: PropTypes.number.isRequired,
        low: PropTypes.number.isRequired,
      })
    ).isRequired,
    metrics: PropTypes.object.isRequired,
  }).isRequired,
};

export default SkyPhoneMockup;
