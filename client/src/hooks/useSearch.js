import { useCallback, useEffect, useState } from 'react';
import { geocodeCity } from '../utils/api';
import { suggestedCities } from '../utils/previewWeather';

export function useSearch() {
  const [query, search] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  useEffect(() => {
    const term = query.trim();
    let active = true;
    setResults([]);
    setUnavailable(false);
    setSearching(term.length >= 2);
    if (term.length < 2) return;
    const timer = setTimeout(async () => {
      try {
        const cities = await geocodeCity(term);
        if (active) setResults(cities);
      } catch {
        if (active) {
          setUnavailable(true);
          setResults(
            suggestedCities.filter((city) =>
              city.name.toLowerCase().includes(term.toLowerCase()),
            ),
          );
        }
      } finally {
        if (active) setSearching(false);
      }
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);
  const clearSearch = useCallback(() => search(''), []);
  return { query, results, searching, search, clearSearch, unavailable };
}
