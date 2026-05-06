import { useState, useEffect } from 'react';
import { rateLimitState } from '../api/client';

/**
 * Exposes the current API rate-limit state parsed from response headers.
 * (X-RateLimit-Limit, X-RateLimit-Remaining, Retry-After)
 */
export function useRateLimit() {
  const [state, setState] = useState({ ...rateLimitState });

  useEffect(() => {
    const id = setInterval(() => {
      if (
        state.limit !== rateLimitState.limit ||
        state.remaining !== rateLimitState.remaining ||
        state.retryAfter !== rateLimitState.retryAfter
      ) {
        setState({ ...rateLimitState });
      }
    }, 500);
    return () => clearInterval(id);
  }, [state]);

  const isLimited = state.retryAfter !== null;
  const usagePercent =
    state.limit && state.remaining !== null
      ? Math.round(((state.limit - state.remaining) / state.limit) * 100)
      : 0;

  return { ...state, isLimited, usagePercent };
}
