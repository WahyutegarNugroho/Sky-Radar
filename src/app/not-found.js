import ErrorPageView from '@/components/shared/ErrorPageView';

export const metadata = {
  title: 'Halaman Tidak Ditemukan - SkyRadar',
};

export default function NotFound() {
  return (
    <ErrorPageView
      variant="404"
      code="404 · TIDAK DITEMUKAN"
      title="Halaman Tidak Ditemukan"
      description="Alamat yang Anda tuju tidak tersedia atau sudah dipindahkan. Kembali ke beranda SkyRadar untuk membuka peta cuaca terbaru."
      primaryLabel="Kembali ke Beranda"
      primaryHref="/"
      secondaryLabel="Simulasi Langit"
      secondaryHref="/#sky-showcase"
    />
  );
}
