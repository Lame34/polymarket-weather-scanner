import { useState, useEffect, useCallback, useRef } from 'react';
import { CONFIG } from '../constants/config';

export function useAutoRefresh(refreshFn, defaultEnabled = true) {
  const [enabled, setEnabled] = useState(defaultEnabled);
  const [interval, setIntervalTime] = useState(CONFIG.AUTO_REFRESH_INTERVAL);
  const [secondsUntilRefresh, setSecondsUntilRefresh] = useState(
    Math.floor(CONFIG.AUTO_REFRESH_INTERVAL / 1000)
  );
  const intervalRef = useRef(null);
  const countdownRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (countdownRef.current) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  const startTimers = useCallback(() => {
    clearTimers();

    if (!enabled) return;

    // Set initial countdown
    setSecondsUntilRefresh(Math.floor(interval / 1000));

    // Countdown timer (every second)
    countdownRef.current = setInterval(() => {
      setSecondsUntilRefresh(prev => {
        if (prev <= 1) {
          return Math.floor(interval / 1000);
        }
        return prev - 1;
      });
    }, 1000);

    // Refresh timer
    intervalRef.current = setInterval(() => {
      refreshFn();
    }, interval);
  }, [enabled, interval, refreshFn, clearTimers]);

  // Toggle auto-refresh
  const toggle = useCallback(() => {
    setEnabled(prev => !prev);
  }, []);

  // Update interval
  const updateInterval = useCallback((newInterval) => {
    setIntervalTime(newInterval);
    setSecondsUntilRefresh(Math.floor(newInterval / 1000));
  }, []);

  // Manual refresh (resets timer)
  const manualRefresh = useCallback(() => {
    refreshFn();
    setSecondsUntilRefresh(Math.floor(interval / 1000));
  }, [refreshFn, interval]);

  // Start/stop timers when enabled changes
  useEffect(() => {
    startTimers();
    return clearTimers;
  }, [startTimers, clearTimers]);

  return {
    enabled,
    toggle,
    interval,
    setInterval: updateInterval,
    secondsUntilRefresh,
    manualRefresh,
  };
}
