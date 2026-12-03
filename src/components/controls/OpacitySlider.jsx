import React, { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Eye, EyeOff } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { useMap } from '@/contexts/MapContext';
import { motion, AnimatePresence } from 'framer-motion';

function OpacitySlider({ compact, embedded }) {
  const { opacity, setOpacity } = useMap();
  const percentage = Math.round(opacity * 100);
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setIsOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen]);

  if (compact) {
    return (
      <div className="relative" ref={ref}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={`Atur transparansi lapisan (${percentage}%)`}
          aria-expanded={isOpen}
          className="flex items-center justify-center w-11 h-11 text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-neutral-800 rounded-xl transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]"
          title={`Transparansi: ${percentage}%`}
        >
          {percentage === 0 ? (
            <EyeOff className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4 text-[#2A62F4] dark:text-blue-400" aria-hidden="true" />
          )}
        </button>
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.12 }}
              className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-[1300] p-3 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl shadow-xl min-w-[180px]"
            >
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-slate-700 dark:text-neutral-200">Transparansi</span>
                <span className="font-mono text-[#1D4ED8] dark:text-blue-400 font-semibold">{percentage}%</span>
              </div>
              <Slider
                value={[opacity]}
                min={0}
                max={1}
                step={0.05}
                aria-label="Tingkat transparansi lapisan"
                onValueChange={(val) => setOpacity(val[0])}
                className="cursor-pointer"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div
      className={
        embedded
          ? 'flex flex-col gap-2 w-full pt-1'
          : 'flex flex-col gap-2 p-3.5 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-xl shadow-sm min-w-[200px] transition-colors duration-300'
      }
    >
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-1.5">
          {percentage === 0 ? (
            <EyeOff className="w-3.5 h-3.5 text-slate-500 dark:text-neutral-400" aria-hidden="true" />
          ) : (
            <Eye className="w-3.5 h-3.5 text-[#2A62F4] dark:text-blue-400" aria-hidden="true" />
          )}
          <span className="font-semibold text-slate-700 dark:text-neutral-200">Transparansi Lapisan</span>
        </div>
        <span className="font-mono text-xs text-[#1D4ED8] dark:text-blue-400 font-semibold">{percentage}%</span>
      </div>
      <div className="py-1">
        <Slider
          value={[opacity]}
          min={0}
          max={1}
          step={0.05}
          aria-label="Tingkat transparansi lapisan"
          onValueChange={(val) => setOpacity(val[0])}
          className="cursor-pointer"
        />
      </div>
    </div>
  );
}

OpacitySlider.propTypes = {
  compact: PropTypes.bool,
  embedded: PropTypes.bool,
};

OpacitySlider.defaultProps = {
  compact: false,
  embedded: false,
};

export default OpacitySlider;
