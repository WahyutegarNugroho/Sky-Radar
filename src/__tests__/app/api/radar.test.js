import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GET as getRadar } from '@/app/api/radar/route';
import { GET as getTile } from '@/app/api/tile/route';

const mockGetServerCache = vi.fn();
const mockSetServerCache = vi.fn();

vi.mock('@/lib/api-cache', () => ({
  getServerCache: (...args) => mockGetServerCache(...args),
  setServerCache: (...args) => mockSetServerCache(...args),
}));

describe('/api/radar & /api/tile proxies', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
    mockGetServerCache.mockReturnValue(null);
  });

  it('returns cached radar response when cache hits', async () => {
    const cachedPayload = { host: 'https://tilecache.rainviewer.com', radar: { past: [] } };
    mockGetServerCache.mockReturnValue(cachedPayload);

    const res = await getRadar();
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json).toEqual(cachedPayload);
  });

  it('fetches upstream RainViewer data, caches it, and serves stale fallback on 503', async () => {
    const freshPayload = { host: 'https://tilecache.rainviewer.com', radar: { past: [{ time: 1, path: '/v2/radar/1' }] } };
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(freshPayload),
    });

    const firstRes = await getRadar();
    expect(firstRes.status).toBe(200);
    expect(mockSetServerCache).toHaveBeenCalledTimes(1);

    // Subsequent upstream 503 serves last valid stale payload
    global.fetch = vi.fn().mockResolvedValueOnce({
      ok: false,
      status: 503,
    });
    const staleRes = await getRadar();
    expect(staleRes.status).toBe(200);
    expect(staleRes.headers.get('X-SkyRadar-Cache')).toBe('STALE');
    expect(await staleRes.json()).toEqual(freshPayload);
  });

  it('validates /api/tile provider and coordinates strictly', async () => {
    const badProvider = await getTile(new Request('http://localhost:3000/api/tile?provider=evil&z=5&x=1&y=1'));
    expect(badProvider.status).toBe(400);

    const badCoords = await getTile(new Request('http://localhost:3000/api/tile?provider=osm&z=2&x=99&y=1'));
    expect(badCoords.status).toBe(400);

    const badRainPath = await getTile(new Request('http://localhost:3000/api/tile?provider=rainviewer&path=../etc/passwd&z=5&x=10&y=10'));
    expect(badRainPath.status).toBe(400);
  });

  it('proxies allowlisted tile bytes cleanly', async () => {
    const tileBytes = new Uint8Array([137, 80, 78, 71]).buffer;
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      headers: new Headers({ 'content-type': 'image/png' }),
      arrayBuffer: () => Promise.resolve(tileBytes),
    });

    const res = await getTile(new Request('http://localhost:3000/api/tile?provider=esri-imagery&z=10&x=815&y=529'));
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('image/png');
    expect(global.fetch).toHaveBeenCalledWith(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/10/529/815',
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
