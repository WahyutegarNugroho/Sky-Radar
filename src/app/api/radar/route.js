import { NextResponse } from 'next/server';
import { getServerCache, setServerCache } from '@/lib/api-cache';
import { RAINVIEWER_API } from '@/utils/constants';

const RADAR_CACHE_KEY = 'rainviewer:weather-maps';
const RADAR_CACHE_TTL_SEC = 300; // 5 menit
const STALE_FALLBACK_MAX_AGE_MS = 60 * 60 * 1000; // 1 jam

let lastValidRadar = null;

/**
 * Proxy server-side untuk RainViewer API dengan cache 5 menit dan
 * fallback data terakhir apabila upstream mengembalikan 503/timeout.
 */
export async function GET() {
  const cached = getServerCache(RADAR_CACHE_KEY);
  if (cached) {
    return NextResponse.json(cached);
  }

  try {
    const response = await fetch(RAINVIEWER_API, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    });

    if (!response.ok) {
      if (lastValidRadar && Date.now() - lastValidRadar.savedAt < STALE_FALLBACK_MAX_AGE_MS) {
        return NextResponse.json(lastValidRadar.data, {
          headers: { 'X-SkyRadar-Cache': 'STALE' },
        });
      }
      return NextResponse.json(
        { error: `RainViewer API request failed with status: ${response.status}` },
        { status: response.status },
      );
    }

    const data = await response.json();
    setServerCache(RADAR_CACHE_KEY, data, RADAR_CACHE_TTL_SEC);
    lastValidRadar = { data, savedAt: Date.now() };

    return NextResponse.json(data);
  } catch (error) {
    if (lastValidRadar && Date.now() - lastValidRadar.savedAt < STALE_FALLBACK_MAX_AGE_MS) {
      return NextResponse.json(lastValidRadar.data, {
        headers: { 'X-SkyRadar-Cache': 'STALE' },
      });
    }
    return NextResponse.json(
      { error: error?.message || 'Gagal menghubungi server radar' },
      { status: 502 },
    );
  }
}
