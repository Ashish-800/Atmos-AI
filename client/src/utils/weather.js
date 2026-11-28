/** Canonical weather formatting. API values are normalized to metric units. */
export const UNIT_SYSTEMS = {
  metric: { temperature: '°C', speed: 'km/h', distance: 'km', precipitation: 'mm', pressure: 'hPa' },
  imperial: { temperature: '°F', speed: 'mph', distance: 'mi', precipitation: 'in', pressure: 'inHg' },
};

const celsiusToFahrenheit = (value) => (value * 9) / 5 + 32;
const kmToMiles = (value) => value * 0.621371;
const kmhToMph = (value) => value * 0.621371;
const mmToInches = (value) => value / 25.4;
const hPaToInHg = (value) => value * 0.0295299830714;

export function formatTemperature(celsius, unit = 'metric', showUnit = true) {
  if (celsius == null) return '—';
  const value = toDisplayTemperature(celsius, unit);
  return `${Math.round(value)}${showUnit ? UNIT_SYSTEMS[unit].temperature : ''}`;
}

export function toDisplayTemperature(celsius, unit = 'metric') {
  return unit === 'imperial' ? celsiusToFahrenheit(celsius) : celsius;
}

export function formatWind(metersPerSecond, unit = 'metric') {
  if (metersPerSecond == null) return '—';
  const kmh = metersPerSecond * 3.6;
  const value = unit === 'imperial' ? kmhToMph(kmh) : kmh;
  return `${Math.round(value)} ${UNIT_SYSTEMS[unit].speed}`;
}

export function formatVisibility(meters, unit = 'metric') {
  if (meters == null) return '—';
  const km = meters / 1000;
  const value = unit === 'imperial' ? kmToMiles(km) : km;
  return `${value.toFixed(1)} ${UNIT_SYSTEMS[unit].distance}`;
}

export function formatPrecipitation(millimeters, unit = 'metric') {
  if (millimeters == null) return '—';
  const value = unit === 'imperial' ? mmToInches(millimeters) : millimeters;
  return `${value.toFixed(unit === 'imperial' ? 2 : 1)} ${UNIT_SYSTEMS[unit].precipitation}`;
}

export function formatPressure(hPa, unit = 'metric') {
  if (hPa == null) return '—';
  const value = unit === 'imperial' ? hPaToInHg(hPa) : hPa;
  return unit === 'imperial' ? `${value.toFixed(2)} inHg` : `${Math.round(value)} hPa`;
}

export function getWeatherIconUrl(iconCode, size = 2) {
  return `https://openweathermap.org/img/wn/${iconCode}@${size}x.png`;
}

export function getWindDirection(deg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round((deg || 0) / 22.5) % 16];
}

export function formatTime(unix, timezoneOffset = 0) {
  if (unix == null) return '—';
  return new Date((unix + timezoneOffset) * 1000).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' });
}

export function formatHour(unix, timezoneOffset = 0) {
  const hours = new Date((unix + timezoneOffset) * 1000).getUTCHours();
  return `${hours % 12 || 12}${hours >= 12 ? 'PM' : 'AM'}`;
}

export function formatDay(unix, timezoneOffset = 0) {
  return new Date((unix + timezoneOffset) * 1000).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
}

export function getSunProgress(currentTime, sunrise, sunset) {
  if (!sunrise || !sunset || currentTime == null) return 0;
  if (currentTime < sunrise) return 0;
  if (currentTime > sunset) return 1;
  return (currentTime - sunrise) / (sunset - sunrise);
}

export function getAQIInfo(aqi) {
  const levels = [
    { max: 1, label: 'Good', color: '#22c55e', bg: 'rgba(34,197,94,0.15)' }, { max: 2, label: 'Fair', color: '#eab308', bg: 'rgba(234,179,8,0.15)' },
    { max: 3, label: 'Moderate', color: '#f97316', bg: 'rgba(249,115,22,0.15)' }, { max: 4, label: 'Poor', color: '#ef4444', bg: 'rgba(239,68,68,0.15)' },
    { max: 5, label: 'Very Poor', color: '#a855f7', bg: 'rgba(168,85,247,0.15)' },
  ];
  return levels.find((level) => aqi <= level.max) || levels.at(-1);
}

export function getUVInfo(uvi) {
  if (uvi == null) return { label: 'Unavailable', color: '#94a3b8' };
  if (uvi <= 2) return { label: 'Low', color: '#22c55e' };
  if (uvi <= 5) return { label: 'Moderate', color: '#eab308' };
  if (uvi <= 7) return { label: 'High', color: '#f97316' };
  if (uvi <= 10) return { label: 'Very High', color: '#ef4444' };
  return { label: 'Extreme', color: '#a855f7' };
}

export function isDaytime(current, sunrise, sunset) {
  return current >= sunrise && current <= sunset;
}
