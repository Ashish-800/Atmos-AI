import { useState } from 'react';
import {
  Bookmark,
  Box,
  Droplets,
  Eye,
  MapPin,
  Pause,
  Play,
  Wind,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import {
  formatTemperature,
  formatVisibility,
  formatWind,
  getWindDirection,
} from '../utils/weather';
import AtmosScene from './AtmosScene';
import WeatherSymbol from './WeatherSymbol';
import Dialog from './Dialog';

export function countryName(code) {
  if (!code) return '';
  if (code.length !== 2) return code;
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' }).of(code);
  } catch {
    return code;
  }
}

export default function CurrentWeather({
  weather,
  location,
  unit,
  source,
  paused,
  onPause,
  saved,
  onSave,
}) {
  const [expanded, setExpanded] = useState(false);
  const [windField, setWindField] = useState(false);
  const { current } = weather;
  const today = weather.daily.items[0];
  const temperature = (value) => formatTemperature(value, unit, false);
  const storm = (current.conditionCode >= 200 && current.conditionCode < 700)
    || /rain|drizzle|snow|storm|sleet/i.test(current.condition);
  const sceneProps = {
    paused,
    code: current.conditionCode,
    night: current.icon?.endsWith('n') || current.icon?.includes('/night/'),
    artwork: storm ? '/scene/alpine-storm.jpg' : '/scene/alpine-twilight.jpg',
  };
  const stats = [
    { Icon: Wind, label: 'Wind', value: formatWind(current.wind?.speed, unit) },
    {
      Icon: Droplets,
      label: 'Humidity',
      value: current.humidity == null ? '—' : current.humidity + '%',
    },
    {
      Icon: Eye,
      label: 'Visibility',
      value: formatVisibility(current.visibility, unit),
    },
  ];
  const sourceLabel = {
    live: 'Live conditions',
    sample: 'Sample forecast',
    saved: 'Saved forecast',
  }[source];
  return (
    <>
      <section className="hero" aria-label="Current weather">
        <AtmosScene {...sceneProps} paused={paused || expanded} />
        <div className="hero-shade" />
        <div className="hero-content">
          <div className="hero-kicker">
            <span className={'status-light ' + source} />
            {sourceLabel}
          </div>
          <div className="hero-place">
            <MapPin size={19} />
            <h2>
              {location.name}
              {location.country && <>, {countryName(location.country)}</>}
            </h2>
            <button
              className="save-place"
              aria-label={saved ? 'Remove saved location' : 'Save location'}
              aria-pressed={saved}
              onClick={onSave}
            >
              <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>
          <div className="hero-temperature">
            {temperature(current.temperature)}
            <span>°</span>
            <small>{unit === 'metric' ? 'C' : 'F'}</small>
          </div>
          <div className="condition-line">
            <WeatherSymbol icon={current.icon} size={32} />
            <strong>{current.condition}</strong>
          </div>
          <div className="feels-line">
            <span>Feels like {temperature(current.feelsLike)}°</span>
            {today && (
              <>
                <i />
                <span>
                  <ArrowUp size={13} /> {temperature(today.maxTemperature)}°
                </span>
                <span>
                  <ArrowDown size={13} /> {temperature(today.minTemperature)}°
                </span>
              </>
            )}
          </div>
          <div className="hero-metrics">
            {stats.map(({ Icon, label, value }) => (
              <div key={label}>
                <Icon size={17} />
                <span>
                  {label}
                  <b>{value}</b>
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="scene-controls">
          <button onClick={() => setExpanded(true)}>
            <Box size={14} />
            Explore scene
          </button>
          <button
            onClick={onPause}
            aria-label={
              paused ? 'Play scene animation' : 'Pause scene animation'
            }
          >
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
        </div>
      </section>
      {expanded && (
        <Dialog
          title="Atmospheric scene"
          className="scene-dialog"
          onClose={() => setExpanded(false)}
        >
          <div className="scene-stage">
            <AtmosScene
              {...sceneProps}
              wide
              windField={windField}
              wind={current.wind}
            />
            <div className="scene-caption">
              <span>{storm ? 'Alpine storm' : 'Alpine twilight'}</span>
              <button
                className="icon-button"
                onClick={onPause}
                aria-label={paused ? 'Play animation' : 'Pause animation'}
              >
                {paused ? <Play size={17} /> : <Pause size={17} />}
              </button>
            </div>
          </div>
          {current.wind?.direction != null && current.wind?.speed != null && (
            <div className="wind-control">
              <button
                disabled={paused}
                className="wind-toggle"
                aria-pressed={windField && !paused}
                onClick={() => setWindField(!windField)}
              >
                <Wind size={15} />
                Wind field
              </button>
              <span>
                {paused
                  ? 'Animation paused'
                  : formatWind(current.wind.speed, unit) +
                    ' from ' +
                    getWindDirection(current.wind.direction)}
              </span>
            </div>
          )}
          <p className="dialog-note">
            An alpine landscape interpreted through the current conditions. Move
            your pointer to explore its depth.
          </p>
        </Dialog>
      )}
    </>
  );
}
