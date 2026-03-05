const FAVORITES_KEY = 'atmos-favorites';
const SETTINGS_KEY = 'atmos-settings';

/**
 * Favorites management
 */
export function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(FAVORITES_KEY)) || [];
  } catch {
    return [];
  }
}

export function addFavorite(city) {
  const favs = getFavorites();
  // Prevent duplicates by lat/lon
  if (favs.some((f) => Math.abs(f.lat - city.lat) < 0.01 && Math.abs(f.lon - city.lon) < 0.01)) {
    return favs;
  }
  const updated = [...favs, city].slice(-10); // max 10
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  return updated;
}

export function removeFavorite(lat, lon) {
  const favs = getFavorites().filter(
    (f) => !(Math.abs(f.lat - lat) < 0.01 && Math.abs(f.lon - lon) < 0.01)
  );
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favs));
  return favs;
}

export function isFavorite(lat, lon) {
  return getFavorites().some(
    (f) => Math.abs(f.lat - lat) < 0.01 && Math.abs(f.lon - lon) < 0.01
  );
}

/**
 * Settings
 */
const defaultSettings = {
  units: 'metric',
  reducedEffects: false,
  alerts: {
    rain: true,
    extremeHeat: true,
    cold: true,
  },
};

export function getSettings() {
  try {
    const stored = JSON.parse(localStorage.getItem(SETTINGS_KEY));
    return { ...defaultSettings, ...stored };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
