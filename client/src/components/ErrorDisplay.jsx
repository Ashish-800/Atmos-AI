import { memo } from 'react';

function ErrorDisplay({ message, onRetry }) {
  return (
    <div className="glass-card p-8 text-center animate-fade-in">
      <div className="text-5xl mb-4">⚡</div>
      <h3 className="text-xl font-semibold text-white mb-2">Something went wrong</h3>
      <p className="text-white/50 text-sm mb-6 max-w-md mx-auto">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="glass-button">
          Try Again
        </button>
      )}
    </div>
  );
}

export default memo(ErrorDisplay);
