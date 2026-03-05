const axios = require('axios');
const cache = require('../cache');

const API_KEY = process.env.WEATHER_API_KEY;

/**
 * Geocode a city name to lat/lon using OpenWeather Geocoding API
 */
async function geocodeCity(query) {
  const cacheKey = `geo:${query.toLowerCase().trim()}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const { data } = await axios.get('https://api.openweathermap.org/geo/1.0/direct', {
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

  await cache.set(cacheKey, results);
  return results;
}

/**
 * Reverse geocode lat/lon to city name
 */
async function reverseGeocode(lat, lon) {
  const cacheKey = `rgeo:${lat}:${lon}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  const { data } = await axios.get('https://api.openweathermap.org/geo/1.0/reverse', {
    params: { lat, lon, limit: 1, appid: API_KEY },
    timeout: 8000,
  });

  const result = data[0]
    ? { name: data[0].name, country: data[0].country, state: data[0].state || '' }
    : { name: 'Unknown', country: '', state: '' };

  await cache.set(cacheKey, result);
  return result;
}

module.exports = { geocodeCity, reverseGeocode };
