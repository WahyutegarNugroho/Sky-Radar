import React from 'react';
import PropTypes from 'prop-types';
import { Maximize2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { WEATHER_CODES } from '@/utils/constants';
import { getWeatherIconSpec, getWeatherCardTheme } from './weather-theme';

function WeatherMinimized({ weather, onExpand }) {
  const theme = getWeatherCardTheme(weather.weather_code);
  const condition = WEATHER_CODES[weather.weather_code] || '';
  const temp = Math.round(weather.temperature_2m);
  const { Icon: WeatherIcon, colorClass } = getWeatherIconSpec(weather.weather_code);

  return (
    <motion.button
      type="button"
      layout
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      onClick={onExpand}
      aria-label={`Buka detail cuaca: ${temp}°C ${condition}`}
      className={`w-full min-h-[44px] flex items-center gap-2.5 p-2.5 bg-white border ${theme.border} rounded-xl shadow-sm cursor-pointer hover:bg-slate-50 dark:bg-neutral-900/95 dark:border-neutral-800 dark:hover:bg-neutral-800 bg-gradient-to-b ${theme.bg} to-transparent transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]`}
    >
      <WeatherIcon className={`w-6 h-6 shrink-0 ${colorClass}`} aria-hidden="true" />
      <div className="flex flex-col leading-tight min-w-0">
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{temp}&deg;C</span>
        <span className="text-xs text-slate-600 dark:text-neutral-300 truncate max-w-[110px]">{condition}</span>
      </div>
      <Maximize2 className="w-3.5 h-3.5 text-slate-500 dark:text-neutral-400 shrink-0 ml-auto" aria-hidden="true" />
    </motion.button>
  );
}

WeatherMinimized.propTypes = {
  weather: PropTypes.shape({
    weather_code: PropTypes.number,
    temperature_2m: PropTypes.number,
  }).isRequired,
  onExpand: PropTypes.func.isRequired,
};

export default WeatherMinimized;
