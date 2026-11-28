import { useId, useState } from 'react';
import {
  Clock3,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Thermometer,
} from 'lucide-react';
import {
  formatHour,
  formatTemperature,
  toDisplayTemperature,
} from '../utils/weather';
import SpotlightCard from './SpotlightCard';
import WeatherSymbol from './WeatherSymbol';

const pageSize = 8;
function Trend({ values, selected }) {
  const id = useId();
  const available = values.filter(Number.isFinite);
  if (!available.length) return null;
  const min = Math.min(...available);
  const spread = Math.max(3, Math.max(...available) - min);
  const points = values.map((value, i) => ({
    x: ((i + 0.5) * 800) / values.length,
    y: 49 - ((value - min) * 36) / spread,
  }));
  const segments = [];
  let line = '';
  points.forEach((p, i) => {
    if (values[i] == null) {
      if (line) segments.push(line);
      line = '';
      return;
    }
    if (!line) {
      line = 'M' + p.x + ' ' + p.y;
      return;
    }
    const prev = points[i - 1];
    const middle = (prev.x + p.x) / 2;
    line +=
      ' C' +
      middle +
      ' ' +
      prev.y +
      ',' +
      middle +
      ' ' +
      p.y +
      ',' +
      p.x +
      ' ' +
      p.y;
  });
  if (line) segments.push(line);
  const full = available.length === values.length;
  return (
    <svg
      className="trend"
      viewBox="0 0 800 65"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#a58aff" stopOpacity=".31" />
          <stop offset="1" stopColor="#a58aff" stopOpacity=".01" />
        </linearGradient>
      </defs>
      {[18, 43, 64].map((y) => (
        <path
          key={y}
          d={`M0 ${y} H800`}
          stroke="#b6a7da"
          strokeOpacity=".12"
          strokeDasharray="3 6"
        />
      ))}
      {full && (
        <path
          d={line + ' V65 H' + points[0].x + ' Z'}
          fill={'url(#' + id + ')'}
        />
      )}
      {segments.map((path) => (
        <path
          key={path}
          d={path}
          stroke="#b79aff"
          fill="none"
          strokeWidth="2.2"
          vectorEffect="non-scaling-stroke"
        />
      ))}
      {points.map(
        (p, i) =>
          values[i] != null && (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={i === selected ? 4.7 : 2.6}
              fill={i === selected ? '#f0e9ff' : '#bda6ed'}
            />
          ),
      )}
    </svg>
  );
}

export default function HourlyTimeline({
  hourly,
  timezoneOffset,
  unit,
  currentTime,
}) {
  const [page, setPage] = useState(0);
  const [metric, setMetric] = useState('temperature');
  const [selected, setSelected] = useState(0);
  const [inspected, setInspected] = useState(false);
  const hours = (hourly?.items || [])
    .filter((h) => h.timestamp > currentTime - 3600)
    .slice(0, 24);
  const start = Math.min(
    page * pageSize,
    Math.floor(Math.max(0, hours.length - 1) / pageSize) * pageSize,
  );
  const slice = hours.slice(start, start + pageSize);
  const temperature = metric === 'temperature';
  const values = slice.map((h) =>
    temperature && h.temperature != null
      ? toDisplayTemperature(h.temperature, unit)
      : temperature
        ? null
        : h.precipitation?.probability,
  );
  const active = slice[selected];
  function changePage(delta) {
    setPage(page + delta);
    setSelected(0);
    setInspected(false);
  }
  return (
    <SpotlightCard
      className="panel hourly"
      spotlightColor="#ad8cff"
      intensity={0.07}
    >
      <div className="card-heading">
        <div className="panel-title">
          <Clock3 />
          <h2>Hourly forecast</h2>
        </div>
        <div className="metric-switch" aria-label="Chart metric">
          {[
            [true, Thermometer, 'Temp'],
            [false, Droplet, 'Rain'],
          ].map(([isTemp, Icon, label]) => (
            <button
              key={label}
              aria-pressed={temperature === isTemp}
              onClick={() => setMetric(isTemp ? 'temperature' : 'rain')}
            >
              <Icon size={13} />
              {label}
            </button>
          ))}
        </div>
      </div>
      {!slice.length ? (
        <p className="muted">
          Hourly forecasts are unavailable for this location.
        </p>
      ) : (
        <>
          <div className="hour-scroll">
            <div className="hour-plot">
              <div
                className="hours"
                style={{
                  gridTemplateColumns: 'repeat(' + slice.length + ', 1fr)',
                }}
              >
                {slice.map((hour, i) => {
                  const now = Math.abs(hour.timestamp - currentTime) < 1800;
                  return (
                    <button
                      key={hour.timestamp}
                      onClick={() => {
                        setSelected(i);
                        setInspected(true);
                      }}
                      className={i === selected ? 'hour chosen' : 'hour'}
                      aria-pressed={i === selected}
                    >
                      <span>
                        {now
                          ? 'Now'
                          : formatHour(hour.timestamp, timezoneOffset).replace(
                              /(AM|PM)/,
                              ' $1',
                            )}
                      </span>
                      <WeatherSymbol
                        icon={hour.icon}
                        size={33}
                        label={hour.condition}
                      />
                      <strong>
                        {values[i] == null
                          ? '—'
                          : Math.round(values[i]) + (temperature ? '°' : '%')}
                      </strong>
                    </button>
                  );
                })}
              </div>
              <Trend values={values} selected={selected} />
            </div>
          </div>
          <div className="hour-footer">
            <span>
              {inspected && active
                ? active.condition +
                  ' · ' +
                  formatTemperature(active.temperature, unit)
                : 'Next ' + hours.length + ' hours'}
            </span>
            <div>
              <button
                className="tiny-button"
                disabled={!start}
                aria-label="Previous hours"
                onClick={() => changePage(-1)}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                className="tiny-button"
                disabled={start + pageSize >= hours.length}
                aria-label="Next hours"
                onClick={() => changePage(1)}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </>
      )}
    </SpotlightCard>
  );
}
