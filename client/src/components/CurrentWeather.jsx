import { memo } from 'react';
import { formatTemp, formatWind, formatTime, getWeatherIconUrl, getSunProgress } from '../utils/weather';

function CurrentWeather({ weather, location }) {
  if (!weather?.current) return null;

  const { current } = weather;
  const tz = weather.timezone_offset || 0;
  const icon = current.weather?.[0]?.icon || '01d';
  const desc = current.weather?.[0]?.description || 'Clear';
  const sunProgress = getSunProgress(current.dt, current.sunrise, current.sunset);

  return (
    <div className="glass-card p-6 md:p-8 animate-slide-up">
      {/* Location name */}
      <div className="flex items-center gap-2 mb-1">
        <span className="text-white/60 text-sm">📍</span>
        <h2 className="text-white/80 text-sm font-medium tracking-wide uppercase">
          {location?.name || 'Loading...'}
          {location?.country ? `, ${location.country}` : ''}
        </h2>
      </div>

      {/* Main temperature row */}
      <div className="flex items-center justify-between mt-4">
        <div className="flex items-start gap-4">
          <img
            src={getWeatherIconUrl(icon, 4)}
            alt={desc}
            className="w-24 h-24 drop-shadow-lg animate-float"
            loading="lazy"
          />
          <div>
            <div className="text-7xl font-display font-bold tracking-tight gradient-text">
              {formatTemp(current.temp)}
            </div>
            <div className="text-white/70 capitalize text-lg mt-1">{desc}</div>
          </div>
        </div>

        {/* Sunrise/Sunset progress ring */}
        <div className="hidden md:flex flex-col items-center gap-2">
          <SunProgressRing progress={sunProgress} />
          <div className="flex gap-4 text-xs text-white/50">
            <span>🌅 {formatTime(current.sunrise, tz)}</span>
            <span>🌇 {formatTime(current.sunset, tz)}</span>
          </div>
        </div>
      </div>

      {/* Detail grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
        <DetailItem label="Feels Like" value={formatTemp(current.feels_like)} />
        <DetailItem label="Humidity" value={`${current.humidity}%`} />
        <DetailItem label="Wind" value={formatWind(current.wind_speed)} />
        <DetailItem label="Visibility" value={`${(current.visibility / 1000).toFixed(1)} km`} />
      </div>
    </div>
  );
}

function DetailItem({ label, value }) {
  return (
    <div className="glass-card p-3 text-center">
      <div className="text-xs text-white/50 mb-1">{label}</div>
      <div className="text-lg font-semibold text-white">{value}</div>
    </div>
  );
}

function SunProgressRing({ progress }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(1, progress)));

  return (
    <div className="relative w-20 h-20">
      <svg viewBox="0 0 80 80" className="progress-ring w-full h-full">
        {/* Track */}
        <circle
          cx="40" cy="40" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="3"
        />
        {/* Progress */}
        <circle
          cx="40" cy="40" r={radius}
          fill="none"
          stroke="url(#sunGradient)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
        <defs>
          <linearGradient id="sunGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#eab308" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-xl">
        {progress < 1 ? '☀️' : '🌙'}
      </div>
    </div>
  );
}

export default memo(CurrentWeather);
