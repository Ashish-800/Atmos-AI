import { useEffect, useRef, useState, memo } from 'react';

const MAPBOX_STYLE = 'mapbox://styles/mapbox/dark-v11';
const OWM_KEY = import.meta.env.VITE_OWM_KEY || '';

function WeatherMap({ lat, lon, mapboxToken }) {
  const mapContainerRef = useRef(null);
  const mapRef = useRef(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [radarVisible, setRadarVisible] = useState(false);
  const [windVisible, setWindVisible] = useState(false);

  useEffect(() => {
    if (!mapboxToken || mapRef.current) return;

    let cancelled = false;

    // Dynamic import for code splitting
    import('mapbox-gl').then((mapboxgl) => {
      if (cancelled) return;

      mapboxgl.default.accessToken = mapboxToken;

      const map = new mapboxgl.default.Map({
        container: mapContainerRef.current,
        style: MAPBOX_STYLE,
        center: [lon, lat],
        zoom: 7,
        attributionControl: false,
        pitchWithRotate: false,
      });

      map.addControl(new mapboxgl.default.NavigationControl({ showCompass: false }), 'top-right');

      map.on('load', () => {
        if (cancelled) return;
        setMapLoaded(true);

        // Add precipitation radar layer (OpenWeatherMap tile layer)
        map.addSource('owm-precipitation', {
          type: 'raster',
          tiles: [
            `https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${OWM_KEY}`,
          ],
          tileSize: 256,
        });

        map.addLayer({
          id: 'precipitation-layer',
          type: 'raster',
          source: 'owm-precipitation',
          paint: { 'raster-opacity': 0 },
          layout: { visibility: 'none' },
        });

        // Add wind layer
        map.addSource('owm-wind', {
          type: 'raster',
          tiles: [
            `https://tile.openweathermap.org/map/wind_new/{z}/{x}/{y}.png?appid=${OWM_KEY}`,
          ],
          tileSize: 256,
        });

        map.addLayer({
          id: 'wind-layer',
          type: 'raster',
          source: 'owm-wind',
          paint: { 'raster-opacity': 0 },
          layout: { visibility: 'none' },
        });

        // Marker
        new mapboxgl.default.Marker({
          color: '#3391ff',
        })
          .setLngLat([lon, lat])
          .addTo(map);
      });

      mapRef.current = map;
    });

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [mapboxToken]); // eslint-disable-line

  // Update center when coords change
  useEffect(() => {
    if (mapRef.current && mapLoaded) {
      mapRef.current.flyTo({ center: [lon, lat], zoom: 7, duration: 1500 });
    }
  }, [lat, lon, mapLoaded]);

  // Toggle radar
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const vis = radarVisible ? 'visible' : 'none';
    if (map.getLayer('precipitation-layer')) {
      map.setLayoutProperty('precipitation-layer', 'visibility', vis);
      map.setPaintProperty('precipitation-layer', 'raster-opacity', radarVisible ? 0.7 : 0);
    }
  }, [radarVisible, mapLoaded]);

  // Toggle wind
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    const vis = windVisible ? 'visible' : 'none';
    if (map.getLayer('wind-layer')) {
      map.setLayoutProperty('wind-layer', 'visibility', vis);
      map.setPaintProperty('wind-layer', 'raster-opacity', windVisible ? 0.6 : 0);
    }
  }, [windVisible, mapLoaded]);

  if (!mapboxToken) {
    return (
      <div className="glass-card p-5 animate-slide-up">
        <h3 className="text-white/60 text-sm font-medium tracking-wide uppercase mb-3">
          Interactive Map
        </h3>
        <div className="h-64 flex items-center justify-center text-white/30 text-sm">
          Add MAPBOX_TOKEN to .env to enable the interactive map
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden animate-slide-up">
      <div className="flex items-center justify-between px-5 py-3">
        <h3 className="text-white/60 text-sm font-medium tracking-wide uppercase">
          Interactive Map
        </h3>
        <div className="flex gap-2">
          <ToggleButton
            active={radarVisible}
            onClick={() => setRadarVisible((v) => !v)}
            label="Radar"
          />
          <ToggleButton
            active={windVisible}
            onClick={() => setWindVisible((v) => !v)}
            label="Wind"
          />
        </div>
      </div>
      <div ref={mapContainerRef} className="h-72 md:h-96 w-full" />
    </div>
  );
}

function ToggleButton({ active, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
        active
          ? 'bg-atmos-500/30 border-atmos-400/50 text-atmos-300'
          : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
      }`}
    >
      {label}
    </button>
  );
}

export default memo(WeatherMap);
