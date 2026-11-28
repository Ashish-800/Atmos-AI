import { useEffect, useRef, useState, lazy, Suspense } from 'react';
import {
  CalendarDays,
  ChartNoAxesCombined,
  LayoutGrid,
  Map,
  MapPin,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useWeather } from './hooks/useWeather';
import {
  addFavorite,
  getFavorites,
  getSettings,
  removeFavorite,
  saveSettings,
} from './utils/storage';
import { formatTime } from './utils/weather';
import CurrentWeather from './components/CurrentWeather';
import HourlyTimeline from './components/HourlyTimeline';
import SmartInsights from './components/SmartInsights';
import WeatherDetails from './components/WeatherDetails';
import DailyForecast from './components/DailyForecast';
import WeatherAlerts from './components/WeatherAlerts';
import LocationPicker from './components/LocationPicker';
import SettingsPanel from './components/SettingsPanel';

import './dashboard.css';

const WeatherMap = lazy(() => import('./components/WeatherMap'));
const AirQualityCard = lazy(() => import('./components/AirQualityCard'));
const tabs = [
  ['Overview', LayoutGrid],
  ['Forecast', ChartNoAxesCombined],
  ['Weather map', Map],
];

function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <span>Atmos</span>
      <small>AI</small>
    </span>
  );
}

function LocationMap({ location }) {
  const { lat, lon } = location;
  if (import.meta.env.VITE_MAPBOX_TOKEN)
    return (
      <WeatherMap
        lat={lat}
        lon={lon}
        mapboxToken={import.meta.env.VITE_MAPBOX_TOKEN}
      />
    );
  const params = new URLSearchParams({
    bbox: [lon - 0.18, lat - 0.1, lon + 0.18, lat + 0.1].join(','),
    layer: 'mapnik',
    marker: lat + ',' + lon,
  });
  return (
    <section className="panel map-panel">
      <div className="panel-title">
        <MapPin />
        <h2>{location.name}</h2>
      </div>
      <iframe
        title={'Map of ' + location.name}
        loading="lazy"
        src={'https://www.openstreetmap.org/export/embed.html?' + params}
      />
      <div className="map-footer">
        <span>Location map · OpenStreetMap</span>
        <a
          href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=11/${lat}/${lon}`}
          target="_blank"
          rel="noreferrer"
        >
          Open larger map
        </a>
      </div>
    </section>
  );
}
export default function App() {
  const {
    weather,
    location,
    intelligence,
    airQuality,
    error,
    loading,
    source,
    loadWeather,
  } = useWeather();
  const [tab, setTab] = useState('Overview');
  const [dialog, setDialog] = useState(null);
  const [settings, setSettings] = useState(getSettings);
  const [favorites, setFavorites] = useState(getFavorites);
  const [systemReduced, setSystemReduced] = useState(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [toast, setToast] = useState('');
  const pendingCity = useRef(location);
  const unit = settings.units;
  const paused = settings.reducedEffects || systemReduced;
  const offset = weather.timezone.offsetSeconds || 0;
  const day = new Date(
    (weather.current.timestamp + offset) * 1000,
  ).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  const saved = favorites.some(
    (city) =>
      Math.abs(city.lat - location.lat) < 0.01 &&
      Math.abs(city.lon - location.lon) < 0.01,
  );
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setSystemReduced(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  useEffect(() => {
    const key = (e) => {
      if (
        !dialog &&
        (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) &&
        !['INPUT', 'TEXTAREA'].includes(e.target.tagName)
      ) {
        e.preventDefault();
        setDialog('search');
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [dialog]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(timer);
  }, [toast]);
  function updateSettings(change) {
    const updated = { ...settings, ...change };
    saveSettings(updated);
    setSettings(updated);
  }
  function selectCity(city) {
    pendingCity.current = city;
    setDialog(null);
    loadWeather(city);
    setToast('Loading weather for ' + (city.name || 'your location') + '…');
  }
  function toggleSaved() {
    setFavorites(
      saved
        ? removeFavorite(location.lat, location.lon)
        : addFavorite(location),
    );
    setToast(
      saved ? 'Location removed from saved places.' : location.name + ' saved.',
    );
  }
  const provider = weather.metadata?.provider;
  const hourCard = (
    <HourlyTimeline
      key={location.lat + ':' + weather.current.timestamp}
      hourly={weather.hourly}
      timezoneOffset={offset}
      unit={unit}
      currentTime={weather.current.timestamp}
    />
  );
  return (
    <div className={'app-shell' + (paused ? ' motion-off' : '')}>
      <header className="top-bar">
        <div className="header-inner">
          <button
            className="brand-button"
            onClick={() => setTab('Overview')}
            aria-label="Atmos AI overview"
          >
            <Brand />
          </button>
          <nav aria-label="Main navigation">
            {tabs.map(([label, Icon]) => (
              <button
                key={label}
                className={tab === label ? 'active' : ''}
                aria-current={tab === label ? 'page' : undefined}
                onClick={() => setTab(label)}
              >
                <Icon size={15} />
                {label}
              </button>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="search-launch"
              onClick={() => setDialog('search')}
              aria-label="Search locations"
            >
              <Search size={16} />
              <span>Search locations</span>
              <kbd>/</kbd>
            </button>
            <button
              className="icon-button settings-button"
              onClick={() => setDialog('settings')}
              aria-label="Preferences"
            >
              <SlidersHorizontal size={17} />
            </button>
          </div>
        </div>
      </header>
      <main className="dashboard">
        <div className="page-heading">
          <div>
            <h1>
              {tab === 'Overview'
                ? 'Weather overview'
                : tab === 'Forecast'
                  ? 'Forecast outlook'
                  : 'Weather map'}
            </h1>
          </div>
          <div className="heading-tools">
            <span className="date">
              <CalendarDays size={15} />
              {day}
            </span>
            <div className="unit-switch" aria-label="Measurement units">
              {['metric', 'imperial'].map((value) => (
                <button
                  key={value}
                  aria-pressed={value === unit}
                  onClick={() => updateSettings({ units: value })}
                >
                  {value === 'metric' ? '°C' : '°F'}
                </button>
              ))}
            </div>
          </div>
        </div>
        <WeatherAlerts alerts={weather.alerts} />
        {tab === 'Overview' && (
          <>
            <CurrentWeather
              weather={weather}
              location={location}
              source={source}
              unit={unit}
              saved={saved}
              onSave={toggleSaved}
              paused={paused}
              onPause={() =>
                systemReduced
                  ? setToast(
                      'Scene motion is disabled by your system preferences.',
                    )
                  : updateSettings({ reducedEffects: !settings.reducedEffects })
              }
            />
            <div className="main-grid">
              {hourCard}
              <SmartInsights
                paused={paused}
                intelligence={intelligence}
                weather={weather}
                unit={unit}
                reminders={settings.alerts}
              />
            </div>
            <WeatherDetails weather={weather} unit={unit} />
            {airQuality && (
              <Suspense fallback={null}>
                <AirQualityCard airQuality={airQuality} />
              </Suspense>
            )}
          </>
        )}
        {tab === 'Forecast' && (
          <div className="forecast-view">
            <div className="view-location">
              <MapPin size={15} />
              {location.name}
              <span>
                {source === 'live'
                  ? 'Latest forecast'
                  : source === 'sample'
                    ? 'Sample forecast'
                    : 'Saved forecast'}
              </span>
            </div>
            {hourCard}
            <DailyForecast
              daily={weather.daily}
              timezoneOffset={offset}
              unit={unit}
            />
          </div>
        )}
        {tab === 'Weather map' && (
          <Suspense fallback={<p>Loading map…</p>}>
            <LocationMap location={location} />
          </Suspense>
        )}
        <footer>
          <span>
            <i className="footer-dot" />
            {source === 'sample'
              ? 'Sample forecast'
              : source === 'saved'
                ? 'Saved forecast'
                : 'Weather observation'}{' '}
            · {formatTime(weather.current.timestamp, offset)} local
          </span>
          {error ? (
            <button
              onClick={() => loadWeather(pendingCity.current)}
              disabled={loading}
            >
              {loading ? 'Refreshing…' : 'Refresh live weather'}
            </button>
          ) : (
            <span>
              {loading ? (
                'Updating weather…'
              ) : provider === 'open-meteo' || provider === 'openmeteo' ? (
                <a href="https://open-meteo.com/">Weather data by Open-Meteo</a>
              ) : provider !== 'sample' ? (
                'Data from ' + provider
              ) : (
                'Atmos AI'
              )}
            </span>
          )}
        </footer>
      </main>
      {dialog === 'search' && (
        <LocationPicker
          favorites={favorites}
          onSelect={selectCity}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'settings' && (
        <SettingsPanel
          settings={settings}
          update={updateSettings}
          onClose={() => setDialog(null)}
        />
      )}
      {toast && !error && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
      {error &&
        (pendingCity.current.lat !== location.lat ||
          pendingCity.current.lon !== location.lon) && (
          <div className="toast" role="status">
            {error} Showing {location.name}.{' '}
            <button
              onClick={() => {
                pendingCity.current = location;
                setToast('');
                loadWeather(location);
              }}
            >
              Dismiss
            </button>
          </div>
        )}
    </div>
  );
}
