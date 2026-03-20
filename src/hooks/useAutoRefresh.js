import { useEffect, useRef } from 'react';
import { dashboardConfig } from '../config/dashboardConfig.js';

/**
 * Calls the provided callback on a fixed interval when enabled.
 * Uses a stable ref so changing `onRefresh` does NOT restart the interval.
 */
export function useAutoRefresh(onRefresh, enabled) {
  const callbackRef = useRef(onRefresh);

  // Keep ref up-to-date without resetting the interval
  useEffect(() => {
    callbackRef.current = onRefresh;
  }, [onRefresh]);

  useEffect(() => {
    if (!enabled) return;

    const intervalId = setInterval(() => {
      callbackRef.current();
    }, dashboardConfig.autoRefresh.intervalMs);

    return () => clearInterval(intervalId);
  }, [enabled]); // only restart when enabled changes
}
