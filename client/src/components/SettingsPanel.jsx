import { useState, memo } from 'react';
import { getSettings, saveSettings } from '../utils/storage';

function SettingsPanel({ onClose }) {
  const [settings, setSettings] = useState(getSettings());

  const update = (key, value) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    saveSettings(updated);
  };

  const updateAlert = (key, value) => {
    const updated = {
      ...settings,
      alerts: { ...settings.alerts, [key]: value },
    };
    setSettings(updated);
    saveSettings(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="glass-card p-6 w-full max-w-md relative z-10 animate-slide-up">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-display font-semibold gradient-text">Settings</h2>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors text-xl">
            ✕
          </button>
        </div>

        <div className="space-y-5">
          {/* Units */}
          <div>
            <label className="text-sm text-white/60 block mb-2">Temperature Units</label>
            <div className="flex gap-2">
              <UnitButton
                active={settings.units === 'metric'}
                onClick={() => update('units', 'metric')}
                label="°C Metric"
              />
              <UnitButton
                active={settings.units === 'imperial'}
                onClick={() => update('units', 'imperial')}
                label="°F Imperial"
              />
            </div>
          </div>

          {/* Reduced Effects */}
          <ToggleSetting
            label="Reduced Effects Mode"
            description="Disable Three.js animations for better performance"
            value={settings.reducedEffects}
            onChange={(v) => update('reducedEffects', v)}
          />

          {/* Alert Settings */}
          <div>
            <label className="text-sm text-white/60 block mb-3">Smart Reminders</label>
            <div className="space-y-2">
              <ToggleSetting
                label="Rain alert"
                value={settings.alerts.rain}
                onChange={(v) => updateAlert('rain', v)}
                compact
              />
              <ToggleSetting
                label="Extreme heat warning"
                value={settings.alerts.extremeHeat}
                onChange={(v) => updateAlert('extremeHeat', v)}
                compact
              />
              <ToggleSetting
                label="Cold alert"
                value={settings.alerts.cold}
                onChange={(v) => updateAlert('cold', v)}
                compact
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function UnitButton({ active, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all ${
        active
          ? 'bg-atmos-500/20 border-atmos-400/40 text-atmos-300'
          : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10'
      }`}
    >
      {label}
    </button>
  );
}

function ToggleSetting({ label, description, value, onChange, compact }) {
  return (
    <div className={`flex items-center justify-between ${compact ? 'py-1' : 'py-2'}`}>
      <div>
        <div className={`${compact ? 'text-xs' : 'text-sm'} text-white/80`}>{label}</div>
        {description && <div className="text-[10px] text-white/40 mt-0.5">{description}</div>}
      </div>
      <button
        onClick={() => onChange(!value)}
        className={`w-10 h-5 rounded-full transition-all relative ${
          value ? 'bg-atmos-500' : 'bg-white/15'
        }`}
      >
        <span
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
            value ? 'left-5' : 'left-0.5'
          }`}
        />
      </button>
    </div>
  );
}

export default memo(SettingsPanel);
