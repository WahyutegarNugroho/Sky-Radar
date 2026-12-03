import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Palette, Check, ChevronDown } from 'lucide-react';
import { COLOR_SCHEMES } from '@/utils/constants';
import { motion, AnimatePresence } from 'framer-motion';
import { useMap } from '@/contexts/MapContext';

function ColorSchemePicker({ inline, embedded }) {
  const { layerType, colorSchemeId, setColorSchemeId } = useMap();
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef(null);

  const activeScheme = COLOR_SCHEMES.find((s) => s.id === Number(colorSchemeId)) || COLOR_SCHEMES[0];

  useEffect(() => {
    if (!isOpen) return;
    const handleEscape = (e) => { if (e.key === 'Escape') setIsOpen(false); };
    const handleClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('keydown', handleEscape);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (layerType !== 'radar') return null;

  if (inline) {
    return (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          className="flex items-center justify-between w-full min-h-[44px] px-3 py-2 text-xs font-medium bg-slate-100 dark:bg-neutral-800 dark:text-neutral-200 border border-slate-200 dark:border-neutral-700 rounded-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]"
        >
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#2A62F4] dark:text-blue-400" aria-hidden="true" />
            <span>
              Skema Warna: <span className="font-semibold text-neutral-900 dark:text-neutral-100">{activeScheme.name}</span>
            </span>
          </div>
          <span className="text-xs font-medium text-slate-600 dark:text-neutral-300">{isOpen ? 'Tutup' : 'Ubah'}</span>
        </button>
        {isOpen && (
          <div className="grid grid-cols-2 gap-1.5 p-2 bg-slate-100/80 dark:bg-neutral-800/60 border border-slate-200 dark:border-neutral-800 rounded-xl">
            {COLOR_SCHEMES.map((scheme) => (
              <button
                key={scheme.id}
                type="button"
                onClick={() => { setColorSchemeId(scheme.id); setIsOpen(false); }}
                className={`flex items-center gap-2 min-h-[38px] px-2.5 py-1.5 text-xs transition-colors rounded-lg cursor-pointer ${
                  Number(colorSchemeId) === scheme.id
                    ? 'bg-blue-50 dark:bg-blue-500/15 text-[#1D4ED8] dark:text-blue-300 font-semibold'
                    : 'hover:bg-white dark:hover:bg-neutral-800 text-slate-700 dark:text-neutral-300'
                }`}
              >
                <div className="w-3.5 h-3.5 rounded-sm border border-slate-300 dark:border-neutral-600 shrink-0" style={{ background: scheme.gradient || scheme.color || '#888' }} />
                <span className="truncate">{scheme.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full" ref={panelRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={`Pilih skema warna radar: ${activeScheme.name}`}
        className={
          embedded
            ? 'w-full flex items-center justify-between gap-2 min-h-[38px] px-2.5 text-xs font-semibold bg-slate-100 dark:bg-neutral-800/80 text-slate-800 dark:text-neutral-200 border border-slate-200 dark:border-neutral-700/80 rounded-xl hover:bg-slate-200/70 dark:hover:bg-neutral-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]'
            : 'flex items-center gap-1.5 min-h-[38px] px-2.5 py-1.5 text-xs font-semibold bg-white/95 dark:bg-neutral-900/95 text-slate-800 dark:text-neutral-200 border border-slate-200 dark:border-neutral-800 rounded-xl shadow-sm hover:bg-slate-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]'
        }
      >
        <span className="flex items-center gap-2 min-w-0">
          <Palette className="w-3.5 h-3.5 text-[#2A62F4] dark:text-blue-400 shrink-0" aria-hidden="true" />
          <span className="truncate">{activeScheme.name}</span>
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-500 dark:text-neutral-400 shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="listbox"
            aria-label="Skema warna radar"
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute bottom-full left-0 mb-2 z-[1300] w-56 p-1.5 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl shadow-xl flex flex-col gap-0.5 max-h-[240px] overflow-y-auto custom-scrollbar"
          >
            {COLOR_SCHEMES.map((scheme) => {
              const selected = Number(colorSchemeId) === scheme.id;
              return (
                <button
                  key={scheme.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => { setColorSchemeId(scheme.id); setIsOpen(false); }}
                  className={`flex items-center gap-2 px-2.5 min-h-[36px] text-xs transition-colors rounded-lg cursor-pointer ${
                    selected
                      ? 'bg-blue-50 dark:bg-blue-500/15 text-[#1D4ED8] dark:text-blue-300 font-semibold'
                      : 'hover:bg-slate-50 dark:hover:bg-neutral-800 text-slate-700 dark:text-neutral-300'
                  }`}
                >
                  <div className="w-3.5 h-3.5 rounded-sm border border-slate-300 dark:border-neutral-600 shrink-0" style={{ background: scheme.gradient || scheme.color || '#888' }} />
                  <span className="truncate">{scheme.name}</span>
                  {selected && <Check className="w-3.5 h-3.5 ml-auto shrink-0" aria-hidden="true" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

ColorSchemePicker.propTypes = {
  inline: PropTypes.bool,
  embedded: PropTypes.bool,
};

ColorSchemePicker.defaultProps = {
  inline: false,
  embedded: false,
};

export default ColorSchemePicker;
