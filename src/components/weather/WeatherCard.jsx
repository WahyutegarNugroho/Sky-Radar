import { useState, useEffect, useCallback, useSyncExternalStore } from 'react';
import PropTypes from 'prop-types';
import { AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import WeatherMinimized from './WeatherMinimized';
import WeatherExpanded from './WeatherExpanded';
import WeatherChart from './WeatherChart';
import WeatherDaily from './WeatherDaily';
import HourlyTrendChart from './HourlyTrendChart';
import { getWeatherError } from '@/lib/errors';
import { WEATHER_THRESHOLDS } from '@/utils/constants';
import { getWeatherCardTheme } from './weather-theme';

const subscribeViewport = (callback) => {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
};

function WeatherCard({ weather, loading, error, latitude, longitude, locationName, customThresholds, onClose }) {
  const coordKey = `${latitude},${longitude}`;
  const isMobile = useSyncExternalStore(
    subscribeViewport,
    () => window.innerWidth < 640,
    () => false,
  );
  const [minimizedOverride, setMinimizedOverride] = useState(null);
  const [currentTime, setCurrentTime] = useState('');
  const [forecastTab, setForecastTab] = useState('hourly');
  const thresholds = customThresholds || WEATHER_THRESHOLDS;

  const isMinimized =
    minimizedOverride === null
      ? isMobile
      : minimizedOverride.key === coordKey
        ? minimizedOverride.value
        : false;

  useEffect(() => {
    const offsetSeconds = weather?.utcOffsetSeconds;
    if (offsetSeconds === undefined) return;
    const updateTime = () => {
      const systemUtc = Date.now() + new Date().getTimezoneOffset() * 60000;
      const targetTime = new Date(systemUtc + offsetSeconds * 1000);
      setCurrentTime(targetTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
    };
    const initTimer = setTimeout(updateTime, 0);
    const timer = setInterval(updateTime, 30000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(timer);
    };
  }, [weather?.utcOffsetSeconds]);

  const handleMinimize = useCallback(
    () => setMinimizedOverride({ key: coordKey, value: true }),
    [coordKey],
  );
  const handleExpand = useCallback(
    () => setMinimizedOverride({ key: coordKey, value: false }),
    [coordKey],
  );

  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-2.5 p-3 bg-white/90 dark:bg-neutral-900/90 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-sm w-full sm:max-w-[280px]"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-full bg-neutral-200 dark:bg-neutral-700 animate-pulse" />
          <div className="flex flex-col gap-1.5 flex-1">
            <div className="h-3 w-16 bg-neutral-200 dark:bg-neutral-700 rounded animate-pulse" />
            <div className="h-2.5 w-12 bg-neutral-200 dark:bg-neutral-700 rounded animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <div className="h-12 bg-neutral-200 dark:bg-neutral-700 rounded-xl animate-pulse" />
          <div className="h-12 bg-neutral-200 dark:bg-neutral-700 rounded-xl animate-pulse" />
          <div className="h-12 bg-neutral-200 dark:bg-neutral-700 rounded-xl animate-pulse" />
          <div className="h-12 bg-neutral-200 dark:bg-neutral-700 rounded-xl animate-pulse" />
        </div>
      </motion.div>
    );
  }

  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-2 p-2.5 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-2xl shadow-sm"
      >
        <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
        <span className="text-xs text-red-600 dark:text-red-400">{getWeatherError(error).title || error}</span>
      </motion.div>
    );
  }

  if (!weather) return null;

  const alerts = [];
  if (weather.wind_speed_10m > thresholds.highWind) {
    alerts.push(`Angin Kencang (${Math.round(weather.wind_speed_10m)} km/jam)`);
  }
  if (weather.precipitation > thresholds.heavyRain) {
    alerts.push(`Hujan Lebat (${weather.precipitation} mm)`);
  }

  const theme = getWeatherCardTheme(weather.weather_code);
  const hasHourly = Boolean(weather.hourly && weather.hourly.length > 0);
  const activeTab = hasHourly ? forecastTab : 'daily';

  const forecastSection = (
    <div className="flex flex-col gap-3">
      {hasHourly && (
        <div
          role="tablist"
          aria-label="Pilihan rentang prakiraan"
          className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-neutral-800/80 border border-slate-200 dark:border-neutral-700 rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hourly'}
            onClick={() => setForecastTab('hourly')}
            className={`min-h-[36px] px-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
              activeTab === 'hourly'
                ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-sm'
                : 'text-slate-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            24 Jam
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'daily'}
            onClick={() => setForecastTab('daily')}
            className={`min-h-[36px] px-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
              activeTab === 'daily'
                ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-100 shadow-sm'
                : 'text-slate-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            7 Hari
          </button>
        </div>
      )}

      {activeTab === 'hourly' && hasHourly ? (
        <HourlyTrendChart hourly={weather.hourly} />
      ) : (
        <div className="flex flex-col gap-3">
          <WeatherChart daily={weather.daily} />
          <hr className="border-slate-200 dark:border-neutral-800/80" />
          <WeatherDaily daily={weather.daily} />
        </div>
      )}
    </div>
  );

  return (
    <>
      {isMinimized ? (
        <WeatherMinimized weather={weather} onExpand={handleExpand} />
      ) : isMobile ? (
        <div className="flex flex-col gap-3.5 w-full">
          <WeatherExpanded
            weather={weather}
            locationName={locationName}
            currentTime={currentTime}
            timezoneAbbr={weather.timezoneAbbr || 'WIB'}
            alerts={alerts}
            onMinimize={handleMinimize}
            onClose={onClose}
          />
          {forecastSection}
        </div>
      ) : (
        <motion.div
          key="expanded"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`flex flex-col gap-3.5 p-4 bg-white border ${theme.border} dark:bg-neutral-900 dark:border-neutral-800 rounded-2xl shadow-xl w-full sm:max-w-[292px] bg-gradient-to-b ${theme.bg} to-transparent transition-colors duration-300 pointer-events-auto`}
        >
          <WeatherExpanded
            weather={weather}
            locationName={locationName}
            currentTime={currentTime}
            timezoneAbbr={weather.timezoneAbbr || 'WIB'}
            alerts={alerts}
            onMinimize={handleMinimize}
          />
          {forecastSection}
        </motion.div>
      )}
    </>
  );
}

WeatherCard.propTypes = {
  weather: PropTypes.shape({
    weather_code: PropTypes.number,
    temperature_2m: PropTypes.number,
    relative_humidity_2m: PropTypes.number,
    precipitation: PropTypes.number,
    wind_speed_10m: PropTypes.number,
    wind_direction_10m: PropTypes.number,
    shortwave_radiation: PropTypes.number,
    us_aqi: PropTypes.number,
    utcOffsetSeconds: PropTypes.number,
    timezoneAbbr: PropTypes.string,
    daily: PropTypes.arrayOf(PropTypes.shape({
      time: PropTypes.string,
      weather_code: PropTypes.number,
      temp_max: PropTypes.number,
      temp_min: PropTypes.number,
      precip_sum: PropTypes.number,
    })),
    hourly: PropTypes.arrayOf(PropTypes.shape({
      time: PropTypes.string,
      temperature_2m: PropTypes.number,
      precipitation: PropTypes.number,
      weather_code: PropTypes.number,
      wind_speed_10m: PropTypes.number,
    })),
  }),
  loading: PropTypes.bool,
  error: PropTypes.string,
  latitude: PropTypes.number,
  longitude: PropTypes.number,
  locationName: PropTypes.string,
  customThresholds: PropTypes.shape({
    highWind: PropTypes.number,
    heavyRain: PropTypes.number,
    poorAQI: PropTypes.number,
  }),
  onClose: PropTypes.func,
};

WeatherCard.defaultProps = {
  weather: null,
  loading: false,
  error: '',
  latitude: 0,
  longitude: 0,
  locationName: '',
  customThresholds: null,
  onClose: null,
};

export default WeatherCard;