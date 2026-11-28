import { useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { formatDay, formatTemperature, formatWind } from '../utils/weather';
import WeatherSymbol from './WeatherSymbol';

export default function DailyForecast({ daily, timezoneOffset, unit }) {
  const [expanded, setExpanded] = useState(null);
  const days = daily?.items || [];
  return (
    <section className="panel daily">
      <div className="panel-title">
        <CalendarDays />
        <h2>{days.length ? days.length + '-day' : 'Daily'} forecast</h2>
      </div>
      {daily?.derived && (
        <p className="dialog-note">Estimated from three-hour forecasts</p>
      )}
      {!days.length && (
        <p className="muted">Daily forecasts are unavailable.</p>
      )}
      {days.map((day, i) => (
        <div className="day-entry" key={day.date}>
          <button
            className="day-row"
            aria-expanded={expanded === i}
            onClick={() => setExpanded(expanded === i ? null : i)}
          >
            <b>{i === 0 ? 'Today' : formatDay(day.date, timezoneOffset)}</b>
            <WeatherSymbol icon={day.icon} size={28} />
            <span>{day.condition}</span>
            <small>
              {day.precipitation?.probability == null
                ? '—'
                : day.precipitation.probability + '%'}
            </small>
            <strong>
              {formatTemperature(day.minTemperature, unit, false)}° &nbsp; /
              &nbsp; {formatTemperature(day.maxTemperature, unit, false)}°
            </strong>
            <ChevronDown size={14} />
          </button>
          {expanded === i && (
            <div className="day-expanded">
              <span>Wind {formatWind(day.wind?.speed, unit)}</span>
              <span>
                Humidity {day.humidity == null ? '—' : day.humidity + '%'}
              </span>
              <span>UV index {day.uvIndex ?? '—'}</span>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
