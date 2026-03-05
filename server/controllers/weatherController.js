const axios = require('axios');
const cache = require('../cache');

const API_KEY = process.env.WEATHER_API_KEY;
const BASE = 'https://api.openweathermap.org/data/2.5';
const ONE_CALL_BASE = 'https://api.openweathermap.org/data/3.0';

/**
 * Get current weather + hourly + daily via One Call 3.0
 * Falls back to free-tier endpoints if One Call fails
 */
async function getWeather(lat, lon, units = 'metric') {
  const cacheKey = `weather:${lat}:${lon}:${units}`;
  const cached = await cache.get(cacheKey);
  if (cached) return cached;

  try {
    // Try One Call 3.0 first
    const { data } = await axios.get(`${ONE_CALL_BASE}/onecall`, {
      params: { lat, lon, units, appid: API_KEY, exclude: 'minutely' },
      timeout: 8000,
    });
    await cache.set(cacheKey, data);
    return data;
  } catch (err) {
    console.warn('One Call API failed, using free-tier fallback:', err.message);
    return getWeatherFallback(lat, lon, units, cacheKey);
  }
}

/**
 * Free-tier fallback: combine current + 5-day/3h forecast
 */
async function getWeatherFallback(lat, lon, units, cacheKey) {
  try {
  const [currentRes, forecastRes] = await Promise.all([
    axios.get(`${BASE}/weather`, {
      params: { lat, lon, units, appid: API_KEY },
      timeout: 8000,
    }),
    axios.get(`${BASE}/forecast`, {
      params: { lat, lon, units, appid: API_KEY },
      timeout: 8000,
    }),
  ]);

  const current = currentRes.data;
  const forecast = forecastRes.data;

  // Transform into One Call-like shape
  const result = {
    lat,
    lon,
    timezone: `UTC${current.timezone >= 0 ? '+' : ''}${current.timezone / 3600}`,
    timezone_offset: current.timezone,
    current: {
      dt: current.dt,
      sunrise: current.sys.sunrise,
      sunset: current.sys.sunset,
      temp: current.main.temp,
      feels_like: current.main.feels_like,
      pressure: current.main.pressure,
      humidity: current.main.humidity,
      dew_point: current.main.temp - ((100 - current.main.humidity) / 5),
      uvi: 0,
      clouds: current.clouds.all,
      visibility: current.visibility,
      wind_speed: current.wind.speed,
      wind_deg: current.wind.deg,
      wind_gust: current.wind.gust || 0,
      weather: current.weather,
    },
    hourly: forecast.list.slice(0, 24).map((item) => ({
      dt: item.dt,
      temp: item.main.temp,
      feels_like: item.main.feels_like,
      pressure: item.main.pressure,
      humidity: item.main.humidity,
      clouds: item.clouds.all,
      visibility: item.visibility,
      wind_speed: item.wind.speed,
      wind_deg: item.wind.deg,
      weather: item.weather,
      pop: item.pop || 0,
    })),
    daily: buildDailyFromForecast(forecast.list),
    alerts: [],
    _fallback: true,
  };

  await cache.set(cacheKey, result);
  return result;
  } catch (err) {
    if (err.response?.status === 401) {
      const error = new Error('Invalid OpenWeatherMap API key. Please check your WEATHER_API_KEY in .env — new keys can take up to 2 hours to activate.');
      error.status = 401;
      throw error;
    }
    throw err;
  }
}

/**
 * Build daily summary from 3-hour forecast data
 */
function buildDailyFromForecast(list) {
  const days = {};
  list.forEach((item) => {
    const date = new Date(item.dt * 1000).toISOString().split('T')[0];
    if (!days[date]) {
      days[date] = {
        dt: item.dt,
        temps: [],
        weather: item.weather,
        humidity: [],
        wind: [],
        pop: [],
      };
    }
    days[date].temps.push(item.main.temp);
    days[date].humidity.push(item.main.humidity);
    days[date].wind.push(item.wind.speed);
    days[date].pop.push(item.pop || 0);
  });

  return Object.values(days).map((day) => ({
    dt: day.dt,
    temp: {
      min: Math.min(...day.temps),
      max: Math.max(...day.temps),
      day: day.temps.reduce((a, b) => a + b, 0) / day.temps.length,
    },
    weather: day.weather,
    humidity: Math.round(day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length),
    wind_speed: Math.max(...day.wind),
    pop: Math.max(...day.pop),
    uvi: 0,
  }));
}

module.exports = { getWeather };
