import { NextResponse } from 'next/server';
import { NASA_GIBS_HOST, NASA_GIBS_IMERG_LAYER, NASA_GIBS_IMERG_MATRIX } from '@/utils/constants';

const ALLOWED_PROVIDERS = new Set([
  'esri-dark',
  'esri-dark-labels',
  'osm',
  'esri-imagery',
  'esri-labels',
  'himawari',
  'imerg',
]);

const SAFE_GIBS_TIME_RE = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z|default)$/;

function parseBoundedInt(raw, min, max) {
  if (raw === null || !/^\d+$/.test(raw)) return null;
  const num = Number(raw);
  if (!Number.isInteger(num) || num < min || num > max) return null;
  return num;
}

function buildUpstreamTileUrl(searchParams) {
  const provider = searchParams.get('provider');
  if (!provider || !ALLOWED_PROVIDERS.has(provider)) return null;

  const maxZoom = provider === 'himawari' || provider === 'imerg' ? 6 : 22;
  const z = parseBoundedInt(searchParams.get('z'), 0, maxZoom);
  if (z === null) return null;

  const maxCoord = Math.pow(2, z) - 1;
  const x = parseBoundedInt(searchParams.get('x'), 0, maxCoord);
  const y = parseBoundedInt(searchParams.get('y'), 0, maxCoord);
  if (x === null || y === null) return null;

  switch (provider) {
    case 'esri-dark':
      return `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/${z}/${y}/${x}`;
    case 'esri-dark-labels':
      return `https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/${z}/${y}/${x}`;
    case 'osm':
      return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
    case 'esri-imagery':
      return `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
    case 'esri-labels':
      return `https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/${z}/${y}/${x}`;
    case 'himawari':
      return `${NASA_GIBS_HOST}/wmts/epsg3857/best/Himawari_AHI_Band13_Clean_Infrared/default/default/GoogleMapsCompatible_Level6/${z}/${y}/${x}.png`;
    case 'imerg': {
      const time = searchParams.get('time') || 'default';
      if (!SAFE_GIBS_TIME_RE.test(time)) {
        return null;
      }
      return `${NASA_GIBS_HOST}/wmts/epsg3857/best/${NASA_GIBS_IMERG_LAYER}/default/${time}/${NASA_GIBS_IMERG_MATRIX}/${z}/${y}/${x}.png`;
    }
    default:
      return null;
  }
}

/**
 * Fallback tile proxy dengan allowlist provider ketat dan validasi koordinat integer
 * agar peta, citra satelit, dan lapisan curah hujan NASA GIBS tetap tampil saat browser terblokir.
 */
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const upstreamUrl = buildUpstreamTileUrl(searchParams);

  if (!upstreamUrl) {
    return NextResponse.json({ error: 'Parameter tile tidak valid' }, { status: 400 });
  }

  try {
    const response = await fetch(upstreamUrl, {
      headers: {
        Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8',
        'User-Agent': 'SkyRadar/1.2 (+https://localhost:3000)',
      },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Upstream tile error: ${response.status}` },
        { status: response.status },
      );
    }

    const contentType = response.headers.get('content-type') || 'image/png';
    const buffer = await response.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=300',
      },
    });
  } catch {
    return NextResponse.json({ error: 'Gagal mengambil tile peta' }, { status: 502 });
  }
}
