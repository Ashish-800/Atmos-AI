const capability = (available, reason, extra = {}) => ({ available, ...(reason ? { reason } : {}), ...extra });

function condition(weather = []) {
  const item = weather[0] || {};
  return { condition: item.description || 'Unknown', conditionCode: item.id ?? null, icon: item.icon || null };
}

function wind(source = {}) { return { speed: source.wind_speed ?? source.speed ?? null, direction: source.wind_deg ?? source.deg ?? null, gust: source.wind_gust ?? source.gust ?? null }; }
function precipitation(source = {}) { return { probability: source.pop == null ? null : Math.round(source.pop * 100), amount: source.rain?.['1h'] ?? source.rain?.['3h'] ?? source.snow?.['1h'] ?? null }; }

function currentFromOpenWeather(source = {}) {
  return {
    timestamp: source.dt ?? null, temperature: source.temp ?? null, feelsLike: source.feels_like ?? null,
    ...condition(source.weather), humidity: source.humidity ?? null, pressure: source.pressure ?? null,
    visibility: source.visibility ?? null, wind: wind(source), precipitation: precipitation(source),
    cloudCover: source.clouds ?? null, uvIndex: source.uvi ?? null, dewPoint: source.dew_point ?? null,
  };
}

function hourlyFromOpenWeather(source = {}) {
  return { timestamp: source.dt ?? null, temperature: source.temp ?? null, feelsLike: source.feels_like ?? null, ...condition(source.weather), precipitation: precipitation(source), wind: wind(source), humidity: source.humidity ?? null, cloudCover: source.clouds ?? null, uvIndex: source.uvi ?? null };
}

function dailyFromOpenWeather(source = {}) {
  return {
    date: source.dt ?? null, minTemperature: source.temp?.min ?? null, maxTemperature: source.temp?.max ?? null,
    ...condition(source.weather), precipitation: precipitation(source), wind: wind(source), humidity: source.humidity ?? null,
    sunrise: source.sunrise ?? null, sunset: source.sunset ?? null, uvIndex: source.uvi ?? null,
  };
}

function baseModel({ lat, lon, timezone = 'UTC', timezoneOffset = 0, provider, fallbackUsed = false }) {
  return {
    location: { latitude: lat, longitude: lon }, timezone: { name: timezone, offsetSeconds: timezoneOffset }, units: 'metric',
    current: null, hourly: { available: false, intervalHours: null, items: [] }, daily: { available: false, items: [] }, airQuality: null,
    alerts: [], astronomy: { sunrise: null, sunset: null }, historical: { available: false, reason: 'Historical comparison is not configured.' },
    capabilities: { hourlyForecast: capability(false), dailyForecast: capability(false), uv: capability(false), alerts: capability(false), airQuality: capability(false), radar: capability(true), lightning: capability(false, 'Lightning data is not configured.'), historicalWeather: capability(false, 'Historical weather is not configured.') },
    metadata: { provider, fallbackUsed, fetchedAt: Date.now(), expiresAt: null, cached: false, stale: false },
  };
}

function normalizeOneCall(data) {
  const model = baseModel({ lat: data.lat, lon: data.lon, timezone: data.timezone, timezoneOffset: data.timezone_offset, provider: 'openweather' });
  model.current = currentFromOpenWeather(data.current);
  model.hourly = { available: Array.isArray(data.hourly) && data.hourly.length > 0, intervalHours: 1, items: (data.hourly || []).map(hourlyFromOpenWeather) };
  model.daily = { available: Array.isArray(data.daily) && data.daily.length > 0, items: (data.daily || []).map(dailyFromOpenWeather) };
  model.alerts = (data.alerts || []).map((alert) => ({ title: alert.event || 'Weather alert', severity: alert.tags?.[0] || 'unknown', start: alert.start ?? null, end: alert.end ?? null, description: alert.description || '', source: alert.sender_name || 'OpenWeather' }));
  model.astronomy = { sunrise: model.current?.timestamp ? data.current.sunrise ?? null : null, sunset: model.current?.timestamp ? data.current.sunset ?? null : null };
  model.capabilities.hourlyForecast = capability(model.hourly.available, model.hourly.available ? null : 'Hourly forecast data is unavailable.');
  model.capabilities.dailyForecast = capability(model.daily.available, model.daily.available ? null : 'Daily forecast data is unavailable.');
  model.capabilities.uv = capability(model.current?.uvIndex != null);
  model.capabilities.alerts = capability(Array.isArray(data.alerts));
  return model;
}

function buildDailyFromThreeHourly(list = []) {
  const days = new Map();
  for (const item of list) {
    const key = new Date(item.dt * 1000).toISOString().slice(0, 10);
    const day = days.get(key) || { date: item.dt, temps: [], humidity: [], wind: [], pop: [], rain: [], weather: item.weather || [] };
    day.temps.push(item.main.temp); day.humidity.push(item.main.humidity); day.wind.push(item.wind.speed); day.pop.push(item.pop || 0); day.rain.push(item.rain?.['3h'] ?? 0); days.set(key, day);
  }
  return [...days.values()].map((day) => ({ date: day.date, minTemperature: Math.min(...day.temps), maxTemperature: Math.max(...day.temps), ...condition(day.weather), precipitation: { probability: Math.round(Math.max(...day.pop) * 100), amount: day.rain.some((value) => value > 0) ? day.rain.reduce((sum, value) => sum + value, 0) : null }, wind: { speed: Math.max(...day.wind), direction: null, gust: null }, humidity: Math.round(day.humidity.reduce((sum, value) => sum + value, 0) / day.humidity.length), sunrise: null, sunset: null, uvIndex: null }));
}

function normalizeOpenWeatherFallback(current, forecast, lat, lon) {
  const model = baseModel({ lat, lon, timezone: `UTC${current.timezone >= 0 ? '+' : ''}${current.timezone / 3600}`, timezoneOffset: current.timezone || 0, provider: 'openweather', fallbackUsed: true });
  model.current = currentFromOpenWeather({ dt: current.dt, sunrise: current.sys?.sunrise, sunset: current.sys?.sunset, temp: current.main?.temp, feels_like: current.main?.feels_like, pressure: current.main?.pressure, humidity: current.main?.humidity, clouds: current.clouds?.all, visibility: current.visibility, wind_speed: current.wind?.speed, wind_deg: current.wind?.deg, wind_gust: current.wind?.gust, weather: current.weather });
  model.astronomy = { sunrise: current.sys?.sunrise ?? null, sunset: current.sys?.sunset ?? null };
  const dailyItems = buildDailyFromThreeHourly(forecast.list || []);
  model.daily = { available: dailyItems.length > 0, derived: true, items: dailyItems };
  model.capabilities.hourlyForecast = capability(false, 'This provider plan supplies 3-hour intervals, not hourly forecasts.');
  model.capabilities.dailyForecast = capability(dailyItems.length > 0, dailyItems.length ? null : 'Daily forecast data is unavailable.', { derived: true });
  model.capabilities.uv = capability(false, 'UV data is unavailable from this response.');
  model.capabilities.alerts = capability(false, 'Weather alerts are unavailable from this response.');
  return model;
}

module.exports = { normalizeOneCall, normalizeOpenWeatherFallback, buildDailyFromThreeHourly, baseModel };
