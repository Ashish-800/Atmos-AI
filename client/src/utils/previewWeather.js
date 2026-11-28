// A fixed, clearly labelled forecast lets visitors explore the dashboard offline.
export const defaultCity = {
  name: 'Interlaken',
  state: 'Bern',
  country: 'CH',
  lat: 46.6863,
  lon: 7.8632,
};
export const suggestedCities = [
  defaultCity,
  { name: 'London', country: 'GB', lat: 51.5074, lon: -0.1278 },
  { name: 'New Delhi', country: 'IN', lat: 28.6139, lon: 77.209 },
  { name: 'Tokyo', country: 'JP', lat: 35.6762, lon: 139.6503 },
  { name: 'New York', country: 'US', lat: 40.7128, lon: -74.006 },
];
const timestamp = Date.UTC(2026, 8, 18, 12) / 1000;
const midnite = timestamp - 14 * 3600;
const temperatures = [
  18, 19, 20, 20, 19, 17, 15, 14, 13, 12, 11, 11, 10, 10, 9, 9, 10, 12, 14, 16,
  17, 18, 19, 20,
];
const hourly = temperatures.map((temperature, i) => {
  const localHour = (14 + i) % 24;
  const night = localHour >= 20 || localHour < 7;
  const cloudy = i < 2 || (i > 3 && i < 7);
  return {
    timestamp: timestamp + i * 3600,
    temperature,
    icon: (cloudy ? '02' : '01') + (night ? 'n' : 'd'),
    condition: cloudy ? 'Partly cloudy' : 'Clear sky',
    precipitation: { probability: i < 7 ? 10 : 5 },
  };
});
const daily = [20, 21, 19, 16, 17, 19, 18].map((maxTemperature, i) => ({
  date: midnite + i * 86400,
  minTemperature: [10, 11, 10, 9, 10, 9, 10][i],
  maxTemperature,
  icon: ['02d', '01d', '03d', '10d', '03d', '01d', '02d'][i],
  condition: [
    'Partly cloudy',
    'Clear sky',
    'Cloudy',
    'Light rain',
    'Cloudy',
    'Clear sky',
    'Partly cloudy',
  ][i],
  precipitation: { probability: [10, 5, 25, 65, 20, 5, 10][i] },
  wind: { speed: 3 + i / 3 },
  humidity: 64,
  uvIndex: 3,
}));
export const preview = {
  location: defaultCity,
  airQuality: null,
  weather: {
    current: {
      ...hourly[0],
      conditionCode: 802,
      feelsLike: 17,
      humidity: 64,
      visibility: 10000,
      wind: { speed: 3.3, direction: 315, gust: 4.4 },
      pressure: 1016,
      uvIndex: 3,
      cloudCover: 42,
      dewPoint: 11,
    },
    hourly: { available: true, items: hourly },
    daily: { available: true, items: daily },
    timezone: { name: 'Europe/Zurich', offsetSeconds: 7200 },
    alerts: [],
    astronomy: {
      sunrise: midnite + 7 * 3600 + 9 * 60,
      sunset: midnite + 19 * 3600 + 34 * 60,
    },
    metadata: { provider: 'sample' },
  },
  intelligence: {
    weatherNarrative: {
      available: true,
      summary:
        'A mild afternoon with passing clouds. Temperatures ease after sunset, with clear skies overnight.',
    },
    recommendations: [
      { type: 'commute', text: 'Pack a light layer for the cooler evening.' },
    ],
    temperatureTrend: { available: true, direction: 'rising' },
  },
};
