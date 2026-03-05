const express = require('express');
const router = express.Router();
const { geocodeCity, reverseGeocode } = require('../controllers/geocodeController');

// GET /api/geocode?q=cityname
router.get('/', async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 2) {
      return res.status(400).json({ error: 'Query must be at least 2 characters' });
    }
    const results = await geocodeCity(q.trim());
    res.json(results);
  } catch (err) {
    next(err);
  }
});

// GET /api/geocode/reverse?lat=&lon=
router.get('/reverse', async (req, res, next) => {
  try {
    const { lat, lon } = req.query;
    if (!lat || !lon) {
      return res.status(400).json({ error: 'lat and lon are required' });
    }
    const result = await reverseGeocode(parseFloat(lat), parseFloat(lon));
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
