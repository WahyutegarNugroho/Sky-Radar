import React from 'react';
import PropTypes from 'prop-types';
import { ArrowLeft, CloudRain, Compass, Info, ShieldAlert } from 'lucide-react';
import { getAuthError } from '@/lib/errors';

/**
 * Shell layout bersama untuk halaman Login & Register agar selaras dengan
 * identitas visual langit SkyRadar dan standar aksesibilitas WCAG AA.
 */
function AuthPageShell({
  title,
  subtitle,
  error,
  statusMessage,
  onBack,
  onGuestAccess,
  switchPrompt,
  switchActionLabel,
  onSwitchMode,
  children,
}) {
  return (
    <div className="relative min-h-dvh w-full bg-gradient-to-b from-[#0E5AE0] via-[#347DF0] to-[#E8F1FF] flex items-center justify-center px-4 py-6 sm:p-8 font-sans">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.22),transparent_55%)]"
      />

      <main className="relative z-10 w-full max-w-md bg-white border border-slate-200/90 rounded-2xl shadow-lg p-5 sm:p-7 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-2 -ml-2 rounded-lg text-sm font-medium text-slate-600 hover:text-[#0B1424] hover:bg-slate-100 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>

          <div className="flex items-center gap-2 shrink-0" aria-label="SkyRadar">
            <span className="w-7 h-7 rounded-lg bg-[#2A62F4] text-white inline-flex items-center justify-center">
              <CloudRain className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-bold tracking-tight text-[#0B1424]">SkyRadar</span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1424] leading-tight m-0">
            {title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed m-0">
            {subtitle}
          </p>
        </div>

        {statusMessage && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-start gap-2.5 p-3 bg-blue-50 border border-blue-200 text-blue-900 text-sm rounded-xl"
          >
            <Info className="w-4 h-4 text-[#2A62F4] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            aria-live="polite"
            className="flex items-start gap-2.5 p-3 bg-red-50 border border-red-300 text-red-900 text-sm rounded-xl"
          >
            <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{getAuthError(error)}</span>
          </div>
        )}

        {children}

        <div className="flex flex-col gap-3 pt-4 border-t border-slate-200">
          <p className="text-sm text-slate-600 text-center m-0 flex items-center justify-center flex-wrap gap-1">
            <span>{switchPrompt}</span>
            <button
              type="button"
              onClick={onSwitchMode}
              className="min-h-[44px] px-1.5 inline-flex items-center text-sm font-semibold text-[#1D4ED8] hover:text-[#1E40AF] underline-offset-4 hover:underline rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]"
            >
              {switchActionLabel}
            </button>
          </p>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-x-0 border-t border-slate-200" aria-hidden="true" />
            <span className="relative bg-white px-3 text-xs font-medium text-slate-600">
              atau
            </span>
          </div>

          <button
            type="button"
            onClick={onGuestAccess}
            className="w-full min-h-[44px] px-4 border border-slate-300 bg-slate-50 hover:bg-slate-100 text-[#0B1424] text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] focus-visible:ring-offset-2"
          >
            <Compass className="w-4 h-4 text-slate-600" aria-hidden="true" />
            <span>Buka Peta Tanpa Login</span>
          </button>
        </div>
      </main>
    </div>
  );
}

AuthPageShell.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  error: PropTypes.string,
  statusMessage: PropTypes.string,
  onBack: PropTypes.func.isRequired,
  onGuestAccess: PropTypes.func.isRequired,
  switchPrompt: PropTypes.string.isRequired,
  switchActionLabel: PropTypes.string.isRequired,
  onSwitchMode: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

export default AuthPageShell;
