// ponytail: all error strings hardcoded in Bahasa Indonesia — no i18n. Extract to public/locales/{lang}/errors.json + next-intl when multilingual support is needed.
export function getRadarError(status) { if (!status) { return { title: 'Gagal memuat data radar', detail: 'Silakan periksa koneksi internet Anda atau coba lagi.', action: 'Coba Lagi', }; } if (status === 429) { return { title: 'Terlalu banyak permintaan', detail: 'Silakan tunggu beberapa saat dan coba lagi.', action: 'Coba Lagi', }; } if (status>= 500) { return { title: 'Server radar mengalami gangguan', detail: `Server RainViewer merespon dengan kode ${status}.`, action: 'Coba Lagi', }; } return { title: 'Gagal memuat data radar', detail: `HTTP ${status} — ${statusTextMap[status] || 'Kesalahan tidak dikenal'}`, action: 'Coba Lagi', };
} const statusTextMap = { 400: 'Permintaan tidak valid', 401: 'Tidak terotorisasi', 403: 'Akses ditolak', 404: 'Data tidak ditemukan', 408: 'Waktu permintaan habis', 500: 'Kesalahan server internal', 502: 'Gateway tidak valid', 503: 'Layanan tidak tersedia', 504: 'Gateway timeout',
}; export function getWeatherError(message) { if (!message) { return { title: 'Gagal memuat data cuaca', detail: '' }; } if (message.includes('fetch') || message.includes('NetworkError') || message.includes('Failed to fetch')) { return { title: 'Gagal mengambil data cuaca', detail: 'Periksa koneksi internet Anda.' }; } return { title: 'Gagal memuat data cuaca', detail: message };
} export function getGeoError(message) { if (!message) return { title: 'Gagal mendapatkan lokasi', detail: '' }; if (message.includes('denied') || message.includes('Denied') || message.includes('ditolak')) { return { title: 'Akses lokasi ditolak', detail: 'Aktifkan izin lokasi di pengaturan browser Anda.' }; } if (message.includes('unavailable') || message.includes('tidak tersedia')) { return { title: 'Lokasi tidak tersedia', detail: 'GPS tidak dapat menemukan lokasi Anda saat ini.' }; } return { title: 'Kesalahan lokasi', detail: message };
}

/**
 * Memetakan pesan error autentikasi Better-Auth ke Bahasa Indonesia.
 */
export function getAuthError(message) {
  if (!message) return 'Terjadi kesalahan saat memproses akun Anda.';
  const lower = message.toLowerCase();
  if (lower.includes('invalid email or password') || lower.includes('invalid credentials')) {
    return 'Email atau kata sandi tidak sesuai.';
  }
  if (lower.includes('user already exists') || lower.includes('already exists') || lower.includes('already registered')) {
    return 'Email ini sudah terdaftar. Silakan masuk dengan akun Anda.';
  }
  if (lower.includes('password is too short') || lower.includes('password must be at least')) {
    return 'Kata sandi minimal 8 karakter.';
  }
  if (lower.includes('invalid email')) {
    return 'Format alamat email tidak valid.';
  }
  if (lower.includes('too many requests') || lower.includes('rate limit')) {
    return 'Terlalu banyak percobaan. Silakan tunggu sebentar dan coba lagi.';
  }
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('network')) {
    return 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
  }
  return message;
}
