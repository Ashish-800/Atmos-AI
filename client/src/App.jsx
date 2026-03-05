import { useState, useCallback, lazy, Suspense } from 'react';
import { useWeather } from './hooks/useWeather';
import { useSearch } from './hooks/useSearch';
import { getSettings, saveSettings } from './utils/storage';
import { isDaytime } from './utils/weather';

import Header from './components/Header';
import SearchBar from './components/SearchBar';
import FavoritesBar from './components/FavoritesBar';
import CurrentWeather from './components/CurrentWeather';
import HourlyTimeline from './components/HourlyTimeline';
import DailyForecast from './components/DailyForecast';
import WeatherDetails from './components/WeatherDetails';
import SmartInsights from './components/SmartInsights';
import WeatherAlerts from './components/WeatherAlerts';
import LoadingSkeleton from './components/LoadingSkeleton';
import ErrorDisplay from './components/ErrorDisplay';

// Lazy load heavy components
const AnimatedSky = lazy(() => import('./components/AnimatedSky'));
const WeatherMap = lazy(() => import('./components/WeatherMap'));
const AirQualityCard = lazy(() => import('./components/AirQualityCard'));
const SettingsPanel = lazy(() => import('./components/SettingsPanel'));

// Mapbox token — injected via Vite env or fetched from backend
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN || '';

export default function App() {
  const { weather, airQuality, location, loading, error, loadWeather } = useWeather();
  const { query, results, searching, search, clearSearch } = useSearch();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState(getSettings());

  const handleSelectCity = useCallback(
    (city) => {
      loadWeather(city.lat, city.lon, city.name);
      clearSearch();
    },
    [loadWeather, clearSearch]
  );

  const handleLocate = useCallback(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => loadWeather(pos.coords.latitude, pos.coords.longitude),
        () => {}
      );
    }
  }, [loadWeather]);

  const handleSettingsClose = useCallback(() => {
    setSettingsOpen(false);
    setSettings(getSettings());
  }, []);

  const weatherId = weather?.current?.weather?.[0]?.id || 800;
  const isDay = weather?.current
    ? isDaytime(weather.current.dt, weather.current.sunrise, weather.current.sunset)
    : true;

  return (
    <div className="relative min-h-screen">
      {/* Animated sky background */}
      <Suspense fallback={<div className="absolute inset-0 -z-10 bg-gradient-to-b from-gray-900 to-gray-950" />}>
        <AnimatedSky
          weatherId={weatherId}
          isDay={isDay}
          reducedEffects={settings.reducedEffects}
        />
      </Suspense>

      {/* Main content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-6 pb-12">
        {/* Header */}
        <Header
          onOpenSettings={() => setSettingsOpen(true)}
          onLocate={handleLocate}
        />

        {/* Search */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 mb-6">
          <SearchBar
            query={query}
            results={results}
            searching={searching}
            onSearch={search}
            onSelect={handleSelectCity}
          />
          <FavoritesBar
            currentLocation={location}
            onSelect={handleSelectCity}
          />
        </div>

        {/* Error state */}
        {error && <ErrorDisplay message={error} onRetry={handleLocate} />}

        {/* Loading state */}
        {loading && !error && <LoadingSkeleton />}

        {/* Weather data */}
        {!loading && !error && weather && (
          <div className="space-y-6">
            {/* Alerts */}
            <WeatherAlerts alerts={weather.alerts} />

            {/* Main layout: 2 columns on desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left column — wide */}
              <div className="lg:col-span-2 space-y-6">
                <CurrentWeather weather={weather} location={location} />
                <HourlyTimeline
                  hourly={weather.hourly}
                  timezoneOffset={weather.timezone_offset || 0}
                />
                <Suspense fallback={<div className="skeleton h-96 rounded-xl" />}>
                  <WeatherMap
                    lat={location?.lat || 0}
                    lon={location?.lon || 0}
                    mapboxToken={MAPBOX_TOKEN}
                  />
                </Suspense>
              </div>

              {/* Right column — sidebar */}
              <div className="space-y-6">
                <SmartInsights weather={weather} />
                <DailyForecast daily={weather.daily} />
                <WeatherDetails weather={weather} />
                <Suspense fallback={<div className="skeleton h-40 rounded-xl" />}>
                  <AirQualityCard airQuality={airQuality} />
                </Suspense>
              </div>
            </div>

            {/* Footer */}
            <footer className="text-center text-white/20 text-xs py-6">
              <p className="font-display">
                Atmos AI — Cinematic Weather Intelligence
              </p>
              <p className="mt-1">
                Powered by OpenWeatherMap &bull; Mapbox &bull; Three.js
              </p>
            </footer>
          </div>
        )}
      </div>

      {/* Settings modal */}
      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsPanel onClose={handleSettingsClose} />
        </Suspense>
      )}
    </div>
  );
}
