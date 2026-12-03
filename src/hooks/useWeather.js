import { useState, useEffect, useRef, useCallback } from 'react';
import { getClientCache, setClientCache } from '@/lib/client-cache';

const DEBOUNCE_MS = 500;
const CACHE_TTL = 600000;

export function useWeather(latitude, longitude) {
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const [retryCount, setRetryCount] = useState(0);
  const abortRef = useRef(null);
  const timerRef = useRef(null);

  const hasCoords = latitude != null && longitude != null;
  const normLon = hasCoords ? ((longitude + 180) % 360 + 360) % 360 - 180 : null;
  const cacheKey = hasCoords ? `weather:${latitude.toFixed(2)},${normLon.toFixed(2)}` : null;
  const requestKey = hasCoords ? `${cacheKey}:${retryCount}` : null;
  const cachedWeather = hasCoords && retryCount === 0 ? getClientCache(cacheKey) : null;

  const retry = useCallback(() => {
    setRetryCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!hasCoords || cachedWeather) return;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    abortRef.current?.abort();

    const controller = new AbortController();
    abortRef.current = controller;

    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/weather?lat=${latitude}&lon=${normLon}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
        const data = await res.json();
        setClientCache(cacheKey, data, CACHE_TTL);
        setResult({ key: requestKey, data, error: null });
      } catch (err) {
        if (err.name !== 'AbortError') {
          setResult({ key: requestKey, data: null, error: err.message });
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timerRef.current);
      controller.abort();
    };
  }, [hasCoords, cachedWeather, latitude, normLon, cacheKey, requestKey]);

  if (!hasCoords) {
    return { weather: null, loading: false, error: null, retry };
  }

  if (cachedWeather) {
    return { weather: cachedWeather, loading: false, error: null, retry };
  }

  const isSettled = result.key === requestKey;
  return {
    weather: isSettled ? result.data : null,
    loading: !isSettled,
    error: isSettled ? result.error : null,
    retry,
  };
}
