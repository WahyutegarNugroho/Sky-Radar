import { describe, it, expect } from 'vitest';
import { getRadarError, getWeatherError, getGeoError, getAuthError } from '../../lib/errors'; describe('getRadarError', () =>{ it('returns default message for no status', () =>{ const err = getRadarError(); expect(err.title).toBe('Gagal memuat data radar'); expect(err.action).toBe('Coba Lagi'); }); it('handles 429 status', () =>{ const err = getRadarError(429); expect(err.title).toBe('Terlalu banyak permintaan'); }); it('handles 5xx status', () =>{ const err = getRadarError(503); expect(err.title).toBe('Server radar mengalami gangguan'); }); it('handles other status codes', () =>{ const err = getRadarError(404); expect(err.title).toBe('Gagal memuat data radar'); expect(err.detail).toContain('404'); });
}); describe('getWeatherError', () =>{ it('returns default for no message', () =>{ const err = getWeatherError(); expect(err.title).toBe('Gagal memuat data cuaca'); }); it('detects network errors', () =>{ const err = getWeatherError('Failed to fetch'); expect(err.title).toBe('Gagal mengambil data cuaca'); }); it('returns custom message', () =>{ const err = getWeatherError('bad things'); expect(err.detail).toBe('bad things'); });
}); describe('getGeoError', () =>{ it('returns default for no message', () =>{ const err = getGeoError(); expect(err.title).toBe('Gagal mendapatkan lokasi'); }); it('detects denied', () =>{ const err = getGeoError('User denied geolocation'); expect(err.title).toBe('Akses lokasi ditolak'); }); it('detects unavailable', () =>{ const err = getGeoError('GPS tidak tersedia'); expect(err.title).toBe('Lokasi tidak tersedia'); });
});

describe('getAuthError', () => {
  it('returns default message for empty error', () => {
    expect(getAuthError()).toBe('Terjadi kesalahan saat memproses akun Anda.');
  });

  it('translates common Better-Auth errors into Indonesian', () => {
    expect(getAuthError('Invalid email or password')).toBe('Email atau kata sandi tidak sesuai.');
    expect(getAuthError('User already exists')).toBe('Email ini sudah terdaftar. Silakan masuk dengan akun Anda.');
    expect(getAuthError('Password is too short')).toBe('Kata sandi minimal 8 karakter.');
  });

  it('returns custom message when unrecognized', () => {
    expect(getAuthError('Sesi berakhir')).toBe('Sesi berakhir');
  });
});
