import { useState } from 'react';
import { Bookmark, LocateFixed, MapPin, Search } from 'lucide-react';
import Dialog from './Dialog';
import { countryName } from './CurrentWeather';
import { useSearch } from '../hooks/useSearch';
import { useGeolocation } from '../hooks/useGeolocation';
import { suggestedCities } from '../utils/previewWeather';

export default function LocationPicker({ favorites, onSelect, onClose }) {
  const { query, results, searching, search, unavailable } = useSearch();
  const { locate, loading } = useGeolocation();
  const [notice, setNotice] = useState('');
  const found = query.trim().length >= 2;
  const groups = found
    ? [['Search results', results]]
    : [
        ['Saved locations', favorites],
        ['Explore cities', suggestedCities],
      ];
  return (
    <Dialog title="Find a location" onClose={onClose}>
      <label className="location-input">
        <Search size={18} />
        <input
          autoFocus
          aria-label="City name"
          autoComplete="off"
          placeholder="Search cities worldwide"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <button
        className="locate-action"
        disabled={loading}
        onClick={async () => {
          try {
            const city = await locate();
            onSelect(city);
          } catch (error) {
            setNotice(error.message);
          }
        }}
      >
        <LocateFixed size={16} />
        {loading ? 'Finding your location…' : 'Use my location'}
      </button>
      <div role="status" className="search-status">
        {notice ||
          (searching
            ? 'Searching…'
            : found && !results.length
              ? unavailable
                ? 'City search is offline. Try a suggested city.'
                : 'No cities found.'
              : '')}
      </div>
      {groups.map(
        ([title, cities]) =>
          cities.length > 0 && (
            <section key={title} className="city-group">
              <h3>{title}</h3>
              {cities.map((city) => (
                <button
                  key={city.lat + ',' + city.lon}
                  onClick={() => onSelect(city)}
                >
                  {title === 'Saved locations' ? (
                    <Bookmark size={16} />
                  ) : (
                    <MapPin size={16} />
                  )}
                  <span>
                    {city.name}
                    <small>
                      {[city.state, countryName(city.country)]
                        .filter(Boolean)
                        .join(', ')}
                    </small>
                  </span>
                </button>
              ))}
            </section>
          ),
      )}
    </Dialog>
  );
}
