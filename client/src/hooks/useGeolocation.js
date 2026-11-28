import { useState, useCallback } from 'react';

export function useGeolocation() {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const locate = useCallback(() => {
    if (!navigator.geolocation) {
      const message = 'Location services are not supported by this browser.';
      setError(message);
      return Promise.reject(new Error(message));
    }
    setLoading(true);
    setError(null);
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const nextPosition = { lat: pos.coords.latitude, lon: pos.coords.longitude };
          setPosition(nextPosition);
          setLoading(false);
          resolve(nextPosition);
        },
        (geoError) => {
          const messages = { 1: 'Location permission was denied.', 2: 'Your location is currently unavailable.', 3: 'Location request timed out.' };
          const message = messages[geoError.code] || 'Unable to determine your location.';
          setError(message);
          setLoading(false);
          reject(new Error(message));
        },
        { timeout: 10000, maximumAge: 300000, enableHighAccuracy: false }
      );
    });
  }, []);

  return { position, error, loading, locate };
}
