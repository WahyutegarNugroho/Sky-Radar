import React, { useState, useRef, useMemo, useEffect } from 'react';
import PropTypes from 'prop-types';
import { TileLayer } from 'react-leaflet';
import { MAP_OPTIONS, HIMAWARI_TILE_URL, SATELLITE_ZOOM_CONFIG, RADAR_ZOOM_CONFIG } from '@/utils/constants';

const OVERLAY_TILE_ERROR_THRESHOLD = 2;

function RadarLayer({ host, radarList, currentIndex, opacity, colorSchemeId, layerType }) {
  const [useSatelliteProxy, setUseSatelliteProxy] = useState(false);
  const [useRadarProxy, setUseRadarProxy] = useState(false);
  const satErrorCountRef = useRef(0);
  const radarErrorCountRef = useRef(0);

  useEffect(() => {
    satErrorCountRef.current = 0;
    radarErrorCountRef.current = 0;
  }, [layerType]);

  const satEventHandlers = useMemo(() => ({
    tileerror: () => {
      if (useSatelliteProxy) return;
      satErrorCountRef.current += 1;
      if (satErrorCountRef.current >= OVERLAY_TILE_ERROR_THRESHOLD) {
        setUseSatelliteProxy(true);
      }
    },
  }), [useSatelliteProxy]);

  const radarEventHandlers = useMemo(() => ({
    tileerror: () => {
      if (useRadarProxy) return;
      radarErrorCountRef.current += 1;
      if (radarErrorCountRef.current >= OVERLAY_TILE_ERROR_THRESHOLD) {
        setUseRadarProxy(true);
      }
    },
  }), [useRadarProxy]);

  if (layerType === 'satellite') {
    const satUrl = useSatelliteProxy
      ? '/api/tile?provider=himawari&z={z}&x={x}&y={y}'
      : HIMAWARI_TILE_URL;

    return (
      <TileLayer
        key={`himawari-satellite-${useSatelliteProxy ? 'proxy' : 'direct'}`}
        url={satUrl}
        opacity={opacity}
        zIndex={100}
        minNativeZoom={SATELLITE_ZOOM_CONFIG.minNative}
        maxNativeZoom={SATELLITE_ZOOM_CONFIG.maxNative}
        minZoom={SATELLITE_ZOOM_CONFIG.min}
        maxZoom={SATELLITE_ZOOM_CONFIG.max}
        keepBuffer={SATELLITE_ZOOM_CONFIG.keepBuffer}
        eventHandlers={satEventHandlers}
      />
    );
  }

  if (!host || !radarList || radarList.length === 0) {
    return null;
  }

  const activeItem = radarList[currentIndex];
  if (!activeItem) return null;

  const tileUrl = useRadarProxy
    ? `/api/tile?provider=rainviewer&path=${encodeURIComponent(activeItem.path)}&color=${Number(colorSchemeId)}&z={z}&x={x}&y={y}`
    : `${host}${activeItem.path}/${MAP_OPTIONS.tileSize}/{z}/{x}/{y}/${Number(colorSchemeId)}/${MAP_OPTIONS.smooth}_${MAP_OPTIONS.snow}.png`;

  return (
    <TileLayer
      key={`radar-${activeItem.time}-${useRadarProxy ? 'proxy' : 'direct'}`}
      url={tileUrl}
      opacity={opacity}
      zIndex={100}
      minNativeZoom={RADAR_ZOOM_CONFIG.minNative}
      maxNativeZoom={RADAR_ZOOM_CONFIG.maxNative}
      minZoom={RADAR_ZOOM_CONFIG.min}
      maxZoom={RADAR_ZOOM_CONFIG.max}
      keepBuffer={RADAR_ZOOM_CONFIG.keepBuffer}
      eventHandlers={radarEventHandlers}
    />
  );
}

RadarLayer.propTypes = {
  host: PropTypes.string,
  radarList: PropTypes.arrayOf(
    PropTypes.shape({
      time: PropTypes.number.isRequired,
      path: PropTypes.string.isRequired,
    }),
  ),
  currentIndex: PropTypes.number.isRequired,
  opacity: PropTypes.number.isRequired,
  colorSchemeId: PropTypes.number.isRequired,
  layerType: PropTypes.string.isRequired,
};

RadarLayer.defaultProps = {
  host: '',
  radarList: [],
};

export default RadarLayer;
