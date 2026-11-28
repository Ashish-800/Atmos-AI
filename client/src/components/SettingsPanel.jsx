import Dialog from './Dialog';
export default function SettingsPanel({ settings, update, onClose }) {
  return (
    <Dialog title="Preferences" onClose={onClose}>
      <div className="setting-row">
        <span>Measurement units</span>
        <div className="metric-switch">
          {['metric', 'imperial'].map((unit) => (
            <button
              key={unit}
              aria-pressed={settings.units === unit}
              onClick={() => update({ units: unit })}
            >
              {unit === 'metric' ? '°C' : '°F'}
            </button>
          ))}
        </div>
      </div>
      <label className="setting-row">
        Reduce motion
        <input
          type="checkbox"
          checked={settings.reducedEffects}
          onChange={(e) => update({ reducedEffects: e.target.checked })}
        />
      </label>
      <h3 className="settings-label">Briefing reminders</h3>
      {Object.entries({
        rain: 'Rain',
        extremeHeat: 'Extreme heat',
        cold: 'Cold weather',
      }).map(([key, label]) => (
        <label key={key} className="setting-row">
          {label}
          <input
            type="checkbox"
            checked={settings.alerts[key]}
            onChange={(e) =>
              update({
                alerts: { ...settings.alerts, [key]: e.target.checked },
              })
            }
          />
        </label>
      ))}
    </Dialog>
  );
}
