import './WeatherSymbol.css';

const symbolKinds = {
  '01': 'clear',
  '02': 'partly',
  '03': 'cloudy',
  '04': 'overcast',
  '09': 'showers',
  '10': 'rain',
  '11': 'storm',
  '13': 'snow',
  '50': 'mist',
};

/** OpenWeather icon codes select the condition and day/night lighting. */
export default function WeatherSymbol({ icon = '01d', size = 36, label, className = '' }) {
  const code = String(icon || '01d');
  if (/^(?:https:)?\/\/cdn\.weatherapi\.com\/weather\//.test(code)) {
    return <img className={className} width={size} height={size} alt={label || ''} src={code.startsWith('//') ? 'https:' + code : code} />;
  }
  const kind = symbolKinds[code.slice(0, 2)] || 'cloudy';
  const night = code.endsWith('n');
  const hasSky = kind === 'clear' || kind === 'partly';
  const hasRain = kind === 'showers' || kind === 'rain';

  return (
    <span
      className={`wx-symbol wx-symbol--${kind} ${className}`}
      style={{ width: size, height: size }}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      {hasSky && (night ? (
        <span className="wx-symbol__moon" />
      ) : (
        <span className="wx-symbol__sun">
          {Array.from({ length: 8 }, (_, index) => (
            <i key={index} style={{ '--ray-angle': `${index * 45}deg` }} />
          ))}
          <b />
        </span>
      ))}
      {kind === 'overcast' && <span className="wx-symbol__back-cloud" />}
      {kind !== 'clear' && <span className="wx-symbol__cloud" />}
      {hasRain && <span className="wx-symbol__rain"><i /><i /><i /></span>}
      {kind === 'snow' && <span className="wx-symbol__snow"><i /><i /><i /></span>}
      {kind === 'storm' && <span className="wx-symbol__bolt" />}
      {kind === 'mist' && <span className="wx-symbol__mist"><i /><i /></span>}
    </span>
  );
}
