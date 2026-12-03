import { NASA_GIBS_HOST } from './constants';

const RADAR_PROXY_API = '/api/radar';

export interface RadarFrame {
  time: number;
  isoTime?: string;
  path: string;
}

export interface RadarDataResponse {
  provider?: string;
  host: string;
  radar: RadarFrame[];
  satellite: RadarFrame[];
  generated: number;
}

export const fetchRadarData = async (): Promise<RadarDataResponse> => {
  const response = await fetch(RADAR_PROXY_API);
  if (!response.ok) {
    throw new Error(`NASA GIBS precipitation request failed with status: ${response.status}`);
  }

  const data = await response.json();
  const host: string = data.host || NASA_GIBS_HOST;

  const rawRadar: RadarFrame[] = Array.isArray(data.radar)
    ? data.radar
    : [...(data.radar?.past || []), ...(data.radar?.nowcast || [])];

  const combinedRadar = [...rawRadar].sort((a, b) => a.time - b.time);
  const rawSatellite: RadarFrame[] = Array.isArray(data.satellite)
    ? data.satellite
    : data.satellite?.infrared || [];
  const combinedSatellite = [...rawSatellite].sort((a, b) => a.time - b.time);

  return {
    provider: data.provider || 'nasa-gibs-imerg',
    host,
    radar: combinedRadar,
    satellite: combinedSatellite,
    generated: data.generated,
  };
};
