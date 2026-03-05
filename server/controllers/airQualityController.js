const axios = require('axios');
const cache = require('../cache');

const WEATHERAPI_KEY = process.env.WEATHERAPI_KEY;
const OWM_KEY = process.env.WEATHER_API_KEY;

/**
 * Get air quality data — try WeatherAPI first, fall back to OpenWeather
 */
async function getAirQuality(lat, lon) {
  const cacheKey = `aqi:${lat}:${lon}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  try {
    if (WEATHERAPI_KEY) {
      const { data } = await axios.get('https://api.weatherapi.com/v1/current.json', {
        params: { key: WEATHERAPI_KEY, q: `${lat},${lon}`, aqi: 'yes' },
        timeout: 8000,
      });
      const aqi = data.current.air_quality;
      const result = {
        aqi: aqi['us-epa-index'],
        pm2_5: aqi.pm2_5,
        pm10: aqi.pm10,
        o3: aqi.o3,
        no2: aqi.no2,
        co: aqi.co,
        so2: aqi.so2,
        source: 'weatherapi',
      };
      await cache.set(cacheKey, result);
      return result;
    }
    throw new Error('No WeatherAPI key');
  } catch {
    // Fallback to OpenWeather Air Pollution API
    try {
      const { data } = await axios.get(
        'https://api.openweathermap.org/data/2.5/air_pollution',
        { params: { lat, lon, appid: OWM_KEY }, timeout: 8000 }
      );
      const comp = data.list[0].components;
      const result = {
        aqi: data.list[0].main.aqi,
        pm2_5: comp.pm2_5,
        pm10: comp.pm10,
        o3: comp.o3,
        no2: comp.no2,
        co: comp.co,
        so2: comp.so2,
        source: 'openweather',
      };
      await cache.set(cacheKey, result);
      return result;
    } catch (err) {
      throw new Error('Air quality data unavailable: ' + err.message);
    }
  }
}

module.exports = { getAirQuality };
