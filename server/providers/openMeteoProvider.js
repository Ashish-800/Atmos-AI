const http = require('../lib/http');
const { baseModel } = require('../domain/weather');

const conditions = [
  [[0], 'Clear sky', 800, '01'],
  [[1], 'Mostly clear', 801, '02'],
  [[2], 'Partly cloudy', 802, '02'],
  [[3], 'Overcast', 804, '04'],
  [[45, 48], 'Fog', 741, '50'],
  [[51, 53, 55], 'Drizzle', 300, '09'],
  [[56, 57, 66, 67], 'Freezing rain', 511, '10'],
  [[61, 63, 65], 'Rain', 500, '10'],
  [[71, 73, 75, 77, 85, 86], 'Snow', 600, '13'],
  [[80, 81, 82], 'Rain showers', 521, '09'],
  [[95, 96, 99], 'Thunderstorm', 200, '11'],
];

function describe(code, daylight) {
  const match = conditions.find(([codes]) => codes.includes(code));
  if (!match) return { condition: 'Unknown', conditionCode: null, icon: null };
  return { condition: match[1], conditionCode: match[2], icon: match[3] + (daylight === 0 ? 'n' : 'd') };
}

const common = [
  'temperature_2m', 'relative_humidity_2m', 'apparent_temperature', 'is_day',
  'weather_code', 'cloud_cover', 'wind_speed_10m', 'wind_direction_10m', 'wind_gusts_10m', 'precipitation',
];
const dailyFields = [
  'weather_code', 'temperature_2m_max', 'temperature_2m_min', 'sunrise', 'sunset',
  'uv_index_max', 'precipitation_probability_max', 'precipitation_sum', 'wind_speed_10m_max', 'wind_direction_10m_dominant',
];

function normalize(data, lat, lon) {
  const { current, hourly, daily } = data;
  const model = baseModel({ lat, lon, timezone: data.timezone, timezoneOffset: data.utc_offset_seconds, provider: 'open-meteo' });
  const rows = hourly.time.map((timestamp, index) => {
    const at = key => hourly[key]?.[index] ?? null;
    return {
      timestamp, temperature: at('temperature_2m'), feelsLike: at('apparent_temperature'),
      humidity: at('relative_humidity_2m'), cloudCover: at('cloud_cover'), uvIndex: at('uv_index'),
      dewPoint: at('dew_point_2m'), visibility: at('visibility'),
      wind: { speed: at('wind_speed_10m'), direction: at('wind_direction_10m'), gust: at('wind_gusts_10m') },
      precipitation: { probability: at('precipitation_probability'), amount: at('precipitation') },
      ...describe(at('weather_code'), at('is_day')),
    };
  });
  const hour = rows.findLast(row => row.timestamp <= current.time);
  model.current = {
    timestamp: current.time, temperature: current.temperature_2m, feelsLike: current.apparent_temperature,
    humidity: current.relative_humidity_2m, pressure: current.pressure_msl, cloudCover: current.cloud_cover,
    visibility: hour?.visibility ?? null, uvIndex: hour?.uvIndex ?? null, dewPoint: hour?.dewPoint ?? null,
    wind: { speed: current.wind_speed_10m, direction: current.wind_direction_10m, gust: current.wind_gusts_10m },
    precipitation: { probability: hour?.precipitation.probability ?? null, amount: current.precipitation },
    ...describe(current.weather_code, current.is_day),
  };
  const upcoming = rows.filter(row => row.timestamp > current.time - 3600).slice(0, 24);
  model.hourly = { available: upcoming.length > 0, intervalHours: 1, items: upcoming };
  const days = daily.time.map((date, index) => {
    const at = key => daily[key]?.[index] ?? null;
    return {
      date, minTemperature: at('temperature_2m_min'), maxTemperature: at('temperature_2m_max'),
      sunrise: at('sunrise'), sunset: at('sunset'), uvIndex: at('uv_index_max'), humidity: null,
      wind: { speed: at('wind_speed_10m_max'), direction: at('wind_direction_10m_dominant'), gust: null },
      precipitation: { probability: at('precipitation_probability_max'), amount: at('precipitation_sum') },
      ...describe(at('weather_code'), 1),
    };
  });
  model.daily = { available: days.length > 0, items: days };
  model.astronomy = { sunrise: days[0]?.sunrise ?? null, sunset: days[0]?.sunset ?? null };
  model.capabilities.hourlyForecast = { available: model.hourly.available };
  model.capabilities.dailyForecast = { available: model.daily.available };
  model.capabilities.uv = { available: model.current.uvIndex != null };
  model.capabilities.radar = { available: false };
  return model;
}

async function getWeather(lat, lon) {
  const { data } = await http.get('https://api.open-meteo.com/v1/forecast', {
    params: {
      latitude: lat, longitude: lon, timezone: 'auto', timeformat: 'unixtime', wind_speed_unit: 'ms', forecast_days: 7,
      current: [...common, 'pressure_msl'].join(','),
      hourly: [...common, 'uv_index', 'dew_point_2m', 'visibility', 'precipitation_probability'].join(','),
      daily: dailyFields.join(','),
    },
  });
  return normalize(data, lat, lon);
}
module.exports = { getWeather, normalize };
