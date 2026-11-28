import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchWeatherOverview, reverseGeocode } from '../utils/api';
import { defaultCity, preview } from '../utils/previewWeather';

const cacheKey = 'atmos-last-overview-v2';
function initialOverview() {
  try {
    const saved = JSON.parse(localStorage.getItem(cacheKey));
    if (saved?.weather?.current && saved?.weather?.timezone && saved.location)
      return { ...saved, source: 'saved' };
  } catch {
    /* Storage can be disabled. */
  }
  return { ...preview, source: 'sample' };
}

export function useWeather() {
  const [overview, setOverview] = useState(initialOverview);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const request = useRef(0);
  const firstCity = useRef(overview.location || defaultCity);

  const loadWeather = useCallback(async (city) => {
    const id = ++request.current;
    setLoading(true);
    setError('');
    try {
      const data = await fetchWeatherOverview(city.lat, city.lon);
      if (!data?.weather?.current)
        throw new Error('Missing current conditions');
      let location = city;
      if (!city.name) {
        const geo = await reverseGeocode(city.lat, city.lon).catch(() => ({}));
        location = { ...city, ...geo, name: geo.name || 'Current location' };
      }
      if (id !== request.current) return;
      const result = { ...data, location };
      setOverview({
        ...result,
        source: data.weather.metadata?.stale ? 'saved' : 'live',
      });
      try {
        localStorage.setItem(cacheKey, JSON.stringify(result));
      } catch {
        /* Optional cache. */
      }
    } catch {
      if (id === request.current) {
        setOverview((previous) =>
          previous.source === 'live'
            ? { ...previous, source: 'saved' }
            : previous,
        );
        setError(
          `Live weather is unavailable for ${city.name || 'this location'}.`,
        );
      }
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    loadWeather(firstCity.current);
    return () => {
      request.current++;
    };
  }, [loadWeather]);
  return { ...overview, loading, error, loadWeather };
}
