# Atmos AI — The Cinematic Weather Intelligence System

> An interactive weather dashboard with an alpine scene, local forecasts, and a weather briefing.

![Atmos AI](https://img.shields.io/badge/Atmos-AI-3391ff?style=for-the-badge)

---

## Features

- **Cinematic Animated Sky** — A Three.js alpine panorama with pointer parallax, weather-driven precipitation, day/night lighting, and an optional wind field
- **Current Weather** — Temperature, feels-like, humidity, wind, visibility, sunrise/sunset progress ring
- **Hourly Forecast** — Explore up to 24 hours of temperature and rain probability with selectable readings and a trend chart
- **7-Day Forecast** — Expandable daily cards with UV, humidity, wind, rain probability
- **Interactive Map** — Mapbox GL JS with dark theme, radar overlay toggle, wind layer toggle
- **Air Quality** — AQI index with pollutant breakdown (PM2.5, PM10, O₃, NO₂, CO, SO₂)
- **AI Smart Insights** — Outfit recommendations, umbrella alerts, UV warnings, cold/heat advisories
- **Favorites** — Save multiple cities, quick-switch between them
- **Settings** — Metric/Imperial units, reduced effects mode, smart reminders
- **Glassmorphism UI** — The official React Bits SpotlightCard and StarBorder components bring pointer lighting and animated outlines to the dashboard
- **Responsive** — PC-first with tablet and mobile fallback
- **Performance** — Lazy loading, code splitting, Redis caching, skeleton loaders

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | TailwindCSS + Custom Glass CSS |
| 3D Background | Three.js (optimized shaders) |
| Charts | Chart.js + react-chartjs-2 |
| Maps | Mapbox GL JS |
| Interactive UI | React Bits SpotlightCard and StarBorder, installed via shadcn |
| Backend | Node.js + Express |
| Caching | Redis (with in-memory fallback) |
| APIs | Open-Meteo, OpenWeatherMap, WeatherAPI, Mapbox |

---

## Quick Start

### 1. Clone & Install

```bash
git clone <repo-url>
cd atmos-ai
npm run install:all
```

### 2. Configure Environment

```bash
cp .env.example .env
```

The app requests live weather on startup. If the service is offline, it displays the last saved forecast or a labelled Interlaken sample. The following keys enable additional providers:

| Variable | Where to get it |
|----------|----------------|
| `OPENWEATHER_API_KEY` | [OpenWeatherMap](https://openweathermap.org/api) |
| `WEATHERAPI_KEY` | [WeatherAPI](https://www.weatherapi.com/) (optional) |
| `REDIS_URL` | Any Redis provider or local (optional) |

For the Mapbox map to work on the frontend, also create `client/.env`:

```
VITE_MAPBOX_TOKEN=your_public_mapbox_token_here
```

### 3. Run Development

```bash
npm run dev
```

This starts both:
- **Backend** → `http://localhost:3001`
- **Frontend** → `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/weather?lat=&lon=` | Full weather data (current + hourly + daily) |
| GET | `/api/weather/overview?lat=&lon=` | Canonical dashboard response: weather, AQI, intelligence, and capabilities |
| GET | `/api/airquality?lat=&lon=` | Air quality index + pollutants |
| GET | `/api/geocode?q=cityname` | Geocode city to lat/lon |
| GET | `/api/geocode/reverse?lat=&lon=` | Reverse geocode to city name |
| GET | `/api/health` | Health check |

---

## Deployment

Import the repository into Vercel with its root directory set to the repository root. The root configuration builds the Vite client and routes /api requests to the Express Vercel Function. Open-Meteo supplies forecasts and city search by default.

Set optional weather provider credentials in the Vercel project environment. The weather map uses OpenStreetMap by default. Mapbox and OpenWeather credentials enable the map overlays.

---

## Architecture

```
atmos-ai/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # All UI components
│   │   │   ├── AnimatedSky.jsx      # Three.js background
│   │   │   ├── CurrentWeather.jsx   # Main weather card
│   │   │   ├── HourlyTimeline.jsx   # Charts + scroll
│   │   │   ├── DailyForecast.jsx    # 7-day forecast
│   │   │   ├── WeatherMap.jsx       # Mapbox integration
│   │   │   ├── AirQualityCard.jsx   # AQI display
│   │   │   ├── SmartInsights.jsx    # AI recommendations
│   │   │   ├── SearchBar.jsx        # City search
│   │   │   ├── FavoritesBar.jsx     # Saved cities
│   │   │   ├── SettingsPanel.jsx    # User preferences
│   │   │   └── ...
│   │   ├── hooks/           # useWeather, useSearch, useGeolocation
│   │   ├── utils/           # API, weather helpers, storage, recommendations
│   │   ├── App.jsx          # Main application
│   │   └── main.jsx         # Entry point
│   └── index.html
│
├── server/                  # Express API proxy
│   ├── routes/              # weather, airquality, geocode
│   ├── controllers/         # Business logic + API calls
│   ├── cache/               # Redis + in-memory cache
│   └── index.js             # Server entry
│
├── .env.example             # Environment template
└── package.json             # Root orchestration
```

---

## Performance Optimizations

- Three.js limited to < 500 draw calls / frame
- `requestAnimationFrame` lifecycle management
- Reduced Effects Mode toggle (CSS gradient fallback)
- Lazy loaded: Three.js, Mapbox, Chart.js, Settings, AirQuality
- Vite code splitting via `manualChunks`
- Redis cache with 10-minute TTL
- In-memory fallback when Redis unavailable
- Skeleton loaders for perceived performance
- Image lazy loading
- Max `devicePixelRatio` capped at 1.5

---

## Hackathon Demo Script

1. Open site → cinematic animated sky with dynamic particles
2. Search a city → instant results with auto-complete
3. View dynamic forecast → temperature, conditions, hourly scroll
4. Scroll hourly timeline → interactive Chart.js graphs
5. Open map → toggle radar & wind layers
6. Show AI recommendation → outfit + umbrella + UV alerts
7. Toggle reduced effects mode → instant performance boost
8. Star a city → favorites bar with quick switch
9. Explain architecture → caching, lazy loading, code splitting

---

## License

MIT — Built for hackathons 🏆
