import { useEffect, useRef, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import {
  ACTIVITY_TRACKING_EVENTS,
  SESSION_STORAGE_KEYS,
  SESSION_MESSAGES,
} from '@/constant/session.constants';
import { formatRemainingTime } from '@/utils/session';

interface UseSessionTimeoutOptions {
  throttleMs?: number;
  autoRedirect?: boolean;
  enableCountdown?: boolean;
}

/**
 * @description: Custom hook that monitors user activity and handles automatic session timeout
 * @param {UseSessionTimeoutOptions} [options={}] - Options configuring throttle, redirect, and countdown
 * @returns {{ remainingMs: number; remainingFormatted: string; isExpired: boolean; resetActivity: () => void }} Session countdown and reset utilities
 */
export function useSessionTimeout(options: UseSessionTimeoutOptions = {}) {
  const { throttleMs = 1000, autoRedirect = true, enableCountdown = true } = options;

  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const lastActivity = useAuthStore((state) => state.lastActivity);
  const sessionTimeoutDuration = useAuthStore((state) => state.sessionTimeoutDuration);
  const isSessionExpired = useAuthStore((state) => state.isSessionExpired);
  const updateActivity = useAuthStore((state) => state.updateActivity);
  const expireSession = useAuthStore((state) => state.expireSession);

  const [remainingMs, setRemainingMs] = useState<number>(() => {
    if (!isAuthenticated) return 0;
    const elapsed = Date.now() - (lastActivity || Date.now());
    return Math.max(0, sessionTimeoutDuration - elapsed);
  });

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastEventRecordedRef = useRef<number>(0);

  const handleExpire = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }

    expireSession({
      showToast: true,
      reason: SESSION_MESSAGES.EXPIRED_INACTIVITY,
    });

    if (autoRedirect) {
      void navigate('/login', { replace: true, state: { sessionExpired: true } });
    }
  }, [expireSession, autoRedirect, navigate]);

  // Main inactivity timer management
  useEffect(() => {
    if (!isAuthenticated) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      setRemainingMs(0);
      return;
    }

    const checkAndSchedule = () => {
      const now = Date.now();
      const elapsed = now - (useAuthStore.getState().lastActivity || now);
      const remaining = sessionTimeoutDuration - elapsed;

      setRemainingMs(Math.max(0, remaining));

      if (remaining <= 0) {
        handleExpire();
        return;
      }

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        const currentElapsed = Date.now() - (useAuthStore.getState().lastActivity || Date.now());
        if (currentElapsed >= sessionTimeoutDuration) {
          handleExpire();
        } else {
          checkAndSchedule();
        }
      }, remaining);
    };

    checkAndSchedule();

    // Secondary countdown updater for UI indicators
    if (enableCountdown) {
      countdownIntervalRef.current = setInterval(() => {
        const now = Date.now();
        const currentLastActivity = useAuthStore.getState().lastActivity || now;
        const currentDuration = useAuthStore.getState().sessionTimeoutDuration;
        const elapsed = now - currentLastActivity;
        const remaining = Math.max(0, currentDuration - elapsed);
        setRemainingMs(remaining);

        if (remaining <= 0) {
          handleExpire();
        }
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
    };
  }, [isAuthenticated, lastActivity, sessionTimeoutDuration, handleExpire, enableCountdown]);

  // User activity event listeners with throttling
  useEffect(() => {
    if (!isAuthenticated) return;

    const onUserActivity = () => {
      const now = Date.now();
      if (now - lastEventRecordedRef.current < throttleMs) {
        return;
      }
      lastEventRecordedRef.current = now;
      updateActivity();
    };

    // Attach passive event listeners
    ACTIVITY_TRACKING_EVENTS.forEach((eventType) => {
      window.addEventListener(eventType, onUserActivity, { passive: true });
    });

    // Check expiration when switching back to this tab
    const onVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        const now = Date.now();
        const currentLastActivity = useAuthStore.getState().lastActivity || now;
        const currentDuration = useAuthStore.getState().sessionTimeoutDuration;
        const elapsed = now - currentLastActivity;

        if (elapsed >= currentDuration) {
          handleExpire();
        } else {
          onUserActivity();
        }
      }
    };

    document.addEventListener('visibilitychange', onVisibilityOrFocus);
    window.addEventListener('focus', onVisibilityOrFocus);

    // Synchronize activity across multiple browser tabs
    const onStorageSync = (event: StorageEvent) => {
      if (event.key === SESSION_STORAGE_KEYS.LAST_ACTIVITY && event.newValue) {
        const parsedTimestamp = parseInt(event.newValue, 10);
        if (!Number.isNaN(parsedTimestamp) && parsedTimestamp > 0) {
          useAuthStore.setState({ lastActivity: parsedTimestamp, isSessionExpired: false });
        }
      } else if (event.key === SESSION_STORAGE_KEYS.SESSION_EXPIRED) {
        if (autoRedirect) {
          void navigate('/login', { replace: true, state: { sessionExpired: true } });
        }
      }
    };

    window.addEventListener('storage', onStorageSync);

    // Listen for custom session-expired event dispatched from store actions
    const onCustomSessionExpired = () => {
      if (autoRedirect) {
        void navigate('/login', { replace: true, state: { sessionExpired: true } });
      }
    };

    window.addEventListener('assetops:session-expired', onCustomSessionExpired);

    return () => {
      ACTIVITY_TRACKING_EVENTS.forEach((eventType) => {
        window.removeEventListener(eventType, onUserActivity);
      });
      document.removeEventListener('visibilitychange', onVisibilityOrFocus);
      window.removeEventListener('focus', onVisibilityOrFocus);
      window.removeEventListener('storage', onStorageSync);
      window.removeEventListener('assetops:session-expired', onCustomSessionExpired);
    };
  }, [isAuthenticated, throttleMs, updateActivity, handleExpire, autoRedirect, navigate]);

  return {
    remainingMs,
    formattedRemaining: formatRemainingTime(remainingMs),
    isSessionExpired,
    sessionTimeoutDuration,
  };
}
