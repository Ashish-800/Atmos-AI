import { memo } from 'react';
import { formatTemp, getWindDirection } from '../utils/weather';

/**
 * Detailed weather stats grid — pressure, dew point, wind gust, clouds, UV
 */
function WeatherDetails({ weather }) {
  if (!weather?.current) return null;

  const { current } = weather;

  const stats = [
    {
      label: 'Pressure',
      value: `${current.pressure} hPa`,
      icon: '🌡️',
    },
    {
      label: 'Dew Point',
      value: formatTemp(current.dew_point || current.temp - (100 - current.humidity) / 5),
      icon: '💧',
    },
    {
      label: 'Wind Gust',
      value: current.wind_gust ? `${Math.round(current.wind_gust * 3.6)} km/h` : 'N/A',
      icon: '💨',
    },
    {
      label: 'Wind Dir',
      value: getWindDirection(current.wind_deg || 0),
      icon: '🧭',
    },
    {
      label: 'Clouds',
      value: `${current.clouds}%`,
      icon: '☁️',
    },
    {
      label: 'UV Index',
      value: `${Math.round(current.uvi || 0)}`,
      icon: '☀️',
    },
  ];

  return (
    <div className="animate-slide-up">
      <h3 className="text-white/60 text-sm font-medium tracking-wide uppercase mb-4">
        Weather Details
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="glass-card p-4 text-center">
            <span className="text-lg">{stat.icon}</span>
            <div className="text-xs text-white/40 mt-1">{stat.label}</div>
            <div className="text-base font-semibold text-white mt-0.5">{stat.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default memo(WeatherDetails);
