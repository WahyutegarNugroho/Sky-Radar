import React from 'react';
import PropTypes from 'prop-types';
import { Moon, Sun, Satellite } from 'lucide-react';
import { useMap } from '@/contexts/MapContext';

function MapStyleSelector({ compact, embedded }) {
  const { mapStyle, setMapStyle } = useMap();

  const styles = [
    { key: 'dark', icon: Moon, label: 'Gelap' },
    { key: 'light', icon: Sun, label: 'Terang' },
    { key: 'satellite', icon: Satellite, label: 'Satelit' },
  ];

  if (compact) {
    return (
      <div
        role="group"
        aria-label="Gaya peta"
        className="inline-flex gap-0.5 p-0.5 bg-white/95 dark:bg-neutral-900/95 border border-slate-200 dark:border-neutral-800 rounded-lg shadow-sm shrink-0"
      >
        {styles.map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setMapStyle(key)}
            aria-pressed={mapStyle === key}
            aria-label={`Peta mode ${label}`}
            title={label}
            className={`flex items-center justify-center w-9 h-9 text-xs font-medium rounded-md transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
              mapStyle === key
                ? 'bg-[#2A62F4] text-white'
                : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
          </button>
        ))}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Gaya peta"
      className={
        embedded
          ? 'grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-neutral-800/80 border border-slate-200 dark:border-neutral-700/80 rounded-xl w-full'
          : 'grid grid-cols-3 gap-1 p-1 bg-white/95 dark:bg-neutral-900/95 border border-slate-200 dark:border-neutral-800 rounded-xl shadow-sm w-full'
      }
    >
      {styles.map(({ key, icon: Icon, label }) => (
        <button
          key={key}
          type="button"
          onClick={() => setMapStyle(key)}
          aria-pressed={mapStyle === key}
          className={`flex items-center justify-center gap-1.5 min-h-[38px] px-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
            mapStyle === key
              ? 'bg-[#2A62F4] text-white shadow-sm'
              : 'text-slate-700 dark:text-neutral-300 hover:bg-white/80 dark:hover:bg-neutral-800'
          }`}
        >
          <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
}

MapStyleSelector.propTypes = {
  compact: PropTypes.bool,
  embedded: PropTypes.bool,
};

MapStyleSelector.defaultProps = {
  compact: false,
  embedded: false,
};

export default MapStyleSelector;
