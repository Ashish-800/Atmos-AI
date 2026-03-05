const express = require('express');
const router = express.Router();
const { getWeather } = require('../controllers/weatherController');

// GET /api/weather?lat=&lon=&units=metric
router.get('/', async (req, res, next) => {
  try {
    const { lat, lon, units } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ error: 'lat and lon are required' });
    }
    const latN = parseFloat(lat);
    const lonN = parseFloat(lon);
    if (isNaN(latN) || isNaN(lonN) || latN < -90 || latN > 90 || lonN < -180 || lonN > 180) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }
    const data = await getWeather(latN, lonN, units || 'metric');
    res.json(data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
