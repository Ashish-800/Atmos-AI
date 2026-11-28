const API_BASE = '/api';

async function fetchJSON(url, attempt = 0) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  let res;
  try {
    res = await fetch(url, { signal: controller.signal });
  } catch (error) {
    if (attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return fetchJSON(url, 1);
    }
    throw new Error(error.name === 'AbortError' ? 'Request timed out. Please try again.' : 'Network request failed. Please check your connection.');
  } finally {
    clearTimeout(timeout);
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error?.message || err.error || 'Request failed');
  }
  return res.json();
}

export async function fetchWeatherOverview(lat, lon) {
  return fetchJSON(`${API_BASE}/weather/overview?lat=${lat}&lon=${lon}`);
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
