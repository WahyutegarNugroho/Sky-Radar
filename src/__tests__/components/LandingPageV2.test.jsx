import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import LandingPageV2 from '@/components/landing-v2/LandingPageV2';

const mockUseWeather = vi.fn();

vi.mock('@/hooks/useWeather', () => ({
  useWeather: (...args) => mockUseWeather(...args),
}));

describe('LandingPageV2', () => {
  const handlers = {
    onGuestAccess: vi.fn(),
    onLoginClick: vi.fn(),
    onRegisterClick: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    mockUseWeather.mockReturnValue({
      weather: {
        temperature_2m: 31,
        relative_humidity_2m: 72,
        wind_speed_10m: 14,
        wind_direction_10m: 45,
        us_aqi: 40,
      },
      loading: false,
      error: null,
      retry: vi.fn(),
    });
  });

  afterEach(() => {
    cleanup();
  });

  it('switches active hero widget card when clicked and supports omnidirectional drag', () => {
    render(<LandingPageV2 {...handlers} />);

    expect(screen.queryByRole('button', { name: 'Geser ke kartu sebelumnya' })).not.toBeInTheDocument();

    const mainCard = screen.getByRole('button', { name: /Tampilkan kartu Jakarta/i });
    const surabayaCard = screen.getByRole('button', { name: /Tampilkan kartu Surabaya/i });
    const denpasarCard = screen.getByRole('button', { name: /Tampilkan kartu Denpasar/i });

    expect(denpasarCard.style.visibility).not.toBe('hidden');
    expect(Number(denpasarCard.style.opacity)).toBeGreaterThan(0.8);
    expect(mainCard).toHaveAttribute('aria-pressed', 'true');
    expect(surabayaCard).toHaveAttribute('aria-pressed', 'false');

    fireEvent.click(surabayaCard);

    expect(surabayaCard).toHaveAttribute('aria-pressed', 'true');
    expect(mainCard).toHaveAttribute('aria-pressed', 'false');

    // Drag diagonally right/down to shift back toward earlier card
    fireEvent.pointerDown(surabayaCard, { button: 0, clientX: 200, clientY: 200 });
    fireEvent.pointerMove(window, { clientX: 400, clientY: 260 });
    fireEvent.pointerUp(window, { clientX: 400, clientY: 260 });

    const rangeCard = screen.getByRole('button', { name: /Tampilkan kartu Rentang Suhu/i });
    expect(rangeCard).toHaveAttribute('aria-pressed', 'true');

    // Short drag left (20px) still shifts cleanly without getting stuck
    fireEvent.pointerDown(rangeCard, { button: 0, pointerId: 1, clientX: 300, clientY: 200 });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 280, clientY: 210 });
    fireEvent.pointerUp(window, { pointerId: 1, clientX: 280, clientY: 210 });
    expect(surabayaCard).toHaveAttribute('aria-pressed', 'true');

    // pointercancel with fallback (0, 0) uses last valid move position and never gets stuck
    fireEvent.pointerDown(surabayaCard, { button: 0, pointerId: 2, clientX: 300, clientY: 200 });
    fireEvent.pointerMove(window, { pointerId: 2, clientX: 220, clientY: 230 });
    fireEvent.pointerCancel(window, { pointerId: 2, clientX: 0, clientY: 0 });
    const aqiCard = screen.getByRole('button', { name: /Tampilkan kartu Kualitas Udara/i });
    expect(aqiCard).toHaveAttribute('aria-pressed', 'true');

    // Window blur mid-drag also releases cleanly and shifts in drag direction
    fireEvent.pointerDown(aqiCard, { button: 0, pointerId: 3, clientX: 200, clientY: 200 });
    fireEvent.pointerMove(window, { pointerId: 3, clientX: 290, clientY: 195 });
    fireEvent(window, new Event('blur'));
    expect(surabayaCard).toHaveAttribute('aria-pressed', 'true');
  });

  it('updates 6-state weather showcase phone and metrics when weather scene is clicked', () => {
    render(<LandingPageV2 {...handlers} />);

    const hujanButton = screen.getByRole('button', { name: /^Hujan/i });
    fireEvent.click(hujanButton);

    expect(hujanButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Bogor')).toBeInTheDocument();
    expect(screen.getByText('Hujan Sedang')).toBeInTheDocument();
    expect(screen.getByText('Indeks UV')).toBeInTheDocument();
    expect(screen.getByText('Tekanan')).toBeInTheDocument();
    expect(screen.getByText('Fase Bulan')).toBeInTheDocument();

    const malamCerahButton = screen.getByRole('button', { name: /^Malam Cerah/i });
    fireEvent.click(malamCerahButton);

    expect(malamCerahButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Yogyakarta')).toBeInTheDocument();
  });

  it('renders loading and error states in LiveJakartaSection and handles CTA clicks', () => {
    const retry = vi.fn();
    mockUseWeather.mockReturnValueOnce({
      weather: null,
      loading: false,
      error: 'Weather API error: 502',
      retry,
    });

    render(<LandingPageV2 {...handlers} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Gagal memuat data cuaca Jakarta');
    fireEvent.click(screen.getByRole('button', { name: /Coba Lagi/i }));
    expect(retry).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Buka Peta Tanpa Login' }));
    expect(handlers.onGuestAccess).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getAllByRole('button', { name: 'Masuk' })[0]);
    expect(handlers.onLoginClick).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Daftar Akun' }));
    expect(handlers.onRegisterClick).toHaveBeenCalledTimes(1);

    const faqBtn = screen.getByRole('button', {
      name: /Apakah saya harus membuat akun untuk memantau peta\?/i,
    });
    expect(faqBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(faqBtn);
    expect(faqBtn).toHaveAttribute('aria-expanded', 'true');
  });
});
