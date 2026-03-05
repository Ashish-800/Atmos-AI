import { useState, useEffect, useCallback } from 'react';
import { fetchWeather, fetchAirQuality, reverseGeocode } from '../utils/api';

export function useWeather() {
  const [weather, setWeather] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadWeather = useCallback(async (lat, lon, cityName) => {
    setLoading(true);
    setError(null);
    try {
      const [weatherData, aqData] = await Promise.all([
        fetchWeather(lat, lon),
        fetchAirQuality(lat, lon).catch(() => null),
      ]);
      setWeather(weatherData);
      setAirQuality(aqData);

      if (cityName) {
        setLocation({ name: cityName, lat, lon });
      } else {
        try {
          const geo = await reverseGeocode(lat, lon);
          setLocation({ ...geo, lat, lon });
        } catch {
          setLocation({ name: 'Current Location', lat, lon });
        }
      }
    } catch (err) {
      setError(err.message || 'Failed to load weather data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Load weather for user's geolocation on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => loadWeather(pos.coords.latitude, pos.coords.longitude),
        () => {
          // Default to London if geolocation denied
          loadWeather(51.5074, -0.1278, 'London');
        },
        { timeout: 10000 }
      );
    } else {
      loadWeather(51.5074, -0.1278, 'London');
    }
  }, [loadWeather]);

  return { weather, airQuality, location, loading, error, loadWeather };
}
