import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import WeatherCard from '@/components/weather/WeatherCard';
import MapStyleSelector from '@/components/controls/MapStyleSelector';
import LayerToggle from '@/components/controls/LayerToggle';
import TimelinePlayer from '@/components/controls/TimelinePlayer';
import GeoLocationButton from '@/components/controls/GeoLocationButton';
import SearchBar from '@/components/controls/SearchBar';

const mockSetMapStyle = vi.fn();
const mockSetLayerType = vi.fn();

vi.mock('@/components/ui/button', () => ({
  Button: ({ children, asChild: _asChild, variant: _variant, size: _size, ...props }) => (
    <button {...props}>{children}</button>
  ),
}));

vi.mock('@/components/ui/slider', () => ({
  Slider: ({ value, onValueChange, ...props }) => (
    <input
      type="range"
      value={value?.[0] ?? 0}
      onChange={(e) => onValueChange?.([Number(e.target.value)])}
      {...props}
    />
  ),
}));

vi.mock('@/contexts/MapContext', () => ({
  useMap: () => ({
    mapStyle: 'dark',
    setMapStyle: mockSetMapStyle,
    layerType: 'radar',
    setLayerType: mockSetLayerType,
    opacity: 0.7,
    setOpacity: vi.fn(),
    colorSchemeId: 1,
    setColorSchemeId: vi.fn(),
  }),
}));

describe('Radar map page UI & accessibility controls', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('renders WeatherCard with Perkecil button, km/jam, keyboard-accessible minimize button, and 24 Jam / 7 Hari tabs', () => {
    const sampleWeather = {
      weather_code: 61,
      temperature_2m: 28,
      relative_humidity_2m: 80,
      precipitation: 1.5,
      wind_speed_10m: 12,
      wind_direction_10m: 90,
      shortwave_radiation: 320,
      us_aqi: 65,
      utcOffsetSeconds: 25200,
      timezoneAbbr: 'WIB',
      hourly: [
        { time: '2026-12-03T13:00', temperature_2m: 28, precipitation: 0.5, weather_code: 61, wind_speed_10m: 12 },
        { time: '2026-12-03T14:00', temperature_2m: 29, precipitation: 0.2, weather_code: 3, wind_speed_10m: 10 },
      ],
      daily: [
        { time: '2026-12-03', weather_code: 61, temp_max: 31, temp_min: 24, precip_sum: 4.2 },
        { time: '2026-12-04', weather_code: 2, temp_max: 32, temp_min: 25, precip_sum: 0.8 },
      ],
    };

    render(
      <WeatherCard
        weather={sampleWeather}
        loading={false}
        error={null}
        latitude={-6.2}
        longitude={106.8}
        locationName="Bekasi"
      />
    );

    expect(screen.getByText('12 km/jam')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '24 Jam' })).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByRole('tab', { name: '7 Hari' }));
    expect(screen.getByRole('tab', { name: '7 Hari' })).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Perkecil kartu cuaca' }));
    const expandButton = screen.getByRole('button', { name: /Buka detail cuaca/i });
    expect(expandButton).toBeInTheDocument();
  });

  it('renders Indonesian labels and aria-pressed on MapStyleSelector & LayerToggle', () => {
    render(
      <div>
        <MapStyleSelector embedded />
        <LayerToggle embedded />
      </div>
    );

    const darkBtn = screen.getByRole('button', { name: 'Gelap' });
    const lightBtn = screen.getByRole('button', { name: 'Terang' });
    const radarBtn = screen.getByRole('button', { name: 'Radar' });

    expect(darkBtn).toHaveAttribute('aria-pressed', 'true');
    expect(lightBtn).toHaveAttribute('aria-pressed', 'false');
    expect(radarBtn).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(lightBtn);
    expect(mockSetMapStyle).toHaveBeenCalledWith('light');
  });

  it('renders accessible TimelinePlayer, GeoLocationButton, and SearchBar labels', () => {
    render(
      <div>
        <TimelinePlayer
          radarList={[
            { time: 1733200000, path: '/v2/radar/1' },
            { time: 1733200600, path: '/v2/radar/2' },
          ]}
          currentIndex={0}
          isPlaying={false}
          onPlayToggle={vi.fn()}
          onIndexChange={vi.fn()}
          onNext={vi.fn()}
          onPrev={vi.fn()}
        />
        <GeoLocationButton onClick={vi.fn()} loading={false} />
        <SearchBar onLocationSelect={vi.fn()} currentUser={null} />
      </div>
    );

    expect(screen.getByText('Bingkai 1 / 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bingkai sebelumnya' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Putar animasi radar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bingkai berikutnya' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Gunakan lokasi saya' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Cari lokasi' })).toBeInTheDocument();
  });
});
