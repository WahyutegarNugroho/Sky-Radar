import { useState, useCallback, useRef, useEffect } from 'react';
import { GEOLOCATION_OPTIONS } from '../utils/constants';

/**
 * Custom hook to get user current geolocation.
 *
 * @param {(coords: [number, number]) => void} [onLocate]
 * @returns {{ location: [number, number] | null, error: string | null, loading: boolean, getMyLocation: Function }}
 */
export function useGeolocation(onLocate) {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const onLocateRef = useRef(onLocate);

  useEffect(() => {
    onLocateRef.current = onLocate;
  }, [onLocate]);

  const getMyLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation tidak didukung oleh browser Anda.');
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = [position.coords.latitude, position.coords.longitude];
        setLocation(coords);
        setLoading(false);
        onLocateRef.current?.(coords);
      },
      (err) => {
        let msg = 'Gagal mendapatkan lokasi.';
        if (err.code === 1) msg = 'Izin lokasi ditolak oleh pengguna.';
        else if (err.code === 2) msg = 'Posisi lokasi tidak tersedia.';
        else if (err.code === 3) msg = 'Batas waktu permintaan lokasi habis.';
        setError(msg);
        setLoading(false);
      },
      GEOLOCATION_OPTIONS,
    );
  }, []);

  return { location, error, loading, getMyLocation };
}
