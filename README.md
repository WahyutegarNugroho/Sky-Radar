# SkyRadar — Platform Pemantau Cuaca & Peta Radar Hujan Real-time

### Deskripsi Singkat
SkyRadar adalah aplikasi pemantau cuaca presisi tinggi dengan visualisasi peta radar curah hujan real-time (RainViewer) dan citra satelit Himawari-9 (NASA GIBS). Menjembatani kebutuhan informasi cuaca aktual dengan antarmuka peta interaktif, pencarian lokasi presisi, bookmark berbasis cloud, serta sistem alarm ambang batas cuaca ekstrem kustom — dikemas dalam platform modern, responsif, dan aman.

### Problem yang Diselesaikan
* **Prakiraan Cuaca Statis** — Aplikasi cuaca konvensional hanya menyajikan angka tanpa visualisasi dinamis. SkyRadar menyediakan peta animasi radar/satelit langsung.
* **Kehilangan Data Bookmark** — Sinkronisasi bookmark lokasi dan preferensi peta secara cloud, lintas browser.
* **Tidak Ada Peringatan Kustom** — Threshold Editor memungkinkan kustomisasi ambang batas alarm angin kencang dan curah hujan lebat secara personal.

---

### Fitur Utama

#### 1. Sistem Autentikasi & Keamanan
* Registrasi dan login aman menggunakan **Better-Auth** dengan session management.
* Server-side API proxying menyembunyikan API key eksternal dari client.
* Rate Limiting berbasis IP pada middleware Next.js.
* Validasi input ketat di semua API routes menggunakan skema terpusat (`validation.ts`).

#### 2. Peta Interaktif & Layers
* Peta interaktif berbasis **Leaflet** + **React-Leaflet v5** dengan dynamic TileLayer.
* **Radar Layer** — Curah hujan real-time dari RainViewer dengan timeline player animasi.
* **Satellite Layer** — Citra satelit Himawari-9 NASA GIBS (IR Clean).
* **Map Style Selector** — Dark mode, Light mode, Satellite imagery.
* **Color Scheme** & **Opacity** control untuk lapisan radar.
* **Legend** — Skala warna intensitas curah hujan.
* **GeoLocation Button** — Deteksi lokasi pengguna otomatis.

#### 3. Open-Meteo Integration & Detail Weather Card
* Telemetri cuaca lengkap: suhu, kelembaban, curah hujan, radiasi matahari, kecepatan/arah angin, US AQI.
* **WeatherCard** modular dengan komponen:
  * **WeatherMinimized** — Cuaca ringkas (collapsed by default).
  * **WeatherExpanded** — Detail lengkap dengan threshold alerts.
  * **HourlyTrendChart** — Chart tren suhu per-jam.
  * **WeatherChart** — Chart variasi suhu harian.
  * **WeatherDaily** — Prakiraan cuaca 7 hari.
* Threshold warning banner jika parameter melampaui batas aman.
* **AlertThresholdEditor** — Editor interaktif ambang batas personal (angin kencang, hujan lebat, AQI buruk).

#### 4. Multi-Location Weather Dashboard
* Panel dashboard cuaca untuk semua lokasi bookmark.
* Loading state independen per-lokasi, anti-render-loop via caching + dependency comparison.

#### 5. Bookmark Lokasi & Search
* **SearchBar** — Pencarian lokasi via Nominatim proxy (server-cached).
* **BookmarkMenu** — Daftar lokasi tersimpan, akses cepat.
* **Map Picker** — Klik peta → simpan koordinat ke cloud.
* **Search History** — Riwayat pencarian per-user, tersimpan di database.

#### 6. Onboarding & UI/UX
* **LandingPage** — Halaman selamat datang untuk pengguna belum login.
* **OnboardingOverlay** — Panduan interaktif (pertama kunjung + tombol help).
* **ThemeToggle** — Dark/light mode global.
* **ErrorBoundary** — Penanganan error komponen secara graceful.
* 404 page (`not-found.js`) dan global error page (`global-error.js`).

#### 7. CI/CD & Quality Assurance
* **GitHub Actions** — CI pipeline otomatis (`ci.yml`).
* Pengujian unit dengan **Vitest** (74 tests, coverage di utils, lib, hooks).
* TypeScript progresif (5 file `.ts`) untuk type safety di lapisan kritis.

---

### Tech Stack

| Teknologi | Peran |
|---|---|
| **Next.js 15 (App Router)** | Framework — SSR, API routes, middleware, routing berbasis folder |
| **React 19** | Library UI |
| **TypeScript** | Type safety progresif (5 file .ts) |
| **Tailwind CSS v4** | Styling utility-first, `@import "tailwindcss"` |
| **Better-Auth** | Autentikasi — session, email, OAuth |
| **PostgreSQL (Supabase)** | Database relasional |
| **Drizzle ORM** | Type-safe query builder, migrasi |
| **Kysely** | Query builder pendukung |
| **Leaflet / React-Leaflet v5** | Peta interaktif |
| **Framer Motion** | Animasi UI |
| **lucide-react** | Ikon SVG |
| **Vitest** | Unit testing |
| **ESLint v10** | Linting (skip selama build) |

---

### Arsitektur

```
src/
├── app/                       # Next.js App Router
│   ├── layout.js              # Root layout (MapProvider → AuthProvider)
│   ├── page.js                # Halaman utama (landing / map)
│   ├── not-found.js           # 404 page
│   ├── global-error.js        # Global error boundary
│   └── api/
│       ├── auth/[...better-auth]/route.js
│       ├── weather/route.js          # Proxy Open-Meteo (cache 5m)
│       ├── geocode/search/route.js   # Proxy Nominatim search
│       ├── geocode/reverse/route.js  # Proxy Nominatim reverse
│       ├── preferences/route.js      # CRUD preferensi user
│       ├── locations/route.js        # CRUD bookmark lokasi
│       ├── search-history/route.js   # CRUD riwayat pencarian
│       ├── ping/route.js             # Keep-alive Supabase
├── components/
│   ├── auth/                 # AuthModal, LoginPage, RegisterPage
│   ├── controls/             # SearchBar, BookmarkMenu, TimelinePlayer, GeoLocationButton,
│   │                         # OpacitySlider, ColorSchemeToggle, ColorSchemePicker,
│   │                         # LayerToggle, MapStyleSelector, ThemeToggle,
│   │                         # OpenMeteoCard, AlertThresholdEditor
│   ├── map/                  # MapView, RadarLayer, Legend
│   ├── weather/              # WeatherCard, WeatherMinimized, WeatherExpanded,
│   │                         # HourlyTrendChart, WeatherChart, WeatherDaily,
│   │                         # MultiLocationWeather
│   ├── landing/LandingPage.jsx
│   ├── OnboardingOverlay.jsx
│   ├── shared/ErrorBoundary.jsx
│   └── ui/                   # button, dialog, slider, switch, Card (shadcn/ui)
├── contexts/                 # AuthContext, MapContext (React Context)
├── hooks/                    # useWeather, useRadarData, useGeolocation, useReverseGeocode,
│                             # useAnimation, useLocalStorage, useAuthForm, useMultiWeather
├── lib/                      # auth.js, auth-client.js, api-cache.ts, client-cache.js,
│                             # api-proxy.js, validation.ts, errors.js, utils.js
├── utils/                    # constants.ts, helpers.ts, api.ts
├── db/                       # schema.js, index.js, migrations/
├── __tests__/                # Unit tests (74 total)
├── middleware.js              # Rate limiter (IP-based, in-memory Map)
└── index.css                 # Global styles (Tailwind v4)
```

### API Routes

| Route | Method | Deskripsi |
|---|---|---|
| `/api/auth/[...better-auth]` | * | Better-Auth (login, register, session, logout) |
| `/api/weather` | GET | Proxy Open-Meteo (cached 5m) |
| `/api/geocode/search` | GET | Cari lokasi via Nominatim (cached 5m) |
| `/api/geocode/reverse` | GET | Balik koordinat → nama lokasi (cached 5m) |
| `/api/preferences` | GET/POST | Baca/simpan preferensi user |
| `/api/locations` | GET/POST/DELETE | CRUD bookmark lokasi |
| `/api/search-history` | GET/POST/DELETE | CRUD riwayat pencarian |
| `/api/ping` | GET | Keep-alive database |

---

### Cara Install / Run

#### Prasyarat
* Node.js v18+
* pnpm
* PostgreSQL (Supabase / lokal)

#### Langkah

```bash
# 1. Clone repositori
git clone https://github.com/WahyutegarNugroho/Skyradar.git
cd Skyradar

# 2. Install dependensi
pnpm install

# 3. Buat file .env.local
cp .env.example .env.local
# Isi credentials database dan Better-Auth

# 4. Inisialisasi migrasi database
pnpm drizzle-kit generate
pnpm drizzle-kit migrate

# 5. Jalankan development server
pnpm dev
# Buka http://localhost:3000
```

### Environment Variables

```env
# Lihat .env.example untuk dokumentasi lengkap
DATABASE_URL="postgresql://user:pass@host:6543/db?pgbouncer=true"
DIRECT_URL="postgresql://user:pass@host:5432/db"
BETTER_AUTH_SECRET="your-secret-key-here"
BETTER_AUTH_URL="http://localhost:3000"
```

---

### Scripts

| Script | Deskripsi |
|---|---|
| `pnpm dev` | Jalankan dev server (port 3000) |
| `pnpm build` | Build production |
| `pnpm start` | Jalankan production server |
| `pnpm test` | Jalankan Vitest (74 tests) |
| `pnpm test:watch` | Vitest watch mode |
| `pnpm drizzle-kit generate` | Generate migration dari schema |
| `pnpm drizzle-kit migrate` | Apply migration ke database |

---

### Database Schema

| Tabel | Deskripsi |
|---|---|
| `user` | Data pengguna (Better-Auth) |
| `session` | Sesi autentikasi aktif |
| `account` | Provider autentikasi (email, OAuth) |
| `verification` | Token verifikasi email |
| `user_preferences` | Preferensi peta & threshold alert per user |
| `search_history` | Riwayat pencarian lokasi per user |
| `saved_locations` | Bookmark lokasi favorit per user |

---

### Caching Strategy

| Layer | TTL | Implementasi |
|---|---|---|
| Server cache | 5 menit | `api-cache.ts` — in-memory Map |
| Client cache | 10 menit | `client-cache.js` — in-memory Map TTL |

---

### Deployment

- **Docker** — `Dockerfile` tersedia di root.
- **CI/CD** — GitHub Actions workflow di `.github/workflows/ci.yml`.
- **Keep-alive** — Gunakan cron-job.org atau UptimeRobot untuk ping `/api/ping` setiap 24 jam agar Supabase tidak pause.

---

### Lisensi
MIT License — © 2026 whtsn-dev.
