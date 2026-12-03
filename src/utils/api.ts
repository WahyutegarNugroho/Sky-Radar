const RADAR_PROXY_API = '/api/radar';

interface RadarFrame {
  time: number;
  path: string;
}

interface RadarDataResponse {
  host: string;
  radar: RadarFrame[];
  satellite: RadarFrame[];
  generated: number;
}

export const fetchRadarData = async (): Promise<RadarDataResponse> => {
  const response = await fetch(RADAR_PROXY_API);
  if (!response.ok) {
    throw new Error(`RainViewer API request failed with status: ${response.status}`);
  }
  const data = await response.json();
  const host: string = data.host || 'https://tilecache.rainviewer.com';
  const past: RadarFrame[] = data.radar?.past || [];
  const nowcast: RadarFrame[] = data.radar?.nowcast || [];
  const combinedRadar = [...past, ...nowcast];
  combinedRadar.sort((a, b) => a.time - b.time);
  const satelliteList: RadarFrame[] = data.satellite?.infrared || [];
  const combinedSatellite = [...satelliteList];
  combinedSatellite.sort((a, b) => a.time - b.time);
  return {
    host,
    radar: combinedRadar,
    satellite: combinedSatellite,
    generated: data.generated,
  };
};
