import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET as getRadar } from '@/app/api/radar/route';
import { parseGibsDomainsXml } from '@/lib/radar-gibs';
import { GET as getTile } from '@/app/api/tile/route';

const mockGetServerCache = vi.fn();
const mockSetServerCache = vi.fn();

vi.mock('@/lib/api-cache', () => ({
  getServerCache: (...args) => mockGetServerCache(...args),
  setServerCache: (...args) => mockSetServerCache(...args),
}));

describe('/api/radar & /api/tile proxies (NASA GIBS IMERG)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
    mockGetServerCache.mockReturnValue(null);
  });

  it('parses NASA GIBS Domains XML intervals into sorted 30-min frames', () => {
    const xml = `
      <Domains>
        <DimensionDomain>
          <Domain>2026-12-03T00:00:00Z/2026-12-03T01:30:00Z/PT30M</Domain>
        </DimensionDomain>
      </Domains>
    `;
    const frames = parseGibsDomainsXml(xml);
    expect(frames).toHaveLength(4);
    expect(frames[0].isoTime).toBe('2026-12-03T00:00:00Z');
    expect(frames[3].isoTime).toBe('2026-12-03T01:30:00Z');
    expect(frames[3].path).toBe('/wmts/epsg3857/best/IMERG_Precipitation_Rate_30min/default/2026-12-03T01:30:00Z/GoogleMapsCompatible_Level6');
  });

  it('returns cached radar response when cache hits', async () => {
    const cachedPayload = {
      provider: 'nasa-gibs-imerg',
      host: 'https://gibs.earthdata.nasa.gov',
      radar: [{ time: 1, isoTime: '2026-12-03T01:30:00Z', path: '/wmts/test' }],
    };
    mockGetServerCache.mockReturnValue(cachedPayload);

    const res = await getRadar();
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual(cachedPayload);
  });

  it('fetches NASA GIBS IMERG domains XML, caches frames, and serves stale fallback on 503', async () => {
    const domainsXml = '<Domains><DimensionDomain><Domain>2026-12-03T01:00:00Z/2026-12-03T01:30:00Z/PT30M</Domain></DimensionDomain></Domains>';
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve(domainsXml),
    });

    const firstRes = await getRadar();
    const firstJson = await firstRes.json();
    expect(firstRes.status).toBe(200);
    expect(firstJson.provider).toBe('nasa-gibs-imerg');
    expect(firstJson.radar).toHaveLength(2);
    expect(mockSetServerCache).toHaveBeenCalledTimes(1);

    // Subsequent upstream 503 serves last valid stale payload
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 503,
    });
    const staleRes = await getRadar();
    expect(staleRes.status).toBe(200);
    expect(staleRes.headers.get('X-SkyRadar-Cache')).toBe('STALE');
    expect(await staleRes.json()).toEqual(firstJson);
  });

  it('validates /api/tile provider, zoom, and IMERG time parameter strictly', async () => {
    const badProvider = await getTile(new Request('http://localhost:3000/api/tile?provider=evil&z=5&x=1&y=1'));
    expect(badProvider.status).toBe(400);

    const badCoords = await getTile(new Request('http://localhost:3000/api/tile?provider=osm&z=2&x=99&y=1'));
    expect(badCoords.status).toBe(400);

    const badImergZoom = await getTile(new Request('http://localhost:3000/api/tile?provider=imerg&time=2026-12-03T01:30:00Z&z=10&x=10&y=10'));
    expect(badImergZoom.status).toBe(400);

    const badImergTime = await getTile(new Request('http://localhost:3000/api/tile?provider=imerg&time=../secret&z=5&x=10&y=10'));
    expect(badImergTime.status).toBe(400);
  });

  it('proxies allowlisted tile bytes including IMERG and Esri Dark cleanly', async () => {
    const tileBytes = new Uint8Array([137, 80, 78, 71]).buffer;
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'image/png' }),
      arrayBuffer: () => Promise.resolve(tileBytes),
    });

    const imergRes = await getTile(new Request('http://localhost:3000/api/tile?provider=imerg&time=2026-12-03T01:30:00Z&z=5&x=25&y=16'));
    expect(imergRes.status).toBe(200);
    expect(global.fetch).toHaveBeenCalledWith(
      'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/IMERG_Precipitation_Rate_30min/default/2026-12-03T01:30:00Z/GoogleMapsCompatible_Level6/5/16/25.png',
      expect.any(Object),
    );

    const darkRes = await getTile(new Request('http://localhost:3000/api/tile?provider=esri-dark&z=5&x=26&y=16'));
    expect(darkRes.status).toBe(200);
    expect(global.fetch).toHaveBeenCalledWith(
      'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/5/16/26',
      expect.any(Object),
    );
  });
});
