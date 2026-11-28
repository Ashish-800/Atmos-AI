const cache = require('../cache');
const http = require('../lib/http');
const openWeather = require('../providers/openWeatherProvider');

const API_KEY = process.env.OPENWEATHER_API_KEY;

/**
 * Search Open-Meteo for a city, with OpenWeather as an outage fallback.
 */
async function geocodeCity(query) {
  const cacheKey = `geo:${query.toLowerCase().trim()}`;
  return cache.getOrLoad(cacheKey, { ttlSeconds: 86400, staleSeconds: 604800 }, async () => {
    try {
      const { data } = await http.get('https://geocoding-api.open-meteo.com/v1/search', {
        params: { name: query.trim(), count: 6, language: 'en' },
      });
      return (data.results || []).map(place => ({
        name: place.name, country: place.country_code, state: place.admin1 || '',
        lat: place.latitude, lon: place.longitude,
      }));
    } catch (error) {
      if (!openWeather.configured()) throw error;
      const { data } = await http.get('https://api.openweathermap.org/geo/1.0/direct', {
        params: { q: query, limit: 5, appid: API_KEY },
      });
      return data.map(place => ({
        name: place.name, country: place.country, state: place.state || '',
        lat: place.lat, lon: place.lon,
      }));
    }
  });
}

/**
 * Reverse geocode lat/lon to city name
 */
async function reverseGeocode(lat, lon) {
  if (!API_KEY || API_KEY === 'your_openweather_api_key_here') {
    return { name: 'Current location', country: '', state: '' };
  }
  const cacheKey = `rgeo:${lat}:${lon}`;
  return cache.getOrLoad(cacheKey, { ttlSeconds: 86400, staleSeconds: 604800 }, async () => {
  const { data } = await http.get('https://api.openweathermap.org/geo/1.0/reverse', {
    params: { lat, lon, limit: 1, appid: API_KEY },
    timeout: 8000,
  });

  const result = data[0]
    ? { name: data[0].name, country: data[0].country, state: data[0].state || '' }
    : { name: 'Unknown', country: '', state: '' };

  return result;
  });
}

module.exports = { geocodeCity, reverseGeocode };
