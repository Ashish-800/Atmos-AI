import { useState, memo } from 'react';
import { formatTemp, formatDay, getWeatherIconUrl, getUVInfo } from '../utils/weather';

function DailyForecast({ daily }) {
  if (!daily || daily.length === 0) return null;

  return (
    <div className="animate-slide-up">
      <h3 className="text-white/60 text-sm font-medium tracking-wide uppercase mb-4">
        7-Day Forecast
      </h3>
      <div className="space-y-2">
        {daily.slice(0, 7).map((day, i) => (
          <DayCard key={day.dt} day={day} isFirst={i === 0} />
        ))}
      </div>
    </div>
  );
}

function DayCard({ day, isFirst }) {
  const [expanded, setExpanded] = useState(false);
  const icon = day.weather?.[0]?.icon || '01d';
  const desc = day.weather?.[0]?.description || '';
  const uvInfo = getUVInfo(day.uvi || 0);

  return (
    <div className="glass-card-hover">
      <button
        onClick={() => setExpanded((e) => !e)}
        className="w-full flex items-center justify-between px-4 py-3"
      >
        <div className="flex items-center gap-3 min-w-[100px]">
          <span className="text-sm font-medium text-white w-10">
            {isFirst ? 'Today' : formatDay(day.dt)}
          </span>
          <img
            src={getWeatherIconUrl(icon)}
            alt={desc}
            className="w-8 h-8"
            loading="lazy"
          />
        </div>

        <div className="flex items-center gap-1 text-sm">
          {day.pop > 0 && (
            <span className="text-blue-400/80 text-xs mr-3">
              💧 {Math.round(day.pop * 100)}%
            </span>
          )}
          <span className="text-white/50 w-10 text-right">{formatTemp(day.temp.min, false)}°</span>
          <div className="w-20 h-1.5 rounded-full bg-white/10 mx-1 relative overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 rounded-full"
              style={{
                width: `${((day.temp.max - day.temp.min) / 40) * 100}%`,
                background: `linear-gradient(90deg, #3b82f6, #ef4444)`,
              }}
            />
          </div>
          <span className="text-white font-medium w-10">{formatTemp(day.temp.max, false)}°</span>
          <svg
            className={`w-4 h-4 text-white/30 transition-transform ml-2 ${expanded ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 grid grid-cols-3 gap-3 animate-fade-in">
          <MiniStat label="Humidity" value={`${day.humidity}%`} />
          <MiniStat label="Wind" value={`${Math.round((day.wind_speed || 0) * 3.6)} km/h`} />
          <MiniStat label="UV Index" value={`${Math.round(day.uvi || 0)}`} valueColor={uvInfo.color} sublabel={uvInfo.label} />
        </div>
      )}
    </div>
  );
}

function MiniStat({ label, value, valueColor, sublabel }) {
  return (
    <div className="text-center">
      <div className="text-xs text-white/40 mb-1">{label}</div>
      <div className="text-sm font-semibold" style={valueColor ? { color: valueColor } : { color: 'white' }}>
        {value}
      </div>
      {sublabel && <div className="text-xs text-white/40">{sublabel}</div>}
    </div>
  );
}

export default memo(DailyForecast);
