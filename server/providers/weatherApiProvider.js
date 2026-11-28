const http = require('../lib/http');
const { baseModel } = require('../domain/weather');

const key = () => process.env.WEATHERAPI_KEY;
function configured() { return Boolean(key() && key() !== 'your_weatherapi_key_here'); }

function mapCondition(source = {}) { return { condition: source.text || 'Unknown', conditionCode: source.code ?? null, icon: source.icon || null }; }

async function getWeather(lat, lon) {
  const { data } = await http.get('https://api.weatherapi.com/v1/forecast.json', { params: { key: key(), q: `${lat},${lon}`, days: 3, aqi: 'no', alerts: 'yes' } });
  const model = baseModel({ lat, lon, timezone: data.location.tz_id, timezoneOffset: data.location.localtime_epoch - Math.floor(Date.now() / 1000), provider: 'weatherapi', fallbackUsed: true });
  const current = data.current;
  model.current = { timestamp: data.location.localtime_epoch, temperature: current.temp_c, feelsLike: current.feelslike_c, ...mapCondition(current.condition), humidity: current.humidity, pressure: current.pressure_mb, visibility: current.vis_km == null ? null : current.vis_km * 1000, wind: { speed: current.wind_kph / 3.6, direction: current.wind_degree, gust: current.gust_kph / 3.6 }, precipitation: { probability: null, amount: current.precip_mm ?? null }, cloudCover: current.cloud, uvIndex: current.uv ?? null, dewPoint: null };
  const hours = (data.forecast?.forecastday || []).flatMap((day) => day.hour || []).map((hour) => ({ timestamp: hour.time_epoch, temperature: hour.temp_c, feelsLike: hour.feelslike_c, ...mapCondition(hour.condition), precipitation: { probability: hour.chance_of_rain == null ? null : Number(hour.chance_of_rain), amount: hour.precip_mm ?? null }, wind: { speed: hour.wind_kph / 3.6, direction: hour.wind_degree, gust: hour.gust_kph / 3.6 }, humidity: hour.humidity, cloudCover: hour.cloud, uvIndex: hour.uv ?? null }));
  model.hourly = { available: hours.length > 0, intervalHours: 1, items: hours };
  model.daily = { available: Boolean(data.forecast?.forecastday?.length), items: (data.forecast?.forecastday || []).map((day) => ({ date: day.date_epoch, minTemperature: day.day.mintemp_c, maxTemperature: day.day.maxtemp_c, ...mapCondition(day.day.condition), precipitation: { probability: day.day.daily_chance_of_rain == null ? null : Number(day.day.daily_chance_of_rain), amount: day.day.totalprecip_mm ?? null }, wind: { speed: day.day.maxwind_kph / 3.6, direction: null, gust: null }, humidity: day.day.avghumidity, sunrise: null, sunset: null, uvIndex: day.day.uv ?? null })) };
  model.alerts = (data.alerts?.alert || []).map((alert) => ({ title: alert.headline || 'Weather alert', severity: alert.severity || 'unknown', start: alert.effective ? Date.parse(alert.effective) / 1000 : null, end: alert.expires ? Date.parse(alert.expires) / 1000 : null, description: alert.desc || '', source: alert.areas || 'WeatherAPI' }));
  model.capabilities.hourlyForecast = { available: model.hourly.available };
  model.capabilities.dailyForecast = { available: model.daily.available };
  model.capabilities.uv = { available: model.current.uvIndex != null };
  model.capabilities.alerts = { available: true };
  return model;
}

module.exports = { name: 'weatherapi', configured, getWeather };
