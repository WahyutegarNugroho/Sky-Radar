import React from 'react';
import PropTypes from 'prop-types';
import {
  CloudRain,
  Compass,
  Home,
  RefreshCw,
  WifiOff,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';

/**
 * Mengelompokkan runtime error ke pesan Bahasa Indonesia yang jelas bagi pengguna.
 */
export function classifyAppError(error) {
  const message = typeof error === 'string' ? error : error?.message || '';
  const name = typeof error === 'object' ? error?.name || '' : '';
  const lower = `${name} ${message}`.toLowerCase();

  if (lower.includes('chunkloaderror') || lower.includes('loading chunk') || lower.includes('dynamically imported module')) {
    return {
      variant: 'update',
      code: 'PEMBARUAN',
      title: 'Pembaruan Aplikasi Tersedia',
      description: 'Versi terbaru SkyRadar sudah siap. Muat ulang halaman ini untuk melanjutkan dengan aset terbaru.',
      primaryLabel: 'Muat Ulang Halaman',
    };
  }

  if (
    lower.includes('503') ||
    lower.includes('failed to fetch') ||
    lower.includes('network') ||
    lower.includes('timeout') ||
    lower.includes('offline')
  ) {
    return {
      variant: 'network',
      code: '503 · KONEKSI',
      title: 'Koneksi ke Layanan Terganggu',
      description: 'Permintaan ke server data cuaca sementara gagal atau melebihi batas waktu. Periksa koneksi Anda lalu coba lagi.',
      primaryLabel: 'Coba Lagi',
    };
  }

  return {
    variant: 'server',
    code: '500 · GANGGUAN',
    title: 'Halaman Tidak Dapat Dimuat',
    description: 'Terjadi kendala saat menampilkan halaman ini. Muat ulang tampilan atau kembali ke beranda untuk melanjutkan.',
    primaryLabel: 'Muat Ulang Halaman',
  };
}

function getBadgeStyle(variant) {
  switch (variant) {
    case '404':
      return {
        pill: 'bg-blue-50 border-blue-200 text-[#1D4ED8]',
        iconWrap: 'bg-blue-50 border-blue-200 text-[#2A62F4]',
        Icon: Compass,
      };
    case 'network':
      return {
        pill: 'bg-amber-50 border-amber-300 text-amber-900',
        iconWrap: 'bg-amber-50 border-amber-300 text-amber-700',
        Icon: WifiOff,
      };
    case 'update':
      return {
        pill: 'bg-emerald-50 border-emerald-200 text-emerald-900',
        iconWrap: 'bg-emerald-50 border-emerald-200 text-emerald-700',
        Icon: Sparkles,
      };
    default:
      return {
        pill: 'bg-red-50 border-red-200 text-red-900',
        iconWrap: 'bg-red-50 border-red-200 text-red-600',
        Icon: AlertTriangle,
      };
  }
}

/**
 * Tampilan halaman error terpadu SkyRadar (404, 500, 503/jaringan, global crash)
 * yang selaras dengan identitas visual langit dan memenuhi standar WCAG AA.
 */
function ErrorPageView({
  variant = 'server',
  code,
  title,
  description,
  primaryLabel,
  onRetry = null,
  primaryHref = null,
  secondaryLabel = 'Kembali ke Beranda',
  secondaryHref = '/',
  errorDetail = null,
  errorDigest = null,
}) {
  const style = getBadgeStyle(variant);
  const StatusIcon = style.Icon;
  const isRuntimeError = variant !== '404';

  return (
    <div className="relative min-h-dvh w-full bg-gradient-to-b from-[#0E5AE0] via-[#347DF0] to-[#E8F1FF] flex items-center justify-center px-4 py-8 sm:p-8 font-sans">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_55%)]"
      />

      <main
        role={isRuntimeError ? 'alert' : undefined}
        className="relative z-10 w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-lg p-6 sm:p-8 flex flex-col gap-5"
      >
        {/* Header Brand + Status Pill */}
        <div className="flex items-center justify-between gap-3">
          <a
            href="/"
            className="inline-flex items-center gap-2 min-h-[44px] px-1.5 -ml-1.5 rounded-xl text-[#0B1424] hover:bg-slate-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]"
          >
            <span className="w-8 h-8 rounded-lg bg-[#2A62F4] text-white inline-flex items-center justify-center shrink-0">
              <CloudRain className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-tight">SkyRadar</span>
          </a>

          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold tracking-wide ${style.pill}`}
          >
            <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{code}</span>
          </span>
        </div>

        {/* Radar Emblem + Copy */}
        <div className="flex flex-col gap-3">
          <div className="relative w-14 h-14 flex items-center justify-center" aria-hidden="true">
            <span className="absolute inset-0 rounded-2xl border border-slate-200 bg-slate-50" />
            <span className={`relative w-11 h-11 rounded-xl border inline-flex items-center justify-center ${style.iconWrap}`}>
              <StatusIcon className="w-5 h-5" />
            </span>
          </div>

          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-[#0B1424] leading-tight m-0">
            {title}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed m-0">
            {description}
          </p>
        </div>

        {/* Technical detail disclosure */}
        {(errorDetail || errorDigest) && (
          <details className="group rounded-xl border border-slate-200 bg-slate-50">
            <summary className="cursor-pointer select-none px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:text-[#0B1424] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]">
              Detail teknis
            </summary>
            <div className="px-3.5 pb-3 pt-1 flex flex-col gap-1.5 border-t border-slate-200/80">
              {errorDetail && (
                <pre className="text-xs font-mono text-slate-800 whitespace-pre-wrap break-words m-0">
                  {errorDetail}
                </pre>
              )}
              {errorDigest && (
                <span className="text-xs font-mono text-slate-600">
                  Kode referensi: {errorDigest}
                </span>
              )}
            </div>
          </details>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="flex-1 min-h-[44px] px-4 bg-[#2A62F4] hover:bg-[#1E50D8] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] focus-visible:ring-offset-2"
            >
              <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{primaryLabel}</span>
            </button>
          ) : (
            <a
              href={primaryHref || '/'}
              className="flex-1 min-h-[44px] px-4 bg-[#2A62F4] hover:bg-[#1E50D8] text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] focus-visible:ring-offset-2"
            >
              <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{primaryLabel}</span>
            </a>
          )}

          {secondaryLabel && secondaryHref && (
            <a
              href={secondaryHref}
              className="flex-1 min-h-[44px] px-4 border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[#0B1424] text-sm font-semibold rounded-xl transition-colors inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] focus-visible:ring-offset-2"
            >
              <span>{secondaryLabel}</span>
            </a>
          )}
        </div>
      </main>
    </div>
  );
}

ErrorPageView.propTypes = {
  variant: PropTypes.oneOf(['404', 'network', 'update', 'server']),
  code: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  description: PropTypes.string.isRequired,
  primaryLabel: PropTypes.string.isRequired,
  onRetry: PropTypes.func,
  primaryHref: PropTypes.string,
  secondaryLabel: PropTypes.string,
  secondaryHref: PropTypes.string,
  errorDetail: PropTypes.string,
  errorDigest: PropTypes.string,
};

export default ErrorPageView;
