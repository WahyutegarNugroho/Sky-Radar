import {
  NASA_GIBS_IMERG_LAYER,
  NASA_GIBS_IMERG_MATRIX,
} from '@/utils/constants';

const STEP_MS = 30 * 60 * 1000; // PT30M
export const MAX_TIMELINE_FRAMES = 12; // 6 jam terakhir (12 frame x 30 menit)

/**
 * Mengonversi epoch ms ke string UTC ISO-8601 tanpa milidetik (format GIBS).
 */
export function toUtcIsoSeconds(ms) {
  return new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z');
}

/**
 * Mengurai daftar rentang waktu ISO8601 dari endpoint WMTS Domains NASA GIBS
 * menjadi array frame terurut untuk TimelinePlayer.
 */
export function parseGibsDomainsXml(xmlText, maxFrames = MAX_TIMELINE_FRAMES) {
  if (!xmlText || typeof xmlText !== 'string') return [];

  const timestamps = new Set();
  const domainMatches = xmlText.matchAll(/<Domain>([^<]+)<\/Domain>/g);

  for (const match of domainMatches) {
    const raw = match[1]?.trim();
    if (!raw) continue;

    const parts = raw.split('/');
    if (parts.length === 1) {
      const ms = Date.parse(parts[0]);
      if (Number.isFinite(ms)) timestamps.add(ms);
      continue;
    }

    const startMs = Date.parse(parts[0]);
    const endMs = Date.parse(parts[1]);
    if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) continue;

    for (let t = startMs; t <= endMs; t += STEP_MS) {
      timestamps.add(t);
    }
  }

  const sorted = [...timestamps].sort((a, b) => a - b);
  const recent = sorted.slice(-maxFrames);

  return recent.map((ms) => {
    const isoTime = toUtcIsoSeconds(ms);
    return {
      time: Math.floor(ms / 1000),
      isoTime,
      path: `/wmts/epsg3857/best/${NASA_GIBS_IMERG_LAYER}/default/${isoTime}/${NASA_GIBS_IMERG_MATRIX}`,
    };
  });
}
