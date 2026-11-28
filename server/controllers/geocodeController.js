const cache = require('../cache');
const http = require('../lib/http');

const API_KEY = process.env.OPENWEATHER_API_KEY;

/**
 * Geocode a city name to lat/lon using OpenWeather Geocoding API
 */
async function geocodeCity(query) {
  const cacheKey = `geo:${query.toLowerCase().trim()}`;
  return cache.getOrLoad(cacheKey, { ttlSeconds: 86400, staleSeconds: 604800 }, async () => {
  if (!API_KEY || API_KEY === 'your_openweather_api_key_here') {
    const { data } = await http.get('https://geocoding-api.open-meteo.com/v1/search', {
      params: { name: query.trim(), count: 6, language: 'en' },
    });
    return (data.results || []).map(place => ({
      name: place.name, country: place.country_code, state: place.admin1 || '',
      lat: place.latitude, lon: place.longitude,
    }));
  }
  const { data } = await http.get('https://api.openweathermap.org/geo/1.0/direct', {
    params: { q: query, limit: 5, appid: API_KEY },
    timeout: 8000,
  });

  if (!data || data.length === 0) {
    throw new Error(`No results found for "${query}"`);
  }

  const results = data.map((loc) => ({
    name: loc.name,
    country: loc.country,
    state: loc.state || '',
    lat: loc.lat,
    lon: loc.lon,
  }));

  return results;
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
