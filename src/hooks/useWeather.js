import { useState, useEffect, useRef, useCallback } from 'react';
import { getClientCache, setClientCache } from '@/lib/client-cache';

const DEBOUNCE_MS = 500;
const CACHE_TTL = 600000;

export function useWeather(latitude, longitude) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const abortRef = useRef(null);
  const timerRef = useRef(null);

  const retry = useCallback(() => {
    setRetryCount((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (latitude == null || longitude == null) return;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    abortRef.current?.abort();

    const normLon = ((longitude + 180) % 360 + 360) % 360 - 180;
    const cacheKey = `weather:${latitude.toFixed(2)},${normLon.toFixed(2)}`;
    if (retryCount === 0) {
      const cached = getClientCache(cacheKey);
      if (cached) {
        setWeather(cached);
        setLoading(false);
        setError(null);
        return;
      }
    }

    setLoading(true);
    setError(null);

    const controller = new AbortController();
    abortRef.current = controller;

    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/weather?lat=${latitude}&lon=${normLon}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
        const data = await res.json();
        setWeather(data);
        setLoading(false);
        setClientCache(cacheKey, data, CACHE_TTL);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
          setLoading(false);
        }
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timerRef.current);
      controller.abort();
    };
  }, [latitude, longitude, retryCount]);

  return { weather, loading, error, retry };
}
