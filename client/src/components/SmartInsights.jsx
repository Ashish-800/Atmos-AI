import { memo } from 'react';
import { getOutfitRecommendation, getWeatherSummary } from '../utils/recommendations';

function SmartInsights({ weather }) {
  if (!weather?.current) return null;

  const recommendations = getOutfitRecommendation(weather);
  const summary = getWeatherSummary(weather);

  if (recommendations.length === 0) return null;

  return (
    <div className="glass-card p-5 animate-slide-up">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-atmos-500/30 to-purple-500/30 flex items-center justify-center text-sm">
          🧠
        </div>
        <h3 className="text-white/60 text-sm font-medium tracking-wide uppercase">
          Atmos AI Insights
        </h3>
      </div>

      {/* Summary */}
      <p className="text-white/70 text-sm mb-4">{summary}</p>

      {/* Recommendations */}
      <div className="space-y-2">
        {recommendations.map((rec, i) => (
          <div
            key={i}
            className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
              rec.priority === 'high'
                ? 'bg-red-500/10 border-red-500/20'
                : rec.priority === 'medium'
                ? 'bg-amber-500/10 border-amber-500/20'
                : 'bg-white/5 border-white/10'
            }`}
          >
            <span className="text-xl flex-shrink-0">{rec.icon}</span>
            <p className="text-sm text-white/80">{rec.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-3 text-[10px] text-white/30 text-right">
        Powered by Atmos AI
      </div>
    </div>
  );
}

export default memo(SmartInsights);
