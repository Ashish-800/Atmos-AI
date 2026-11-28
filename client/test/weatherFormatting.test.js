import test from 'node:test';
import assert from 'node:assert/strict';
import { formatPressure, formatTemperature, formatVisibility, formatWind, toDisplayTemperature } from '../src/utils/weather.js';

test('formats canonical metric values in both unit systems', () => {
  assert.equal(formatTemperature(20, 'metric'), '20°C');
  assert.equal(formatTemperature(20, 'imperial'), '68°F');
  assert.equal(formatWind(10, 'metric'), '36 km/h');
  assert.equal(formatWind(10, 'imperial'), '22 mph');
  assert.equal(formatVisibility(10000, 'metric'), '10.0 km');
  assert.equal(formatVisibility(10000, 'imperial'), '6.2 mi');
  assert.equal(formatPressure(1013, 'imperial'), '29.91 inHg');
  assert.equal(toDisplayTemperature(20, 'imperial'), 68);
});
