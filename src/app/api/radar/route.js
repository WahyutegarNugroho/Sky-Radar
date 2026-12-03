import { NextResponse } from 'next/server';
import { getServerCache, setServerCache } from '@/lib/api-cache';
import { parseGibsDomainsXml, toUtcIsoSeconds } from '@/lib/radar-gibs';
import {
  NASA_GIBS_HOST,
  NASA_GIBS_IMERG_LAYER,
  NASA_GIBS_IMERG_MATRIX,
} from '@/utils/constants';

const RADAR_CACHE_KEY = 'nasa-gibs:imerg-30m';
const RADAR_CACHE_TTL_SEC = 300; // 5 menit
const STALE_FALLBACK_MAX_AGE_MS = 2 * 60 * 60 * 1000; // 2 jam

let lastValidRadar = null;

/**
 * Fallback timestamp statis ('default') bila metadata Domains XML kosong
 * tetapi server NASA GIBS masih menyediakan layer default terbaru.
 */
function buildDefaultFrameFallback() {
  const nowSec = Math.floor(Date.now() / 1000);
  return [
    {
      time: nowSec,
      isoTime: 'default',
      path: `/wmts/epsg3857/best/${NASA_GIBS_IMERG_LAYER}/default/default/${NASA_GIBS_IMERG_MATRIX}`,
    },
  ];
}

/**
 * Proxy server-side untuk NASA GIBS GPM IMERG 30-menit dengan cache 5 menit
 * dan cadangan stale fallback bila upstream sedang mengalami gangguan.
 */
export async function GET() {
  const cached = getServerCache(RADAR_CACHE_KEY);
  if (cached) {
    return NextResponse.json(cached);
  }

  const nowMs = Date.now();
  const startIso = toUtcIsoSeconds(nowMs - 24 * 60 * 60 * 1000);
  const endIso = toUtcIsoSeconds(nowMs + 24 * 60 * 60 * 1000);
  const domainsUrl = `${NASA_GIBS_HOST}/wmts/epsg3857/best/1.0.0/${NASA_GIBS_IMERG_LAYER}/default/${NASA_GIBS_IMERG_MATRIX}/all/${startIso}--${endIso}.xml`;

  try {
    const response = await fetch(domainsUrl, {
      headers: { Accept: 'application/xml, text/xml' },
      cache: 'no-store',
    });

    if (!response.ok) {
      if (lastValidRadar && Date.now() - lastValidRadar.savedAt < STALE_FALLBACK_MAX_AGE_MS) {
        return NextResponse.json(lastValidRadar.data, {
          headers: { 'X-SkyRadar-Cache': 'STALE' },
        });
      }
      return NextResponse.json(
        { error: `NASA GIBS IMERG request failed with status: ${response.status}` },
        { status: response.status },
      );
    }

    const xml = await response.text();
    const parsedFrames = parseGibsDomainsXml(xml);
    const frames = parsedFrames.length > 0 ? parsedFrames : buildDefaultFrameFallback();

    const payload = {
      provider: 'nasa-gibs-imerg',
      host: NASA_GIBS_HOST,
      radar: frames,
      satellite: [],
      generated: Math.floor(nowMs / 1000),
    };

    setServerCache(RADAR_CACHE_KEY, payload, RADAR_CACHE_TTL_SEC);
    lastValidRadar = { data: payload, savedAt: nowMs };

    return NextResponse.json(payload);
  } catch (error) {
    if (lastValidRadar && Date.now() - lastValidRadar.savedAt < STALE_FALLBACK_MAX_AGE_MS) {
      return NextResponse.json(lastValidRadar.data, {
        headers: { 'X-SkyRadar-Cache': 'STALE' },
      });
    }
    return NextResponse.json(
      { error: error?.message || 'Gagal menghubungi server curah hujan NASA GIBS' },
      { status: 502 },
    );
  }
}
