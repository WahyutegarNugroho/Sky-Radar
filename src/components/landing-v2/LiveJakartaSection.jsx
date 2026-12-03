import React from 'react';
import PropTypes from 'prop-types';
import { CloudRain, Satellite, MapPin, RefreshCw, AlertTriangle } from 'lucide-react';
import { useWeather } from '@/hooks/useWeather';
import { getWindDirection } from '@/utils/helpers';

const MANIFESTO_ITEMS = [
  {
    title: 'Curah Hujan NASA GPM',
    body: 'Pantau pergerakan presipitasi global tiap 30 menit dengan kontrol lini masa interaktif.',
    Icon: CloudRain,
  },
  {
    title: 'Citra Satelit Himawari-9',
    body: 'Lapisan inframerah Band 13 dari NASA GIBS untuk melihat ketebalan awan konvektif.',
    Icon: Satellite,
  },
  {
    title: 'Bookmark & Preferensi',
    body: 'Simpan lokasi pantau favorit dan atur ambang peringatan cuaca di akun Anda.',
    Icon: MapPin,
  },
];

/**
 * Kanvas editorial #FBFCFE di bawah showcase langit: menampilkan 3 pilar fitur
 * dan data telemetri Open-Meteo Jakarta aktual lengkap dengan 4 state.
 */
function LiveJakartaSection({ onGuestAccess }) {
  const { weather, loading, error, retry } = useWeather(-6.2088, 106.8456);

  return (
    <section
      id="telemetri"
      aria-labelledby="telemetri-v2-heading"
      className="w-full bg-[#FBFCFE] text-[#0B1424] py-16 sm:py-24 border-b border-slate-200"
    >
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-16">
        {/* Asymmetric editorial overview + numbered capabilities */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-5 flex flex-col gap-3">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1424] leading-tight">
              Sumber data cuaca SkyRadar
            </h2>
            <p className="text-base text-slate-700 leading-relaxed">
              Radar hujan, citra satelit awan, dan prakiraan lokal digabung dalam satu tampilan peta yang ringan.
            </p>
          </div>
          <ol className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200">
            {MANIFESTO_ITEMS.map(({ title, body, Icon }, idx) => (
              <li
                key={title}
                className="py-5 first:pt-4 last:pb-4 grid grid-cols-[2.25rem_1fr] gap-4 items-start"
              >
                <span className="text-xs font-mono font-semibold text-slate-500 pt-1">
                  0{idx + 1}
                </span>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-2.5">
                    {idx === 0 ? (
                      <Icon className="w-5 h-5 text-[#2A62F4] shrink-0" aria-hidden="true" />
                    ) : (
                      <Icon className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
                    )}
                    <h3 className="text-lg font-bold text-[#0B1424] leading-snug">{title}</h3>
                  </div>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Live Open-Meteo Jakarta Telemetry */}
        <div className="flex flex-col gap-6 pt-8 border-t border-slate-200">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2
                id="telemetri-v2-heading"
                className="text-3xl sm:text-4xl font-bold tracking-tight leading-none text-[#0B1424] mb-3"
              >
                Cuaca Jakarta Sekarang
              </h2>
              <p className="text-base text-slate-700">
                Pembacaan langsung untuk wilayah Jakarta dari Open-Meteo.
              </p>
            </div>

            <button
              type="button"
              onClick={onGuestAccess}
              className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-full bg-[#2A62F4] hover:bg-[#1F54E0] text-white text-base font-semibold cursor-pointer transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1424]"
            >
              Buka Peta Interaktif
            </button>
          </div>

          {loading && !weather && (
            <div
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
              aria-busy="true"
              aria-label="Memuat data cuaca Jakarta"
            >
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-28 bg-white border border-slate-300 rounded-2xl p-5 animate-pulse motion-reduce:animate-none"
                />
              ))}
            </div>
          )}

          {!loading && error && !weather && (
            <div
              role="alert"
              className="bg-white border border-red-600 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-bold text-[#0B1424]">
                    Gagal memuat data cuaca Jakarta
                  </h3>
                  <p className="text-sm text-slate-700 mt-1">{error}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={retry}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-full bg-[#2A62F4] text-white text-base font-semibold cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Coba Lagi</span>
              </button>
            </div>
          )}

          {!loading && !error && !weather && (
            <div className="bg-white border border-slate-300 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-base text-slate-700">Data cuaca Jakarta belum tersedia.</p>
              <button
                type="button"
                onClick={retry}
                className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-full border border-slate-500 text-[#0B1424] text-base font-semibold cursor-pointer"
              >
                Muat Data
              </button>
            </div>
          )}

          {weather && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
              <div className="bg-white border border-slate-300 rounded-2xl p-5 flex flex-col gap-1.5 shadow-sm">
                <span className="text-sm font-medium text-slate-600">Suhu Udara</span>
                <span className="text-3xl font-bold text-[#0B1424]">
                  {Math.round(weather.temperature_2m)}&deg;C
                </span>
              </div>

              <div className="bg-white border border-slate-300 rounded-2xl p-5 flex flex-col gap-1.5 shadow-sm">
                <span className="text-sm font-medium text-slate-600">Kelembapan</span>
                <span className="text-3xl font-bold text-[#0B1424]">
                  {weather.relative_humidity_2m}%
                </span>
              </div>

              <div className="bg-white border border-slate-300 rounded-2xl p-5 flex flex-col gap-1.5 shadow-sm">
                <span className="text-sm font-medium text-slate-600">Kecepatan Angin</span>
                <span className="text-3xl font-bold text-[#0B1424]">
                  {Math.round(weather.wind_speed_10m)} km/jam
                </span>
                <span className="text-sm text-slate-600">
                  Arah {getWindDirection(weather.wind_direction_10m ?? 0)}
                </span>
              </div>

              <div className="bg-white border border-slate-300 rounded-2xl p-5 flex flex-col gap-1.5 shadow-sm">
                <span className="text-sm font-medium text-slate-600">Kualitas Udara</span>
                <span className="text-3xl font-bold text-[#0B1424]">
                  {weather.us_aqi ?? '-'} AQI
                </span>
                <span className="text-sm text-slate-600">Indeks standar AS</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

LiveJakartaSection.propTypes = {
  onGuestAccess: PropTypes.func.isRequired,
};

export default LiveJakartaSection;
