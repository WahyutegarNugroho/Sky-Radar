import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Info, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function Legend({ layerType, compact }) {
  const [isOpen, setIsOpen] = useState(false);
  const [desktopExpanded, setDesktopExpanded] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setIsOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen]);

  const rainLevels = [
    { color: 'bg-emerald-600', label: 'Ringan (0.1+ mm/jam)' },
    { color: 'bg-yellow-400', label: 'Sedang (1+ mm/jam)' },
    { color: 'bg-orange-500', label: 'Cukup Lebat (3+ mm/jam)' },
    { color: 'bg-red-500', label: 'Lebat (6+ mm/jam)' },
    { color: 'bg-purple-600', label: 'Ekstrim (10+ mm/jam)' },
  ];

  const cloudLevels = [
    { color: 'bg-neutral-500', label: 'Awan Tipis' },
    { color: 'bg-cyan-500', label: 'Awan Sedang' },
    { color: 'bg-green-500', label: 'Awan Dingin' },
    { color: 'bg-yellow-400', label: 'Awan Sangat Dingin' },
    { color: 'bg-red-500', label: 'Puncak Badai' },
  ];

  const title = layerType === 'satellite' ? 'Suhu & Jenis Awan' : 'Curah Hujan (NASA GPM)';
  const levels = layerType === 'satellite' ? cloudLevels : rainLevels;

  if (compact) {
    return (
      <div className="relative" ref={ref}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={title}
          aria-expanded={isOpen}
          className="flex items-center justify-center w-11 h-11 text-slate-600 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-xl transition-all duration-150 shrink-0 active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]"
          title={title}
        >
          <Info className="w-5 h-5" aria-hidden="true" />
        </button>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.12 }}
              className="absolute bottom-full left-0 mb-2 z-[1300] p-3 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl shadow-xl min-w-[170px]"
            >
              <span className="text-xs text-slate-700 dark:text-neutral-200 font-semibold block mb-2">{title}</span>
              <div className="flex flex-col gap-1.5">
                {levels.map((level) => (
                  <div key={level.label} className="flex items-center gap-2 text-xs text-slate-700 dark:text-neutral-300">
                    <span className={`w-3 h-3 rounded-sm shrink-0 ${level.color}`} aria-hidden="true" />
                    <span>{level.label}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="bg-white/95 dark:bg-neutral-900/95 backdrop-blur border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-sm transition-colors duration-300 overflow-hidden">
      <button
        type="button"
        onClick={() => setDesktopExpanded((prev) => !prev)}
        aria-expanded={desktopExpanded}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-neutral-200 hover:bg-slate-50 dark:hover:bg-neutral-800/70 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]"
      >
        <span className="flex items-center gap-2">
          <span className="inline-flex items-center gap-0.5" aria-hidden="true">
            {levels.map((level) => (
              <span key={level.label} className={`w-2 h-2 rounded-full ${level.color}`} />
            ))}
          </span>
          <span>{title}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 dark:text-neutral-400 transition-transform duration-200 ${
            desktopExpanded ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence initial={false}>
        {desktopExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden border-t border-slate-100 dark:border-neutral-800"
          >
            <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 px-3 py-2.5">
              {levels.map((level) => (
                <div key={level.label} className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-neutral-300">
                  <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${level.color}`} aria-hidden="true" />
                  <span className="truncate">{level.label}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

Legend.propTypes = {
  layerType: PropTypes.string.isRequired,
  compact: PropTypes.bool,
};

Legend.defaultProps = {
  compact: false,
};

export default Legend;
