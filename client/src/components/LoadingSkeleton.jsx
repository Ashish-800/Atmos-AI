import { memo } from 'react';

function LoadingSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Current weather skeleton */}
      <div className="glass-card p-8">
        <div className="skeleton h-4 w-32 mb-6 rounded" />
        <div className="flex items-center gap-6">
          <div className="skeleton w-24 h-24 rounded-2xl" />
          <div>
            <div className="skeleton h-16 w-40 rounded-xl mb-2" />
            <div className="skeleton h-4 w-24 rounded" />
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4 mt-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Hourly skeleton */}
      <div>
        <div className="skeleton h-4 w-28 mb-4 rounded" />
        <div className="flex gap-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="skeleton h-20 w-20 rounded-xl" />
          ))}
        </div>
        <div className="skeleton h-40 rounded-xl mt-4" />
      </div>

      {/* Daily skeleton */}
      <div>
        <div className="skeleton h-4 w-28 mb-4 rounded" />
        {[...Array(5)].map((_, i) => (
          <div key={i} className="skeleton h-14 rounded-xl mb-2" />
        ))}
      </div>
    </div>
  );
}

export default memo(LoadingSkeleton);
