import React from 'react';
import PropTypes from 'prop-types';
import { Wind, Thermometer, Droplets, CloudRain, Sun, AlertTriangle, Clock } from 'lucide-react';
import { WEATHER_CODES } from '@/utils/constants';
import { getWindDirection } from '@/utils/helpers';
import { getWeatherIconSpec } from './weather-theme';

function getAQIDetails(aqi) {
  if (aqi === null || aqi === undefined) {
    return {
      label: 'Tidak tersedia',
      color: 'text-slate-700 dark:text-neutral-300 bg-slate-100 dark:bg-neutral-800/70 border-slate-200 dark:border-neutral-700',
    };
  }
  if (aqi <= 50) {
    return {
      label: 'Baik',
      color: 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60',
    };
  }
  if (aqi <= 100) {
    return {
      label: 'Sedang',
      color: 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800/60',
    };
  }
  if (aqi <= 150) {
    return {
      label: 'Kurang Sehat (Sensitif)',
      color: 'text-orange-800 dark:text-orange-300 bg-orange-50 dark:bg-orange-950/30 border-orange-300 dark:border-orange-800/60',
    };
  }
  return {
    label: 'Tidak Sehat',
    color: 'text-red-800 dark:text-red-300 bg-red-50 dark:bg-red-950/35 border-red-300 dark:border-red-800/60',
  };
}

function WeatherExpanded({ weather, locationName, currentTime, timezoneAbbr, alerts, onMinimize, onClose }) {
  const condition = WEATHER_CODES[weather.weather_code] || `Kode ${weather.weather_code}`;
  const windDir = getWindDirection(weather.wind_direction_10m);
  const aqiInfo = getAQIDetails(weather.us_aqi);
  const { Icon: WeatherIcon, colorClass } = getWeatherIconSpec(weather.weather_code);

  return (
    <div className="flex flex-col gap-3 w-full">
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1 min-w-0">
          {currentTime && (
            <div className="inline-flex items-center gap-1 w-max text-xs text-slate-700 dark:text-neutral-200 font-mono tabular-nums bg-slate-100 dark:bg-neutral-800/90 border border-slate-200 dark:border-neutral-700 px-2 py-0.5 rounded-lg">
              <Clock className="w-3 h-3 text-slate-500 dark:text-neutral-400" aria-hidden="true" />
              <span>{currentTime}</span>
              <span className="text-slate-600 dark:text-neutral-300 font-medium">{timezoneAbbr || 'WIB'}</span>
            </div>
          )}
          {locationName && (
            <div className="text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate">
              {locationName}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Perkecil kartu cuaca"
            className="min-h-[36px] px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-neutral-200 border border-slate-200 dark:border-neutral-700 rounded-lg hover:bg-slate-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]"
          >
            Perkecil
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup panel cuaca"
              className="min-h-[36px] px-2.5 py-1 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              Tutup
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <WeatherIcon className={`w-4 h-4 ${colorClass}`} aria-hidden="true" />
        <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 m-0">{condition}</h3>
      </div>

      {alerts.length > 0 && (
        <div
          role="status"
          className="flex flex-col gap-1.5 p-2.5 bg-red-50 dark:bg-red-950/30 border border-red-300 dark:border-red-800/50 rounded-xl"
        >
          {alerts.map((text, idx) => (
            <div key={idx} className="flex items-center gap-1.5 text-xs font-medium text-red-800 dark:text-red-300">
              <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
              <span className="truncate">{text}</span>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-0.5 p-2.5 bg-slate-50 dark:bg-neutral-800/70 rounded-xl">
          <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-neutral-300">
            <Thermometer className="w-3.5 h-3.5 text-red-500" aria-hidden="true" />
            <span>Suhu</span>
          </div>
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {Math.round(weather.temperature_2m)}&deg;C
          </span>
        </div>

        <div className="flex flex-col gap-0.5 p-2.5 bg-slate-50 dark:bg-neutral-800/70 rounded-xl">
          <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-neutral-300">
            <Droplets className="w-3.5 h-3.5 text-blue-500" aria-hidden="true" />
            <span>Kelembaban</span>
          </div>
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {weather.relative_humidity_2m}%
          </span>
        </div>

        <div className="flex flex-col gap-0.5 p-2.5 bg-slate-50 dark:bg-neutral-800/70 rounded-xl">
          <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-neutral-300">
            <Wind className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
            <span>Kec. Angin</span>
          </div>
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
            {Math.round(weather.wind_speed_10m)} km/jam
          </span>
        </div>

        <div className="flex flex-col gap-0.5 p-2.5 bg-slate-50 dark:bg-neutral-800/70 rounded-xl">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-neutral-300">
            <div className="relative w-3.5 h-3.5 flex items-center justify-center bg-white dark:bg-neutral-950 border border-slate-300 dark:border-neutral-700 rounded-sm shrink-0" aria-hidden="true">
              <div
                className="w-0.5 h-2.5 bg-blue-600 dark:bg-blue-400 transition-transform"
                style={{ transform: `rotate(${weather.wind_direction_10m}deg)`, transformOrigin: 'center' }}
              />
            </div>
            <span>Arah Angin</span>
          </div>
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
            {windDir}
          </span>
        </div>

        <div className="flex flex-col gap-0.5 p-2.5 bg-slate-50 dark:bg-neutral-800/70 rounded-xl">
          <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-neutral-300">
            <CloudRain className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
            <span>Hujan</span>
          </div>
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {weather.precipitation} mm
          </span>
        </div>

        <div className="flex flex-col gap-0.5 p-2.5 bg-slate-50 dark:bg-neutral-800/70 rounded-xl">
          <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-neutral-300">
            <Sun className="w-3.5 h-3.5 text-amber-500" aria-hidden="true" />
            <span>Radiasi</span>
          </div>
          <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 truncate">
            {weather.shortwave_radiation} W/m&sup2;
          </span>
        </div>
      </div>

      <div className={`flex items-center justify-between gap-2 p-2.5 border ${aqiInfo.color} rounded-xl`}>
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-medium text-slate-700 dark:text-neutral-200">
            Kualitas Udara (US AQI)
          </span>
          <span className="text-xs font-bold leading-tight">{aqiInfo.label}</span>
        </div>
        {weather.us_aqi !== null && (
          <span className="font-mono text-sm font-bold text-neutral-900 dark:text-neutral-100">
            {weather.us_aqi}
          </span>
        )}
      </div>
    </div>
  );
}

WeatherExpanded.propTypes = {
  weather: PropTypes.shape({
    weather_code: PropTypes.number,
    temperature_2m: PropTypes.number,
    relative_humidity_2m: PropTypes.number,
    precipitation: PropTypes.number,
    wind_speed_10m: PropTypes.number,
    wind_direction_10m: PropTypes.number,
    shortwave_radiation: PropTypes.number,
    us_aqi: PropTypes.number,
  }).isRequired,
  locationName: PropTypes.string,
  currentTime: PropTypes.string,
  timezoneAbbr: PropTypes.string,
  alerts: PropTypes.arrayOf(PropTypes.string),
  onMinimize: PropTypes.func.isRequired,
  onClose: PropTypes.func,
};

WeatherExpanded.defaultProps = {
  locationName: '',
  currentTime: '',
  timezoneAbbr: 'WIB',
  alerts: [],
  onClose: null,
};

export default WeatherExpanded;
