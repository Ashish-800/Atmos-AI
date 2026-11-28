import { Activity, Gauge, Sun, Sunrise, Wind } from 'lucide-react';
import {
  formatTime,
  formatPressure,
  formatWind,
  getUVInfo,
  getWindDirection,
} from '../utils/weather';

function DetailArt({ type, direction = 0 }) {
  if (type === 'wind')
    return (
      <div className="compass-art" aria-hidden="true">
        <span>N</span>
        <i style={{ transform: 'rotate(' + direction + 'deg)' }} />
      </div>
    );
  if (type === 'sun')
    return (
      <div className="sun-art" aria-hidden="true">
        <i />
        <b />
      </div>
    );
  if (type === 'uv')
    return (
      <div className="uv-art" aria-hidden="true">
        {Array.from({ length: 16 }, (_, i) => (
          <i key={i} style={{ height: 8 + i * 1.75, opacity: 0.3 + i / 23 }} />
        ))}
      </div>
    );
  return (
    <div className="pressure-art" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={{ height: 6 + 20 * Math.abs(Math.sin(i / 3.5)) }} />
      ))}
    </div>
  );
}
export default function WeatherDetails({ weather, unit }) {
  const { current, astronomy, timezone } = weather;
  const stats = [
    {
      name: 'Wind speed',
      Icon: Wind,
      value: formatWind(current.wind?.speed, unit),
      note:
        current.wind?.direction == null
          ? 'Direction unavailable'
          : 'From ' + getWindDirection(current.wind.direction),
      type: 'wind',
    },
    {
      name: 'UV index',
      Icon: Sun,
      value: current.uvIndex == null ? '—' : Math.round(current.uvIndex),
      note: getUVInfo(current.uvIndex).label,
      type: 'uv',
    },
    {
      name: 'Sunset',
      Icon: Sunrise,
      value: formatTime(astronomy.sunset, timezone.offsetSeconds),
      note: 'Sunrise ' + formatTime(astronomy.sunrise, timezone.offsetSeconds),
      type: 'sun',
    },
    {
      name: 'Pressure',
      Icon: Gauge,
      value: formatPressure(current.pressure, unit),
      note: 'Atmospheric pressure',
      type: 'pressure',
    },
  ];
  return (
    <section className="details">
      <div className="section-heading">
        <Activity size={18} />
        <h2>Weather details</h2>
      </div>
      <div className="detail-grid">
        {stats.map(({ name, Icon, value, note, type }) => (
          <article className={'stat stat-' + type} key={name}>
            <div className="stat-label">
              <Icon size={16} />
              {name}
            </div>
            <strong>{value}</strong>
            <p>{note}</p>
            <DetailArt type={type} direction={current.wind?.direction} />
          </article>
        ))}
      </div>
      <div className="small-stats">
        <span>
          Dew point{' '}
          <b>
            {current.dewPoint == null
              ? '—'
              : unit === 'imperial'
                ? Math.round(current.dewPoint * 1.8 + 32) + '°F'
                : Math.round(current.dewPoint) + '°C'}
          </b>
        </span>
        <span>
          Gusts <b>{formatWind(current.wind?.gust, unit)}</b>
        </span>
        <span>
          Cloud cover{' '}
          <b>{current.cloudCover == null ? '—' : current.cloudCover + '%'}</b>
        </span>
      </div>
    </section>
  );
}
