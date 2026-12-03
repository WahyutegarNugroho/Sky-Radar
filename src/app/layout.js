import '../index.css';
import { MapProvider } from '@/contexts/MapContext';
import { AuthProvider } from '@/contexts/AuthContext';
import ErrorBoundary from '@/components/shared/ErrorBoundary';
import ServiceWorkerCleanup from '@/components/shared/ServiceWorkerCleanup'; export const metadata = { title: 'SkyRadar Web Viewer - Pemantau Curah Hujan & Cuaca', description: 'SkyRadar Web Viewer - Pantau pergerakan curah hujan NASA GIBS (GPM IMERG), citra satelit Himawari-9, dan prakiraan cuaca secara real-time.', openGraph: { title: 'SkyRadar Web Viewer', description: 'Pantau pergerakan curah hujan dan citra awan secara real-time.', type: 'website', locale: 'id_ID', }, icons: { icon: '/favicon.svg' },
}; export const viewport = { width: 'device-width', initialScale: 1, themeColor: [
  { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  { media: '(prefers-color-scheme: light)', color: '#ffffff' },
],
}; export default function RootLayout({ children }) { return ( <html lang="id"><body className="antialiased"><ErrorBoundary><ServiceWorkerCleanup /><MapProvider><AuthProvider>{children} </AuthProvider></MapProvider></ErrorBoundary></body></html>);
}
