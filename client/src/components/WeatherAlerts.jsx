import { memo } from 'react';

function WeatherAlerts({ alerts }) {
  if (!alerts || alerts.length === 0) return null;

  return (
    <div className="space-y-2 animate-slide-up">
      {alerts.map((alert, i) => (
        <div
          key={i}
          className="glass-card border-red-500/30 bg-red-500/10 p-4"
        >
          <div className="flex items-start gap-3">
            <span className="text-xl flex-shrink-0">⚠️</span>
            <div className="flex-1">
              <h4 className="font-semibold text-red-300 text-sm">{alert.event}</h4>
              <p className="text-white/60 text-xs mt-1 line-clamp-3">
                {alert.description?.slice(0, 200)}
                {alert.description?.length > 200 ? '...' : ''}
              </p>
              {alert.sender_name && (
                <p className="text-white/30 text-[10px] mt-2">Source: {alert.sender_name}</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default memo(WeatherAlerts);
