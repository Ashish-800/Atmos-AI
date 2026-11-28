const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeOneCall, normalizeOpenWeatherFallback } = require('../domain/weather');

test('normalizes One Call weather as genuinely hourly data', () => {
  const result = normalizeOneCall({ lat: 1, lon: 2, timezone_offset: 0, current: { dt: 1, temp: 20 }, hourly: [{ dt: 2, temp: 21 }], daily: [{ dt: 3, temp: { min: 10, max: 22 } }], alerts: [] });
  assert.equal(result.units, 'metric');
  assert.equal(result.hourly.available, true);
  assert.equal(result.hourly.intervalHours, 1);
  assert.equal(result.daily.items.length, 1);
});

test('fallback data does not claim to be hourly or include invented UV', () => {
  const current = { dt: 1, timezone: 0, sys: {}, main: { temp: 20, feels_like: 19, pressure: 1000, humidity: 70 }, clouds: { all: 10 }, wind: { speed: 2 }, weather: [] };
  const forecast = { list: [{ dt: 3600, main: { temp: 18, humidity: 70 }, wind: { speed: 2 }, weather: [], pop: 0.2 }] };
  const result = normalizeOpenWeatherFallback(current, forecast, 1, 2);
  assert.equal(result.hourly.available, false);
  assert.equal(result.current.uvIndex, null);
  assert.equal(result.daily.items.length, 1);
});
