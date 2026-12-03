'use client';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useRadarData } from '@/hooks/useRadarData';
import { useAnimation } from '@/hooks/useAnimation';
import { useGeolocation } from '@/hooks/useGeolocation';
import { useWeather } from '@/hooks/useWeather';
import { useMultiWeather } from '@/hooks/useMultiWeather';
import { useReverseGeocode } from '@/hooks/useReverseGeocode';
import { useMap } from '@/contexts/MapContext';
import { useAuth } from '@/contexts/AuthContext';
import Legend from '@/components/map/Legend';
import GeoLocationButton from '@/components/controls/GeoLocationButton';
import OpacitySlider from '@/components/controls/OpacitySlider';
import MapStyleSelector from '@/components/controls/MapStyleSelector';
import LayerToggle from '@/components/controls/LayerToggle';
import ColorSchemePicker from '@/components/controls/ColorSchemePicker';
import ThemeToggle from '@/components/controls/ThemeToggle';
import TimelinePlayer from '@/components/controls/TimelinePlayer';
import SearchBar from '@/components/controls/SearchBar';
import BookmarkMenu from '@/components/controls/BookmarkMenu';
import AuthModal from '@/components/auth/AuthModal';
import LandingPageV2 from '@/components/landing-v2/LandingPageV2';
import LoginPage from '@/components/auth/LoginPage';
import RegisterPage from '@/components/auth/RegisterPage';
import OpenMeteoCard from '@/components/controls/OpenMeteoCard';
import MultiLocationWeather from '@/components/weather/MultiLocationWeather';
import AlertThresholdEditor from '@/components/controls/AlertThresholdEditor';

import { getRadarError, getGeoError } from '@/lib/errors';
import { GEO_ZOOM, SEARCH_ZOOM } from '@/utils/constants';
import { CloudRain, RefreshCw, AlertTriangle, Info, User, MapPin, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MapView = dynamic(() => import('../components/map/MapView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-50 flex items-center justify-center text-neutral-500 text-sm">
      Memuat peta...
    </div>
  ),
});

function Page() {
  const [isMounted, setIsMounted] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState('weather');
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const {
    mapCenter, mapZoom, mapStyle, opacity, colorSchemeId, layerType,
    setMapCenter, setMapZoom, handleMapStateChange, setLayerType,
  } = useMap();
  const {
    currentUser, setCurrentUser, view, setView, savedLocs,
    savePrefsToCloud, handleSaveLocation, handleDeleteLocation,
    alertConfig, updateAlertConfig,
  } = useAuth();
  const { radarData, loading: radarLoading, error: radarError, refresh } = useRadarData(600000, view === 'map');
  const radarStatusMatch = typeof radarError === 'string' ? radarError.match(/status:\s*(\d{3})/i) : null;
  const radarErrorInfo = radarError
    ? getRadarError(typeof radarError === 'object' ? radarError?.status : (radarStatusMatch ? Number(radarStatusMatch[1]) : null))
    : null;
  const activeList = layerType === 'radar' ? (radarData?.radar || []) : (radarData?.satellite || []);
  const { currentIndex, isPlaying, setCurrentIndex, setIsPlaying, nextFrame, prevFrame } = useAnimation(activeList.length);
  const { location: geoLocation, error: geoError, loading: geoLoading, getMyLocation } = useGeolocation();
  const activeWeatherCoords = selectedLocation || mapCenter;
  const { weather, loading: weatherLoading, error: weatherError } = useWeather(activeWeatherCoords[0], activeWeatherCoords[1]);
  const multiLocations = useMemo(() => {
  return currentUser && savedLocs.length > 0 ? savedLocs.map((l) => ({ lat: l.lat, lng: l.lng, name: l.name })) : [];
}, [currentUser, savedLocs]);
  const { weatherData: multiWeatherData, loading: multiWeatherLoading } = useMultiWeather(multiLocations);
  const { locationName, fetchLocationName, error: geoNameError } = useReverseGeocode();

  useEffect(() => { setIsMounted(true); }, []);
  useEffect(() => {
    savePrefsToCloud(mapCenter, mapZoom, mapStyle, opacity, colorSchemeId);
  }, [mapCenter, mapZoom, mapStyle, opacity, colorSchemeId, savePrefsToCloud]);
  useEffect(() => {
    fetchLocationName(mapCenter[0], mapCenter[1], true);
  }, [fetchLocationName]);
  useEffect(() => {
    if (geoLocation) {
      setMapCenter(geoLocation);
      setMapZoom(GEO_ZOOM);
      setSelectedLocation(geoLocation);
      fetchLocationName(geoLocation[0], geoLocation[1], true);
    }
  }, [geoLocation, setMapCenter, setMapZoom, fetchLocationName]);
  useEffect(() => {
    setCurrentIndex(0);
    setIsPlaying(false);
  }, [layerType, setCurrentIndex, setIsPlaying]);

  const handleLocationSelect = useCallback((coords, name) => {
    setMapCenter(coords);
    setMapZoom(SEARCH_ZOOM);
    setSelectedLocation(coords);
    fetchLocationName(coords[0], coords[1], true);
  }, [setMapCenter, fetchLocationName]);

  const handleMapClick = useCallback((coords) => {
    setSelectedLocation(coords);
    fetchLocationName(coords[0], coords[1], true);
  }, [fetchLocationName]);

  const handleBookmarkSave = async (name) => {
    if (!currentUser) return;
    await handleSaveLocation(name, mapCenter, mapZoom);
  };

  const handleSaveClickedLocation = useCallback(async (name, coords) => {
    if (!currentUser) return;
    await handleSaveLocation(name, coords, mapZoom);
  }, [currentUser, handleSaveLocation, mapZoom]);

  const handleBookmarkNavigate = (lat, lng, zoom) => {
    setMapCenter([lat, lng]);
    setMapZoom(zoom);
  };

  const handleDashboardLocationClick = useCallback((lat, lng, name) => {
    setMapCenter([lat, lng]);
    setMapZoom(SEARCH_ZOOM);
    setSelectedLocation([lat, lng]);
    fetchLocationName(lat, lng, true);
  }, [setMapCenter, fetchLocationName]);

  if (!isMounted) {
    return (
      <div className="w-screen h-screen bg-white flex flex-col items-center justify-center text-neutral-700 gap-3">
        <RefreshCw className="w-6 h-6 animate-spin text-accent-brand" />
        <span className="text-sm font-semibold">Menyiapkan SkyRadar...</span>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {view === 'landing' && (
        <motion.div
          key="landing"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <LandingPageV2
            onGuestAccess={() => setView('map')}
            onLoginClick={() => setView('login')}
            onRegisterClick={() => setView('register')}
          />
        </motion.div>
      )}
      {view === 'login' && (
        <motion.div
          key="login"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <LoginPage
            onAuthSuccess={setCurrentUser}
            onBack={() => setView('landing')}
            onRegisterClick={() => setView('register')}
            onGuestAccess={() => setView('map')}
          />
        </motion.div>
      )}
      {view === 'register' && (
        <motion.div
          key="register"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <RegisterPage
            onAuthSuccess={setCurrentUser}
            onBack={() => setView('landing')}
            onLoginClick={() => setView('login')}
            onGuestAccess={() => setView('map')}
          />
        </motion.div>
      )}
      {view === 'map' && (
        <motion.div
          key="map"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
    <div className="relative w-full h-dvh overflow-hidden font-sans bg-gray-50 dark:bg-neutral-950 transition-colors duration-300">
      {/* ============================================================ */}
      {/* LAYER 1: Top Panel (z-1100)                                  */}
      {/* ============================================================ */}
      <div className="absolute top-4 left-4 right-4 sm:max-w-md z-[1100] bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border border-slate-200 dark:border-neutral-800 p-2.5 sm:p-3.5 rounded-2xl shadow-lg flex flex-col gap-2 sm:gap-3 pointer-events-auto transition-colors duration-300">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setView('landing')}
            aria-label="Kembali ke beranda SkyRadar"
            className="flex items-center gap-2.5 min-h-[44px] px-2 -ml-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-neutral-800/80 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4]"
          >
            <CloudRain className="w-5 h-5 text-[#2A62F4] dark:text-blue-400 shrink-0" aria-hidden="true" />
            <div>
              <h1 className="text-sm font-bold text-neutral-900 dark:text-neutral-100 tracking-tight leading-none">SkyRadar</h1>
              <span className="text-xs text-slate-600 dark:text-neutral-300 font-medium">Pemantau Cuaca</span>
            </div>
          </button>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <AuthModal onAuthSuccess={setCurrentUser} />
            {currentUser && (
              <BookmarkMenu
                savedLocs={savedLocs}
                onNavigateTo={handleBookmarkNavigate}
                onSave={handleBookmarkSave}
                onDelete={handleDeleteLocation}
              />
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <SearchBar onLocationSelect={handleLocationSelect} currentUser={currentUser} />
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* LAYER 2: Toast / Error Banners (z-1200)                      */}
      {/* Stacked cleanly below Top Panel                              */}
      {/* ============================================================ */}
      {(radarErrorInfo || geoError || geoNameError) && (
        <div className="absolute top-[134px] sm:top-[140px] left-4 right-4 sm:right-auto sm:w-full sm:max-w-md z-[1200] flex flex-col gap-2 pointer-events-none">
          {radarErrorInfo && (
            <div
              role="alert"
              className="flex items-center gap-3 px-3.5 py-2.5 bg-red-50 dark:bg-red-950/90 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-100 rounded-2xl shadow-md pointer-events-auto"
            >
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" aria-hidden="true" />
              <div className="flex flex-col gap-0.5 text-xs">
                <span className="font-semibold">{radarErrorInfo.title}</span>
                <span className="text-red-800 dark:text-red-200">{radarErrorInfo.detail}</span>
              </div>
              <Button
                type="button"
                onClick={refresh}
                size="sm"
                className="min-h-[40px] min-w-[44px] bg-red-100 hover:bg-red-200 dark:bg-red-900/60 dark:hover:bg-red-900 border border-red-300 dark:border-red-700 ml-auto text-red-900 dark:text-red-100 text-xs font-semibold rounded-xl shrink-0 cursor-pointer"
              >
                {radarErrorInfo.action}
              </Button>
            </div>
          )}

          {geoError && (
            <div
              role="alert"
              className="flex items-center gap-2.5 px-3.5 py-2.5 bg-amber-50 dark:bg-amber-950/90 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-100 text-xs rounded-xl shadow-sm pointer-events-auto"
            >
              <Info className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" aria-hidden="true" />
              <div>
                <span className="font-semibold">{getGeoError(geoError).title}</span>
                <span className="text-amber-800 dark:text-amber-200 ml-1">{getGeoError(geoError).detail}</span>
              </div>
            </div>
          )}

          {geoNameError && (
            <div
              role="status"
              className="flex items-center gap-2 px-3.5 py-2 bg-white/95 dark:bg-neutral-900/95 border border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-200 text-xs rounded-xl shadow-sm pointer-events-auto"
            >
              <Info className="w-3.5 h-3.5 text-slate-500 dark:text-neutral-400 shrink-0" aria-hidden="true" />
              <span>{geoNameError}</span>
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* LAYER 3: Map View (base layer)                              */}
      {/* ============================================================ */}
      <MapView
        center={mapCenter}
        zoom={mapZoom}
        mapStyle={mapStyle}
        opacity={opacity}
        colorSchemeId={colorSchemeId}
        host={radarData?.host}
        activeList={activeList}
        currentIndex={currentIndex}
        onMapStateChange={handleMapStateChange}
        onMapClick={handleMapClick}
        userLocation={geoLocation}
        selectedLocation={selectedLocation}
        layerType={layerType}
        locationName={locationName}
        currentUser={currentUser}
        onSaveLocation={handleSaveClickedLocation}
        savedLocs={currentUser ? savedLocs : []}
      />

      {/* ============================================================ */}
      {/* LAYER 4: Floating Controls (z-1100)                          */}
      {/* ============================================================ */}

      {/* GeoLocation Button */}
      {/* Desktop: top-right. Mobile: bottom-right above controls */}
      <div className="absolute bottom-24 right-4 sm:top-4 sm:bottom-auto z-[1100] pointer-events-auto">
        <GeoLocationButton onClick={getMyLocation} loading={geoLoading} />
      </div>

      {/* Right Side Weather Widgets (Desktop Only) */}
      <div className="hidden sm:flex absolute sm:top-20 sm:right-4 sm:left-auto sm:w-[292px] sm:max-h-[calc(100dvh-200px)] xl:max-h-[calc(100dvh-108px)] sm:overflow-y-auto custom-scrollbar pr-1 flex-col gap-3 pointer-events-auto z-[1100]">
        <OpenMeteoCard
          weather={weather}
          loading={weatherLoading}
          error={weatherError}
          latitude={activeWeatherCoords[0]}
          longitude={activeWeatherCoords[1]}
          locationName={locationName}
          customThresholds={currentUser ? alertConfig : null}
        />
        {currentUser && savedLocs.length > 0 && (
          <MultiLocationWeather
            weatherData={multiWeatherData}
            loading={multiWeatherLoading}
            onLocationClick={handleDashboardLocationClick}
          />
        )}
      </div>

      {/* ============================================================ */}
      {/* LAYER 5: Bottom Controls (z-1100)                            */}
      {/* ============================================================ */}

      {/* Timeline Player / Radar Loading / Satellite Status */}
      <div className="absolute bottom-[88px] left-4 right-4 sm:bottom-4 sm:left-[296px] sm:right-4 xl:left-1/2 xl:-translate-x-1/2 xl:right-auto xl:w-full xl:max-w-xl z-[1100] pointer-events-auto">
        {radarLoading && !radarData ? (
          <div className="flex items-center justify-center gap-3 p-4 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-200 text-sm rounded-2xl shadow-sm">
            <RefreshCw className="w-5 h-5 animate-spin text-[#2A62F4] dark:text-blue-400 shrink-0" aria-hidden="true" />
            <span className="font-medium">Mengambil data radar cuaca terbaru...</span>
          </div>
        ) : layerType === 'satellite' ? (
          <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white/95 dark:bg-neutral-900/95 backdrop-blur border border-slate-200 dark:border-neutral-800 w-full max-w-md mx-auto rounded-2xl shadow-md transition-colors duration-300">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold text-neutral-900 dark:text-neutral-100">
                Citra Awan Satelit Aktif
              </span>
            </div>
            <span className="text-xs font-medium text-slate-700 dark:text-neutral-300 bg-slate-100 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 px-2.5 py-1 rounded-lg">
              Pembaruan Berkala
            </span>
          </div>
        ) : (
          <TimelinePlayer
            radarList={activeList}
            currentIndex={currentIndex}
            isPlaying={isPlaying}
            onPlayToggle={() => setIsPlaying(!isPlaying)}
            onIndexChange={setCurrentIndex}
            onNext={nextFrame}
            onPrev={prevFrame}
          />
        )}
      </div>

      {/* MOBILE: compact horizontal bar */}
      <div className="sm:hidden absolute bottom-4 left-4 right-4 z-[1100] pointer-events-auto">
        <div className="grid grid-cols-5 gap-1.5 p-2 bg-white/95 dark:bg-neutral-900/95 border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-md place-items-center">
          <Legend layerType={layerType} compact />
          <LayerToggle compact />
          <button
            type="button"
            onClick={() => {
              setActiveMobileTab('weather');
              setMobileMenuOpen(true);
            }}
            aria-label="Buka info cuaca"
            className={`flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-150 active:scale-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
              mobileMenuOpen && activeMobileTab === 'weather'
                ? 'bg-blue-50 dark:bg-blue-500/15 text-[#2A62F4] dark:text-blue-400'
                : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-neutral-800'
            }`}
            title="Info Cuaca"
          >
            <CloudRain className="w-5 h-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveMobileTab('settings');
              setMobileMenuOpen(true);
            }}
            aria-label="Buka pengaturan peta"
            className={`flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-150 active:scale-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A62F4] ${
              mobileMenuOpen && activeMobileTab === 'settings'
                ? 'bg-blue-50 dark:bg-blue-500/15 text-[#2A62F4] dark:text-blue-400'
                : 'text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-neutral-800'
            }`}
            title="Pengaturan Peta"
          >
            <Settings className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* MOBILE Control Center Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-black/40 z-[1250] sm:hidden" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* MOBILE Control Center Drawer Sheet */}
      <div className={`fixed bottom-0 left-0 right-0 z-[1300] bg-white dark:bg-neutral-900 border-t border-gray-200 dark:border-neutral-800 rounded-t-3xl p-5 flex flex-col gap-4 shadow-2xl transition-transform duration-300 sm:hidden pointer-events-auto max-h-[75vh] overflow-y-auto
        ${mobileMenuOpen ? 'translate-y-0' : 'translate-y-full'}`}
      >
        {/* Handle bar */}
        <div className="flex justify-center mb-1 shrink-0">
          <div className="w-8 h-1 bg-neutral-300 dark:bg-neutral-600 rounded-full" />
        </div>

        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-neutral-800 pb-3 shrink-0">
          <h2 className="text-sm font-bold text-neutral-800 dark:text-neutral-100">
            {activeMobileTab === 'weather' ? 'Info Cuaca' : 'Pengaturan Peta'}
          </h2>
          <Button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            variant="ghost"
            size="sm"
            className="min-h-[44px] min-w-[60px] px-3 rounded-xl text-slate-700 dark:text-neutral-200 hover:text-neutral-900 dark:hover:text-white active:scale-95 transition-all duration-155"
          >
            Tutup
          </Button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto min-h-0 pt-2 custom-scrollbar">
          {activeMobileTab === 'weather' && (
            <OpenMeteoCard
              weather={weather}
              loading={weatherLoading}
              error={weatherError}
              latitude={activeWeatherCoords[0]}
              longitude={activeWeatherCoords[1]}
              locationName={locationName}
              customThresholds={currentUser ? alertConfig : null}
            />
          )}

          {activeMobileTab === 'locations' && currentUser && savedLocs.length > 0 && (
            <MultiLocationWeather
              weatherData={multiWeatherData}
              loading={multiWeatherLoading}
              onLocationClick={(lat, lng, name) => {
                handleDashboardLocationClick(lat, lng, name);
                setMobileMenuOpen(false);
              }}
            />
          )}

          {activeMobileTab === 'settings' && (
            <div className="flex flex-col gap-4.5 pb-4">
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-neutral-200">Gaya Peta</span>
                <MapStyleSelector />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-neutral-200">Skema Warna Radar</span>
                <ColorSchemePicker inline />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-slate-700 dark:text-neutral-200">Transparansi Lapisan</span>
                <OpacitySlider />
              </div>
              {currentUser && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-slate-700 dark:text-neutral-200">Konfigurasi Peringatan Cuaca</span>
                  <AlertThresholdEditor alertConfig={alertConfig} onSave={updateAlertConfig} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* DESKTOP: unified bottom-left control dock */}
      <div className="hidden sm:flex absolute bottom-4 left-4 w-[268px] z-[1100] flex-col gap-2 pointer-events-auto">
        <Legend layerType={layerType} />
        <div className="flex flex-col gap-2.5 p-3 bg-white/95 dark:bg-neutral-900/95 backdrop-blur border border-slate-200 dark:border-neutral-800 rounded-2xl shadow-lg transition-colors duration-300">
          <LayerToggle embedded />
          <MapStyleSelector embedded />
          <ColorSchemePicker embedded />
          <OpacitySlider embedded />
          {currentUser && (
            <AlertThresholdEditor alertConfig={alertConfig} onSave={updateAlertConfig} />
          )}
        </div>
      </div>
    </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Page;
