const express = require('express');
const router = express.Router();
const { getWeather, getOverview } = require('../controllers/weatherController');

function coordinates(req, res) {
  const { lat, lon } = req.query;
  if (lat == null || lon == null) { res.status(400).json({ error: { code: 'LOCATION_INVALID', message: 'lat and lon are required' } }); return null; }
  const latitude = parseFloat(lat); const longitude = parseFloat(lon);
  if (Number.isNaN(latitude) || Number.isNaN(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) { res.status(400).json({ error: { code: 'LOCATION_INVALID', message: 'Invalid coordinates' } }); return null; }
  return { lat: latitude, lon: longitude };
}

// GET /api/weather?lat=&lon=&units=metric
router.get('/', async (req, res, next) => {
  try {
    const point = coordinates(req, res); if (!point) return;
    const data = await getWeather(point.lat, point.lon);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/overview', async (req, res, next) => {
  try {
    const point = coordinates(req, res); if (!point) return;
    res.json(await getOverview(point.lat, point.lon));
  } catch (error) { next(error); }
});

module.exports = router;
