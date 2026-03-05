const express = require('express');
const router = express.Router();
const { getAirQuality } = require('../controllers/airQualityController');

// GET /api/airquality?lat=&lon=
router.get('/', async (req, res, next) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ error: 'lat and lon are required' });
    }
    const latN = parseFloat(lat);
    const lonN = parseFloat(lon);
    if (isNaN(latN) || isNaN(lonN)) {
      return res.status(400).json({ error: 'Invalid coordinates' });
    }
    const data = await getAirQuality(latN, lonN);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
