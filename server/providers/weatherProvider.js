const openWeather = require('./openWeatherProvider');
const weatherApi = require('./weatherApiProvider');
const openMeteo = require('./openMeteoProvider');
const { providerError } = require('../lib/errors');

async function getWeather(lat, lon) {
  const attempted = [];
  if (openWeather.configured()) {
    try { return await openWeather.getWeather(lat, lon); } catch (error) { attempted.push(error); }
  }
  if (weatherApi.configured()) {
    try { return await weatherApi.getWeather(lat, lon); } catch (error) { attempted.push(error); }
  }
  if (!attempted.length) {
    try { return await openMeteo.getWeather(lat, lon); }
    catch (error) { throw providerError(error); }
  }
  throw providerError(attempted.at(-1));
}

module.exports = { getWeather };
