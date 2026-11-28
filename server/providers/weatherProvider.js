const openWeather = require('./openWeatherProvider');
const weatherApi = require('./weatherApiProvider');
const openMeteo = require('./openMeteoProvider');
const { providerError } = require('../lib/errors');

async function getWeather(lat, lon) {
  try {
    return await openMeteo.getWeather(lat, lon);
  } catch (error) {
    for (const provider of [openWeather, weatherApi]) {
      if (!provider.configured()) continue;
      try {
        return await provider.getWeather(lat, lon);
      } catch {
        // Try the next configured provider before reporting the primary error.
      }
    }
    throw providerError(error);
  }
}

module.exports = { getWeather };
