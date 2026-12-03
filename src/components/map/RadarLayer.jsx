import React from 'react';
import PropTypes from 'prop-types';
import { TileLayer } from 'react-leaflet';
import { SATELLITE_ZOOM_CONFIG, RADAR_ZOOM_CONFIG } from '@/utils/constants';

function RadarLayer({ host, radarList, currentIndex, opacity, layerType }) {
  if (layerType === 'satellite') {
    return (
      <TileLayer
        key="himawari-satellite-proxy"
        url="/api/tile?provider=himawari&z={z}&x={x}&y={y}"
        opacity={opacity}
        zIndex={100}
        minNativeZoom={SATELLITE_ZOOM_CONFIG.minNative}
        maxNativeZoom={SATELLITE_ZOOM_CONFIG.maxNative}
        minZoom={SATELLITE_ZOOM_CONFIG.min}
        maxZoom={SATELLITE_ZOOM_CONFIG.max}
        keepBuffer={SATELLITE_ZOOM_CONFIG.keepBuffer}
      />
    );
  }

  if (!host || !radarList || radarList.length === 0) {
    return null;
  }

  const activeItem = radarList[currentIndex];
  if (!activeItem) return null;

  const timeParam = activeItem.isoTime || 'default';
  const tileUrl = `/api/tile?provider=imerg&time=${encodeURIComponent(timeParam)}&z=${'{z}'}&x=${'{x}'}&y=${'{y}'}`;

  return (
    <TileLayer
      key={`imerg-${activeItem.time}`}
      url={tileUrl}
      className="imerg-radar-layer"
      opacity={opacity}
      zIndex={100}
      minNativeZoom={RADAR_ZOOM_CONFIG.minNative}
      maxNativeZoom={RADAR_ZOOM_CONFIG.maxNative}
      minZoom={RADAR_ZOOM_CONFIG.min}
      maxZoom={RADAR_ZOOM_CONFIG.max}
      keepBuffer={RADAR_ZOOM_CONFIG.keepBuffer}
    />
  );
}

RadarLayer.propTypes = {
  host: PropTypes.string,
  radarList: PropTypes.arrayOf(
    PropTypes.shape({
      time: PropTypes.number.isRequired,
      isoTime: PropTypes.string,
      path: PropTypes.string.isRequired,
    }),
  ),
  currentIndex: PropTypes.number.isRequired,
  opacity: PropTypes.number.isRequired,
  layerType: PropTypes.string.isRequired,
};

RadarLayer.defaultProps = {
  host: '',
  radarList: [],
};

export default RadarLayer;
