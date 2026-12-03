import React from 'react';
import PropTypes from 'prop-types';
import { Play, Pause, SkipForward, SkipBack, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { formatDateTime, isFuture } from '@/utils/helpers';

function TimelinePlayer({ radarList, currentIndex, isPlaying, onPlayToggle, onIndexChange, onNext, onPrev }) {
  if (!radarList || radarList.length === 0) {
    return (
      <div className="flex items-center justify-center p-4 bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-neutral-500 text-sm rounded-2xl transition-colors duration-300">
        Memuat linimasa cuaca...
      </div>
    );
  }

  const activeFrame = radarList[currentIndex];
  const isForecast = isFuture(activeFrame?.time);

  return (
    <div className="flex flex-col gap-2 p-3 sm:p-4 bg-white/95 dark:bg-neutral-900/95 backdrop-blur border border-slate-200 dark:border-neutral-800 w-full max-w-4xl mx-auto rounded-2xl shadow-xl transition-colors duration-300">
      <div className="flex items-center justify-between flex-wrap gap-1.5">
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 rounded-lg">
            <Clock className="w-3.5 h-3.5 text-[#2A62F4] dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span className="text-xs sm:text-sm font-semibold font-mono tracking-wide text-neutral-900 dark:text-neutral-100">
              {formatDateTime(activeFrame?.time)}
            </span>
          </div>
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-lg border ${
              isForecast
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
                : 'bg-blue-50 text-[#1D4ED8] border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30'
            }`}
          >
            {isForecast ? 'Prakiraan' : 'Observasi GPM'}
          </span>
        </div>
        <span className="text-xs font-medium text-slate-600 dark:text-neutral-300 tabular-nums">
          Bingkai {currentIndex + 1} / {radarList.length}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[11px] sm:text-xs text-slate-600 dark:text-neutral-300 font-medium">Awal</span>
        <div className="flex-1 px-1">
          <Slider
            value={[currentIndex]}
            min={0}
            max={radarList.length - 1}
            step={1}
            aria-label="Linimasa curah hujan NASA GPM"
            onValueChange={(val) => onIndexChange(val[0])}
            className="cursor-pointer"
          />
        </div>
        <span className="text-[11px] sm:text-xs text-slate-600 dark:text-neutral-300 font-medium">Terkini</span>
      </div>

      <div className="flex items-center justify-center gap-3 mt-0.5">
        <Button
          type="button"
          onClick={onPrev}
          aria-label="Bingkai sebelumnya"
          variant="ghost"
          size="icon"
          className="h-11 w-11 rounded-full hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-700 dark:text-neutral-200 border border-slate-200 dark:border-neutral-700 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
        >
          <SkipBack className="h-4 w-4" aria-hidden="true" />
        </Button>
        <Button
          type="button"
          onClick={onPlayToggle}
          aria-label={isPlaying ? 'Jeda animasi radar' : 'Putar animasi radar'}
          aria-pressed={isPlaying}
          size="icon"
          className={`h-12 w-12 sm:h-13 sm:w-13 rounded-full flex items-center justify-center shadow-md transition-colors cursor-pointer ${
            isPlaying
              ? 'bg-slate-100 text-neutral-900 hover:bg-slate-200 border border-slate-300 dark:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-700 dark:border-neutral-700'
              : 'bg-[#2A62F4] text-white hover:bg-[#1E50D8]'
          }`}
        >
          {isPlaying ? (
            <Pause className="h-5 w-5 fill-neutral-900 dark:fill-neutral-100" aria-hidden="true" />
          ) : (
            <Play className="h-5 w-5 fill-white ml-0.5" aria-hidden="true" />
          )}
        </Button>
        <Button
          type="button"
          onClick={onNext}
          aria-label="Bingkai berikutnya"
          variant="ghost"
          size="icon"
          className="h-11 w-11 rounded-full hover:bg-slate-100 dark:hover:bg-neutral-800 text-slate-700 dark:text-neutral-200 border border-slate-200 dark:border-neutral-700 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
        >
          <SkipForward className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

TimelinePlayer.propTypes = {
  radarList: PropTypes.arrayOf(
    PropTypes.shape({
      time: PropTypes.number.isRequired,
      path: PropTypes.string.isRequired,
    })
  ).isRequired,
  currentIndex: PropTypes.number.isRequired,
  isPlaying: PropTypes.bool.isRequired,
  onPlayToggle: PropTypes.func.isRequired,
  onIndexChange: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
  onPrev: PropTypes.func.isRequired,
};

export default TimelinePlayer;
