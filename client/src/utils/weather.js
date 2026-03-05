/**
 * Weather utility functions
 */

// Map OpenWeather icon codes to condition categories
export function getConditionCategory(iconCode) {
  if (!iconCode) return 'clear';
  const code = iconCode.replace('n', 'd'); // normalize night codes
  const map = {
    '01d': 'clear',
    '02d': 'partly-cloudy',
    '03d': 'cloudy',
    '04d': 'overcast',
    '09d': 'drizzle',
    '10d': 'rain',
    '11d': 'thunderstorm',
    '13d': 'snow',
    '50d': 'mist',
  };
  return map[code] || 'clear';
}

// Get weather icon URL from OpenWeather
export function getWeatherIconUrl(iconCode, size = 2) {
  return `https://openweathermap.org/img/wn/${iconCode}@${size}x.png`;
}

// Format temperature
export function formatTemp(temp, showUnit = true) {
  const rounded = Math.round(temp);
  return showUnit ? `${rounded}°` : `${rounded}`;
}

// Format wind speed
export function formatWind(speed, unit = 'metric') {
  if (unit === 'imperial') return `${Math.round(speed)} mph`;
  return `${Math.round(speed * 3.6)} km/h`;
}

// Get wind direction label
export function getWindDirection(deg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(deg / 22.5) % 16];
}

// Format time from Unix timestamp
export function formatTime(unix, timezoneOffset = 0) {
  const date = new Date((unix + timezoneOffset) * 1000);
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });
}

// Format hour label
export function formatHour(unix, timezoneOffset = 0) {
  const date = new Date((unix + timezoneOffset) * 1000);
  const hours = date.getUTCHours();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h = hours % 12 || 12;
  return `${h}${ampm}`;
}

// Format day abbreviation
export function formatDay(unix) {
  return new Date(unix * 1000).toLocaleDateString('en-US', { weekday: 'short' });
}

// Format full date
export function formatDate(unix) {
  return new Date(unix * 1000).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

// Calculate sun progress (0 to 1)
export function getSunProgress(currentTime, sunrise, sunset) {
  if (currentTime < sunrise) return 0;
  if (currentTime > sunset) return 1;
  return (currentTime - sunrise) / (sunset - sunrise);
}

// Get AQI label and color
export function getAQIInfo(aqi) {
  const levels = [
    { max: 1, label: 'Good', color: '#22c55e', bg: 'rgba(34,197,94,0.15)' },
    { max: 2, label: 'Fair', color: '#eab308', bg: 'rgba(234,179,8,0.15)' },
    { max: 3, label: 'Moderate', color: '#f97316', bg: 'rgba(249,115,22,0.15)' },
    { max: 4, label: 'Poor', color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
    { max: 5, label: 'Very Poor', color: '#a855f7', bg: 'rgba(168,85,247,0.15)' },
  ];
  return levels.find((l) => aqi <= l.max) || levels[levels.length - 1];
}

// UV Index info
export function getUVInfo(uvi) {
  if (uvi <= 2) return { label: 'Low', color: '#22c55e' };
  if (uvi <= 5) return { label: 'Moderate', color: '#eab308' };
  if (uvi <= 7) return { label: 'High', color: '#f97316' };
  if (uvi <= 10) return { label: 'Very High', color: '#ef4444' };
  return { label: 'Extreme', color: '#a855f7' };
}

// Check if it's currently daytime
export function isDaytime(current, sunrise, sunset) {
  return current >= sunrise && current <= sunset;
}

// Get sky gradient colors based on time/weather
export function getSkyColors(current, sunrise, sunset, weatherId) {
  const isDay = isDaytime(current, sunrise, sunset);
  const isStormy = weatherId >= 200 && weatherId < 300;
  const isRainy = weatherId >= 300 && weatherId < 600;
  const isCloudy = weatherId >= 801;

  if (isStormy) return ['#1a1a2e', '#16213e', '#0f3460'];
  if (isRainy) return ['#2d3436', '#636e72', '#b2bec3'];

  if (!isDay) return ['#0a0e1a', '#0f172a', '#1e1b4b'];

  // Dawn/dusk calculation
  const sunProgress = getSunProgress(current, sunrise, sunset);

  if (sunProgress < 0.1 || sunProgress > 0.9) {
    // Golden hour
    return ['#1a1a2e', '#e94560', '#f4a261'];
  }

  if (isCloudy) return ['#334155', '#475569', '#64748b'];

  // Clear day
  return ['#0369a1', '#0284c7', '#38bdf8'];
}
