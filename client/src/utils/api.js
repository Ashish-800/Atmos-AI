const API_BASE = '/api';

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

export async function fetchWeather(lat, lon, units = 'metric') {
  return fetchJSON(`${API_BASE}/weather?lat=${lat}&lon=${lon}&units=${units}`);
}

export async function fetchAirQuality(lat, lon) {
  return fetchJSON(`${API_BASE}/airquality?lat=${lat}&lon=${lon}`);
}

export async function geocodeCity(query) {
  return fetchJSON(`${API_BASE}/geocode?q=${encodeURIComponent(query)}`);
}

export async function reverseGeocode(lat, lon) {
  return fetchJSON(`${API_BASE}/geocode/reverse?lat=${lat}&lon=${lon}`);
}
