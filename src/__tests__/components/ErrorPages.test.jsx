import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import '@testing-library/jest-dom/vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import ErrorPageView, { classifyAppError } from '@/components/shared/ErrorPageView';
import ErrorBoundary from '@/components/shared/ErrorBoundary';

function ExplodingChild() {
  throw new Error('Komponen peta gagal dimuat');
}

describe('SkyRadar custom error pages & ErrorBoundary', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('classifies chunk updates, network/503, and generic 500 errors cleanly', () => {
    expect(classifyAppError({ name: 'ChunkLoadError', message: 'Loading chunk 12 failed' }).variant).toBe('update');
    expect(classifyAppError({ message: 'Failed to fetch' }).code).toBe('503 · KONEKSI');
    expect(classifyAppError({ message: 'Unexpected crash' }).code).toBe('500 · GANGGUAN');
  });

  it('renders 404 ErrorPageView with accessible heading and primary/secondary links', () => {
    render(
      <ErrorPageView
        variant="404"
        code="404 · TIDAK DITEMUKAN"
        title="Halaman Tidak Ditemukan"
        description="Alamat yang Anda tuju tidak tersedia."
        primaryLabel="Kembali ke Beranda"
        primaryHref="/"
        secondaryLabel="Simulasi Langit"
        secondaryHref="/#sky-showcase"
      />
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Halaman Tidak Ditemukan' })).toBeInTheDocument();
    expect(screen.getByText('404 · TIDAK DITEMUKAN')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Kembali ke Beranda' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Simulasi Langit' })).toHaveAttribute('href', '/#sky-showcase');
  });

  it('renders 503 network error view with alert role, retry handler, and digest', () => {
    const reset = vi.fn();
    const info = classifyAppError({ message: 'Service returned 503' });

    render(
      <ErrorPageView
        variant={info.variant}
        code={info.code}
        title={info.title}
        description={info.description}
        primaryLabel={info.primaryLabel}
        onRetry={reset}
        secondaryLabel="Kembali ke Beranda"
        secondaryHref="/"
        errorDigest="ERR-991"
      />
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('503 · KONEKSI')).toBeInTheDocument();
    expect(screen.getByText('Kode referensi: ERR-991')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Coba Lagi' }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it('catches runtime crashes inside ErrorBoundary and renders unified UI', () => {
    vi.spyOn(console, 'error').mockImplementation(() => { });

    render(
      <ErrorBoundary showError>
        <ExplodingChild />
      </ErrorBoundary>
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Halaman Tidak Dapat Dimuat' })).toBeInTheDocument();
    expect(screen.getByText('Komponen peta gagal dimuat')).toBeInTheDocument();
  });
});
