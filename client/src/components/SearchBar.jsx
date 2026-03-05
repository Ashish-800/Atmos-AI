import { useState, useRef, useEffect, memo } from 'react';

function SearchBar({ onSearch, onSelect, results, searching, query }) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target) && !inputRef.current.contains(e.target)) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const showDropdown = focused && (results.length > 0 || searching);

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => onSearch(e.target.value)}
          onFocus={() => setFocused(true)}
          placeholder="Search cities..."
          className="glass-input pl-10 pr-4"
        />
        {searching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-white/20 border-t-atmos-400 rounded-full animate-spin" />
          </div>
        )}
      </div>

      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute top-full left-0 right-0 mt-2 glass-card py-1 z-50 max-h-64 overflow-y-auto animate-fade-in"
        >
          {results.map((r, i) => (
            <button
              key={`${r.lat}-${r.lon}-${i}`}
              onClick={() => {
                onSelect(r);
                setFocused(false);
              }}
              className="w-full text-left px-4 py-3 hover:bg-white/10 transition-colors flex items-center gap-3"
            >
              <span className="text-lg">📍</span>
              <div>
                <div className="font-medium text-white">{r.name}</div>
                <div className="text-xs text-white/50">
                  {r.state ? `${r.state}, ` : ''}{r.country}
                </div>
              </div>
            </button>
          ))}
          {searching && results.length === 0 && (
            <div className="px-4 py-3 text-white/50 text-sm">Searching...</div>
          )}
        </div>
      )}
    </div>
  );
}

export default memo(SearchBar);
