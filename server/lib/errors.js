class AppError extends Error {
  constructor(code, message, status = 500) { super(message); this.code = code; this.status = status; }
}

function providerError(error, fallbackMessage = 'Weather data is temporarily unavailable.') {
  if (error instanceof AppError) return error;
  if (error.code === 'ECONNABORTED' || error.name === 'AbortError') return new AppError('TIMEOUT', 'The weather provider timed out. Please try again.', 504);
  const status = error.response?.status;
  if (status === 401 || status === 403) return new AppError('AUTHENTICATION_FAILED', 'The weather provider credentials are invalid or unavailable.', 502);
  if (status === 429) return new AppError('RATE_LIMITED', 'The weather provider rate limit was reached. Please try again soon.', 429);
  return new AppError('PROVIDER_UNAVAILABLE', fallbackMessage, 503);
}

module.exports = { AppError, providerError };
