require('dotenv').config({ path: '../.env' });
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const weatherRoutes = require('./routes/weather');
const airQualityRoutes = require('./routes/airquality');
const geocodeRoutes = require('./routes/geocode');
const mapTileRoutes = require('./routes/mapTiles');

const app = express();
const PORT = process.env.PORT || 3001;
if (process.env.VERCEL) app.set('trust proxy', 1);

// CORS
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  methods: ['GET'],
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});
app.use(limiter);

// JSON parsing
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Routes
app.use('/api/weather', weatherRoutes);
app.use('/api/airquality', airQualityRoutes);
app.use('/api/air-quality', airQualityRoutes);
app.use('/api/geocode', geocodeRoutes);
app.use('/api/map/tiles', mapTileRoutes);

// Global error handler
app.use((err, req, res, _next) => {
  console.error('Server error:', err.message);
  res.status(err.status || 500).json({ error: { code: err.code || 'INTERNAL_ERROR', message: err.message || 'Internal server error' } });
});

module.exports = app;

if (require.main === module) app.listen(PORT, async () => {
  console.log(`⚡ Atmos AI server running on port ${PORT}`);

  // Validate API keys on startup
  const axios = require('axios');
  const weatherKey = process.env.OPENWEATHER_API_KEY;
  if (!weatherKey || weatherKey === 'your_openweather_api_key_here') {
    console.warn('⚠️  OPENWEATHER_API_KEY is not set in .env');
  } else {
    try {
      await axios.get('https://api.openweathermap.org/data/2.5/weather', {
        params: { lat: 0, lon: 0, appid: weatherKey },
        timeout: 10000,
      });
      console.log('✅ OpenWeatherMap API key is valid');
    } catch (err) {
      if (err.response?.status === 401) {
        console.error('❌ OpenWeatherMap API key is INVALID (401). New keys can take up to 2 hours to activate.');
      } else {
        console.log('✅ OpenWeatherMap API key accepted (got non-401 response)');
      }
    }
  }

  if (!process.env.WEATHERAPI_KEY || process.env.WEATHERAPI_KEY === 'your_weatherapi_key_here') {
    console.warn('⚠️  WEATHERAPI_KEY is not set — air quality will fall back to OpenWeather');
  }
});
