import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchRadarData } from '../../utils/api';

const mockResponse = {
  provider: 'nasa-gibs-imerg',
  host: 'https://gibs.earthdata.nasa.gov',
  radar: [{ time: 1796261400, isoTime: '2026-12-03T01:30:00Z', path: '/wmts/epsg3857/best/IMERG_Precipitation_Rate_30min/default/2026-12-03T01:30:00Z/GoogleMapsCompatible_Level6' }],
  satellite: [],
  generated: 1796262000,
};

describe('fetchRadarData', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns parsed NASA GIBS IMERG frames on success', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockResponse),
    });

    const data = await fetchRadarData();
    expect(data.provider).toBe('nasa-gibs-imerg');
    expect(data.host).toBe('https://gibs.earthdata.nasa.gov');
    expect(data.radar).toHaveLength(1);
    expect(data.radar[0].isoTime).toBe('2026-12-03T01:30:00Z');
  });

  it('throws on non-ok response with HTTP status', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(fetchRadarData()).rejects.toThrow('NASA GIBS precipitation request failed with status: 503');
  });

  it('handles network error', async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));
    await expect(fetchRadarData()).rejects.toThrow('Network error');
  });
});
