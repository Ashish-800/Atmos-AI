import { useState, memo } from 'react';
import { getFavorites, addFavorite, removeFavorite, isFavorite } from '../utils/storage';

function FavoritesBar({ currentLocation, onSelect }) {
  const [favorites, setFavorites] = useState(getFavorites());

  const toggleFavorite = () => {
    if (!currentLocation) return;
    const { lat, lon, name, country } = currentLocation;

    if (isFavorite(lat, lon)) {
      setFavorites(removeFavorite(lat, lon));
    } else {
      setFavorites(addFavorite({ lat, lon, name, country }));
    }
  };

  const currentIsFav = currentLocation
    ? isFavorite(currentLocation.lat, currentLocation.lon)
    : false;

  return (
    <div className="flex items-center gap-2">
      {/* Favorite toggle */}
      {currentLocation && (
        <button
          onClick={toggleFavorite}
          className="glass-card px-3 py-2 text-sm flex items-center gap-1.5 hover:bg-white/10 transition-all"
          title={currentIsFav ? 'Remove from favorites' : 'Add to favorites'}
        >
          <span className="text-lg">{currentIsFav ? '⭐' : '☆'}</span>
        </button>
      )}

      {/* Favorite cities */}
      {favorites.length > 0 && (
        <div className="horizontal-scroll">
          {favorites.map((fav) => (
            <button
              key={`${fav.lat}-${fav.lon}`}
              onClick={() => onSelect(fav)}
              className={`glass-card px-3 py-2 text-xs whitespace-nowrap hover:bg-white/10 transition-all ${
                currentLocation &&
                Math.abs(currentLocation.lat - fav.lat) < 0.01 &&
                Math.abs(currentLocation.lon - fav.lon) < 0.01
                  ? 'border-atmos-400/40 bg-atmos-500/10'
                  : ''
              }`}
            >
              {fav.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default memo(FavoritesBar);
