import { memo } from 'react';
import { getAQIInfo } from '../utils/weather';

function AirQualityCard({ airQuality }) {
  if (!airQuality) return null;

  const info = getAQIInfo(airQuality.aqi);

  const pollutants = [
    { label: 'PM2.5', value: airQuality.pm2_5, unit: 'μg/m³' },
    { label: 'PM10', value: airQuality.pm10, unit: 'μg/m³' },
    { label: 'O₃', value: airQuality.o3, unit: 'μg/m³' },
    { label: 'NO₂', value: airQuality.no2, unit: 'μg/m³' },
    { label: 'CO', value: airQuality.co, unit: 'μg/m³' },
    { label: 'SO₂', value: airQuality.so2, unit: 'μg/m³' },
  ].filter((p) => p.value != null);

  return (
    <div className="glass-card p-5 animate-slide-up">
      <h3 className="text-white/60 text-sm font-medium tracking-wide uppercase mb-4">
        Air Quality
      </h3>

      {/* AQI badge */}
      <div className="flex items-center gap-4 mb-4">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold"
          style={{ background: info.bg, color: info.color }}
        >
          {airQuality.aqi}
        </div>
        <div>
          <div className="text-lg font-semibold" style={{ color: info.color }}>
            {info.label}
          </div>
          <div className="text-xs text-white/50">
            {getAQIDescription(airQuality.aqi)}
          </div>
        </div>
      </div>

      {/* Pollutant bars */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {pollutants.map((p) => (
          <div key={p.label} className="text-center">
            <div className="text-xs text-white/40">{p.label}</div>
            <div className="text-sm font-semibold text-white mt-0.5">
              {typeof p.value === 'number' ? p.value.toFixed(1) : p.value}
            </div>
            <div className="text-[10px] text-white/30">{p.unit}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function getAQIDescription(aqi) {
  const descriptions = {
    1: 'Air quality is satisfactory, no health risk.',
    2: 'Acceptable. Sensitive individuals should reduce outdoor activity.',
    3: 'Moderate. May cause discomfort for sensitive groups.',
    4: 'Poor. Health effects possible for everyone.',
    5: 'Very poor. Health alert: everyone may experience effects.',
  };
  return descriptions[aqi] || descriptions[3];
}

export default memo(AirQualityCard);
