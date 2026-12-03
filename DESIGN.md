---
version: 1.0
name: SkyRadar Meteorological Design System
description: Sistem desain operasional untuk pemantauan radar hujan, citra satelit Himawari-9, dan telemetri cuaca Indonesia. Mendukung mode gelap (default kokpit cuaca) dan mode terang melalui ThemeToggle.
dial: ENERGY 2 / RHYTHM 2 / MOTION 1
---

# SkyRadar: Design Direction & Visual System

## Design Read
Reading this as: operational weather radar & telemetry entry page for Indonesian users and weather enthusiasts, in a crisp meteorological cockpit style, dial `ENERGY 2 / RHYTHM 2 / MOTION 1`.

## 1. Color Palette (Core Neutrals + 1 Brand Accent + Data Encodings)

### Core Neutrals
| Token | Dark Mode | Light Mode | Role |
|---|---|---|---|
| Canvas | `#090d16` | `#f8fafc` | Latar utama halaman |
| Surface Card | `#111827` | `#ffffff` | Kartu utama (Akses Platform, Grafik, Telemetri) |
| Surface Inset | `#0f172a` | `#f1f5f9` | Sel metrik dan daftar prakiraan di dalam panel |
| Text Primary | `#f8fafc` | `#0f172a` | Judul dan angka telemetri utama |
| Text Body | `#cbd5e1` | `#334155` | Paragraf utama dan label |
| Text Muted | `#94a3b8` | `#475569` | Label sekunder dan catatan sumber (min 4.5:1 AA) |
| Control Border | `#64748b` | `#64748b` | Batas kartu dan tombol sekunder (min 3.0:1 WCAG 1.4.11) |

### Brand Accent (Single Primary Accent)
- **Radar Cobalt** (`--accent-brand`: `oklch(0.52 0.18 260)` / `#2062ce`): Digunakan hanya untuk CTA utama (`Masuk ke Akun`), ikon identitas merek, dan indikator aktif. Kontras dengan teks putih `#ffffff` = `5.68:1` (PASS AA).
- **Focus Ring**: `#60a5fa` (dark) / `#1d4ed8` (light), minimal `2px` dengan offset `2px` pada `:focus-visible`.

### Semantic Telemetry Encodings (Data Only, Always Paired with Text)
- **Thermal Max** (`#fb923c` dark / `#c2410c` light): Suhu maksimum pada grafik tren.
- **Thermal Min / Precip** (`#38bdf8` dark / `#0369a1` light): Suhu minimum dan curah hujan.
- **AQI Baik / Sedang / Buruk**: Emerald (`#34d399` / `#047857`), Amber (`#fbbf24` / `#b45309`), Red (`#f87171` / `#b91c1c`), selalu disertai label teks (`Baik`, `Sedang`, `Tidak Sehat`).

## 2. Typography (`Inter Variable` + Monospace Numerals)
- **Font Family**: `Inter Variable`, sans-serif (`--font-sans`), dengan `tabular-nums` pada seluruh angka cuaca agar kolom angka tidak bergeser.
- **Type Scale & Floor**:
  - `h1` (Hero Brand): `36px–48px` (`text-4xl sm:text-5xl`), `font-extrabold`, `line-height: 1`, `margin-bottom: 32px` (`mb-8`).
  - `h2` (Major Section Opener): `28px–32px`, `font-bold`, `line-height: 1`, `margin-bottom: 32px` (`mb-8`).
  - `h3` (Card Title): `18px–20px`, `font-bold`, `line-height: 1.25`.
  - **Primary Copy & Button Labels**: minimum **16px** (`text-base`).
  - **Supporting Copy, Metric Labels, Forecast Cells, Footer**: minimum **14px** (`text-sm`). Dilarang memakai font di bawah `14px` untuk teks yang dibaca.

## 3. Layout, Rhythm & Surface Rules
- **Container**: `max-w-7xl` (`1280px`) center-aligned untuk header, konten utama, dan footer agar garis tepi kiri dan kanan sejajar konsisten.
- **Rhythm (`RHYTHM 2`)**:
  1. **Header Bar**: Logo merek, navigasi jangkar (`#telemetri`), `ThemeToggle`, dan tautan masuk cepat.
  2. **Asymmetric Hero (7/12 + 5/12)**: Informasi produk dan daftar kapabilitas terstruktur di kiri, kartu aksi akses (`Akses Platform`) di kanan.
  3. **Live Telemetry Band (`#telemetri`)**: Ringkasan metrik Jakarta (4 kolom responsif), split panel **Tren Suhu 7 Hari** + **Telemetri Angin & AQI**, serta strip **Prakiraan 7 Hari**.
- **Radius & Surfaces**:
  - Outer panel: `rounded-xl` (`12px`), padding `24px` (`p-6`).
  - Inner tiles/buttons: `rounded-lg` (`8px`).
  - Tidak memakai `rounded-3xl`, tidak memakai `backdrop-blur-md` sebagai permukaan data, dan tidak memakai glow dekoratif.
- **Responsiveness**: Mobile-first (`w-full`, tanpa `w-screen`), reflow mulus di `320px`, `768px`, `1024px`, dan `1280px+`. Target sentuh minimum `44 x 44px` (`min-h-[44px]`).

## 4. Motion & Accessibility (`MOTION 1`)
- **Motion**: Transisi warna/hover halus (`150ms–200ms ease-out`), selalu menghormati `motion-reduce:transition-none` (`prefers-reduced-motion: reduce`). Tidak ada animasi loop dekoratif (`animate-pulse` pada dot statis dilarang).
- **UI States (4 States Mandatory)**:
  - **Loading**: Skeleton yang meniru grid metrik, grafik, dan strip prakiraan.
  - **Error**: Pesan penyebab + tombol `Muat Ulang Data` (`retry`).
  - **Empty**: Status jujur tanpa data dummy + aksi muat ulang.
  - **Data**: Badge `DATA TERKINI` hanya tampil saat data asli Open-Meteo berhasil dimuat.
- **Bahasa**: Seluruh teks antarmuka wajib menggunakan Bahasa Indonesia baku (contoh: `Kelembapan`, bukan `Kelembaban`), tanpa emoji, dan tanpa karakter em dash (`—`).
