const express = require('express');
const http = require('../lib/http');

const router = express.Router();
const ALLOWED_LAYERS = new Set(['precipitation_new', 'wind_new']);

router.get('/:layer/:z/:x/:y.png', async (req, res, next) => {
  try {
    const { layer, z, x, y } = req.params;
    if (!ALLOWED_LAYERS.has(layer) || ![z, x, y].every((value) => /^\d+$/.test(value))) {
      return res.status(400).json({ error: 'Invalid map tile request' });
    }
    const { data, headers } = await http.get(`https://tile.openweathermap.org/map/${layer}/${z}/${x}/${y}.png`, {
      params: { appid: process.env.OPENWEATHER_API_KEY },
      responseType: 'arraybuffer',
    });
    res.set('Content-Type', headers['content-type'] || 'image/png');
    res.set('Cache-Control', 'public, max-age=600');
    res.send(data);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
