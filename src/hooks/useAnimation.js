import { useState, useEffect, useRef, useCallback } from 'react';

export function useAnimation(totalFrames, defaultSpeed = 500) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(defaultSpeed);
  const timerRef = useRef(null);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const safeIndex = totalFrames > 0 ? Math.min(currentIndex, totalFrames - 1) : 0;

  const nextFrame = useCallback(() => {
    if (totalFrames <= 0) return;
    setCurrentIndex((prev) => (prev + 1) % totalFrames);
  }, [totalFrames]);

  const prevFrame = useCallback(() => {
    if (totalFrames <= 0) return;
    setCurrentIndex((prev) => (prev - 1 + totalFrames) % totalFrames);
  }, [totalFrames]);

  const startInterval = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      nextFrame();
    }, playSpeed);
  }, [nextFrame, playSpeed]);

  const stopInterval = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (isPlaying && totalFrames > 0) {
      startInterval();
    } else {
      stopInterval();
    }
    return stopInterval;
  }, [isPlaying, startInterval, stopInterval, totalFrames]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        stopInterval();
      } else if (isPlayingRef.current && totalFrames > 0) {
        startInterval();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [startInterval, stopInterval, totalFrames]);

  return {
    currentIndex: safeIndex,
    isPlaying,
    playSpeed,
    setCurrentIndex,
    setIsPlaying,
    setPlaySpeed,
    nextFrame,
    prevFrame,
  };
}
