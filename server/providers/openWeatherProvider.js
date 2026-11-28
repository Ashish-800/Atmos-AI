const http = require('../lib/http');
const { normalizeOneCall, normalizeOpenWeatherFallback } = require('../domain/weather');

const key = () => process.env.OPENWEATHER_API_KEY;
const oneCallUrl = 'https://api.openweathermap.org/data/3.0/onecall';
const standardUrl = 'https://api.openweathermap.org/data/2.5';

function configured() { return Boolean(key() && key() !== 'your_openweather_api_key_here'); }

async function getWeather(lat, lon) {
  try {
    const { data } = await http.get(oneCallUrl, { params: { lat, lon, units: 'metric', appid: key(), exclude: 'minutely' } });
    return normalizeOneCall(data);
  } catch {
    const [current, forecast] = await Promise.all([
      http.get(`${standardUrl}/weather`, { params: { lat, lon, units: 'metric', appid: key() } }),
      http.get(`${standardUrl}/forecast`, { params: { lat, lon, units: 'metric', appid: key() } }),
    ]);
    return normalizeOpenWeatherFallback(current.data, forecast.data, lat, lon);
  }
}

module.exports = { name: 'openweather', configured, getWeather };
