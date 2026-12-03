import React from 'react';
import PropTypes from 'prop-types';
import { CloudRain, Satellite } from 'lucide-react';
import { useMap } from '@/contexts/MapContext';

function LayerToggle({ compact, embedded }) {
  const { layerType, setLayerType } = useMap();

  if (compact) {
    return (
      <>
        <button
          type="button"
          onClick={() => setLayerType('radar')}
          aria-pressed={layerType === 'radar'}
          aria-label="Tampilkan lapisan radar hujan"
          title="Radar Hujan"
          className={`flex items-center justify-center w-11 h-11 text-xs font-medium rounded-xl transition-all duration-150 active:scale-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
            layerType === 'radar'
              ? 'bg-[#2A62F4] text-white'
              : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-neutral-800'
          }`}
        >
          <CloudRain className="w-5 h-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setLayerType('satellite')}
          aria-pressed={layerType === 'satellite'}
          aria-label="Tampilkan citra satelit"
          title="Citra Satelit"
          className={`flex items-center justify-center w-11 h-11 text-xs font-medium rounded-xl transition-all duration-150 active:scale-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
            layerType === 'satellite'
              ? 'bg-[#2A62F4] text-white'
              : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-neutral-800'
          }`}
        >
          <Satellite className="w-5 h-5" aria-hidden="true" />
        </button>
      </>
    );
  }

  return (
    <div
      role="group"
      aria-label="Lapisan cuaca"
      className={
        embedded
          ? 'grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-neutral-800/80 border border-slate-200 dark:border-neutral-700/80 rounded-xl w-full'
          : 'grid grid-cols-2 gap-1 p-1 bg-white/95 dark:bg-neutral-900/95 border border-slate-200 dark:border-neutral-800 rounded-xl shadow-sm w-full'
      }
    >
      <button
        type="button"
        onClick={() => setLayerType('radar')}
        aria-pressed={layerType === 'radar'}
        className={`flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
          layerType === 'radar'
            ? 'bg-[#2A62F4] text-white shadow-sm'
            : 'text-slate-700 dark:text-neutral-300 hover:bg-white/80 dark:hover:bg-neutral-800'
        }`}
      >
        <CloudRain className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Radar</span>
      </button>
      <button
        type="button"
        onClick={() => setLayerType('satellite')}
        aria-pressed={layerType === 'satellite'}
        className={`flex items-center justify-center gap-1.5 min-h-[38px] px-2.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
          layerType === 'satellite'
            ? 'bg-[#2A62F4] text-white shadow-sm'
            : 'text-slate-700 dark:text-neutral-300 hover:bg-white/80 dark:hover:bg-neutral-800'
        }`}
      >
        <Satellite className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Satelit</span>
      </button>
    </div>
  );
}

LayerToggle.propTypes = {
  compact: PropTypes.bool,
  embedded: PropTypes.bool,
};

LayerToggle.defaultProps = {
  compact: false,
  embedded: false,
};

export default LayerToggle;
