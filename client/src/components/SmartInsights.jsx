import { useState } from 'react';
import {
  Sparkles,
  ChevronRight,
  Shirt,
  Wind,
  Umbrella,
  Sunrise,
  Activity,
} from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import Dialog from './Dialog';
import StarBorder from './StarBorder';
import { formatTime, formatTemperature } from '../utils/weather';

function AtmosWave() {
  // A folded surface seen edge-on, drawn as fine illuminated contour lines.
  return (
    <svg
      className="atmos-wave"
      viewBox="0 0 420 100"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wave-color">
          <stop stopColor="#7153df" stopOpacity=".1" />
          <stop offset=".28" stopColor="#a383ff" />
          <stop offset=".67" stopColor="#dbc7ff" />
          <stop offset="1" stopColor="#957bc6" stopOpacity=".14" />
        </linearGradient>
      </defs>
      {Array.from({ length: 30 }, (_, row) => {
        const points = Array.from({ length: 85 }, (_, col) => {
          const x = col * 5;
          const y =
            49 +
            Math.sin(x / 51 + row / 13) * (12 + 10 * Math.sin(x / 112)) +
            Math.sin(x / 81 - row / 17) * 13 +
            row * 0.74;
          return (col ? 'L' : 'M') + x + ' ' + y.toFixed(2);
        }).join(' ');
        return (
          <path
            key={row}
            d={points}
            stroke="url(#wave-color)"
            fill="none"
            strokeWidth=".95"
          />
        );
      })}
    </svg>
  );
}
export default function SmartInsights({
  intelligence,
  reminders,
  weather,
  unit,
  paused,
}) {
  const [open, setOpen] = useState(false);
  const narrative = intelligence?.weatherNarrative;
  const allowed = {
    umbrella: reminders.rain,
    jacket: reminders.cold,
    hydration: reminders.extremeHeat,
  };
  const recommendations = (intelligence?.recommendations || []).filter(
    (rec) => allowed[rec.type] !== false,
  );
  const summary = (
    narrative?.summary || 'Detailed insights are unavailable for this forecast.'
  ).replace(/(-?\d+)°C/g, (_, n) => formatTemperature(Number(n), unit));
  const icons = {
    umbrella: Umbrella,
    wind: Wind,
    jacket: Shirt,
    commute: Shirt,
  };
  return (
    <SpotlightCard
      className="panel insights"
      spotlightColor="#bb92ff"
      intensity={0.1}
    >
      <div className="card-heading">
        <div className="panel-title">
          <Sparkles />
          <h2>Atmos insights</h2>
        </div>
        <span className="ai-chip">AI</span>
      </div>
      <AtmosWave />
      <p className="insight-summary">{summary}</p>
      <div className="brief-action">
        {paused ? (
          <button className="insight-link" onClick={() => setOpen(true)}>
            View briefing <ChevronRight size={15} />
          </button>
        ) : (
          <StarBorder
            className="insight-link"
            color="#c0a5ff"
            borderColor="#574668"
            backgroundColor="#30273f"
            radius={8}
            duration={8}
            glow={0.2}
            onClick={() => setOpen(true)}
          >
            View briefing <ChevronRight size={15} />
          </StarBorder>
        )}
      </div>
      {open && (
        <Dialog title="Weather briefing" onClose={() => setOpen(false)}>
          <p className="brief-summary">{summary}</p>
          {recommendations.map((rec, i) => {
            const Icon = icons[rec.type] || Activity;
            return (
              <p className="brief-row" key={i}>
                <Icon size={18} />
                {rec.text}
              </p>
            );
          })}
          {narrative?.bestOutdoorWindow && (
            <p className="brief-row">
              <Activity size={18} />
              Outdoor outlook for the {narrative.bestOutdoorWindow.period}:{' '}
              {narrative.bestOutdoorWindow.reason}.
            </p>
          )}
          <p className="brief-row">
            <Sunrise size={18} />
            Sunrise{' '}
            {formatTime(
              weather.astronomy.sunrise,
              weather.timezone.offsetSeconds,
            )}{' '}
            · Sunset{' '}
            {formatTime(
              weather.astronomy.sunset,
              weather.timezone.offsetSeconds,
            )}
          </p>
          <p className="dialog-note">
            Insights are derived from the displayed forecast.
          </p>
        </Dialog>
      )}
    </SpotlightCard>
  );
}
