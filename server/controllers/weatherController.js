const cache = require('../cache');
const weatherProvider = require('../providers/weatherProvider');
const { getAirQuality } = require('./airQualityController');
const { buildIntelligence } = require('../domain/intelligence');

const WEATHER_POLICY = { ttlSeconds: 300, staleSeconds: 1800 };

async function getWeather(lat, lon) {
  return cache.getOrLoad(`weather:${lat}:${lon}`, WEATHER_POLICY, () => weatherProvider.getWeather(lat, lon));
}

async function getOverview(lat, lon) {
  const [weather, airQuality] = await Promise.all([
    getWeather(lat, lon),
    getAirQuality(lat, lon).catch(() => null),
  ]);
  const intelligence = buildIntelligence(weather, airQuality);
  return { weather, airQuality, intelligence, metadata: weather.metadata, capabilities: { ...weather.capabilities, airQuality: { available: Boolean(airQuality) } } };
}

module.exports = { getWeather, getOverview };
