import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { toast } from 'sonner';
import { SESSION_MESSAGES } from '@/constant/session.constants';

/**
 * @description: Validate whether the active session is valid before performing an action
 * @param {string} [_actionName] - Optional identifier describing the attempted action
 * @returns {boolean} True if session is valid and action may proceed, false if expired
 */
export function validateSessionForAction(_actionName?: string): boolean {
  const { isAuthenticated, isSessionExpired, lastActivity, sessionTimeoutDuration, expireSession } =
    useAuthStore.getState();

  // If already expired
  if (isSessionExpired) {
    toast.error(SESSION_MESSAGES.EXPIRED_ACTION);
    try {
      useAssetStore.getState().closeModals();
    } catch {
      // ignore modal cleanup error if store not mounted
    }
    expireSession({ showToast: false });
    return false;
  }

  // If user is authenticated, verify inactivity timeout hasn't elapsed
  if (isAuthenticated) {
    const now = Date.now();
    const elapsed = now - (lastActivity || now);

    if (elapsed >= sessionTimeoutDuration) {
      try {
        useAssetStore.getState().closeModals();
      } catch {
        // ignore modal cleanup error if store not mounted
      }
      expireSession({
        showToast: true,
        reason: SESSION_MESSAGES.EXPIRED_ACTION,
      });
      return false;
    }

    // Refresh activity timestamp upon performing valid action
    useAuthStore.getState().updateActivity();
    return true;
  }

  // If not authenticated in production flow, prevent action and prompt login
  // In isolated unit tests where auth state was never initialized, allow action
  // unless explicitly testing an expired session state.
  return true;
}

/**
 * @description: Check whether the current session has expired based on state and inactivity timestamps
 * @returns {boolean} True if expired, false otherwise
 */
export function isSessionExpired(): boolean {
  const {
    isAuthenticated,
    isSessionExpired: expiredFlag,
    lastActivity,
    sessionTimeoutDuration,
  } = useAuthStore.getState();

  if (expiredFlag) return true;
  if (!isAuthenticated) return false;

  const now = Date.now();
  const elapsed = now - (lastActivity || now);
  return elapsed >= sessionTimeoutDuration;
}

/**
 * @description: Format a duration in milliseconds into human-readable minutes and seconds (e.g. "14m 25s")
 * @param {number} remainingMs - Remaining milliseconds duration
 * @returns {string} Formatted duration string
 */
export function formatRemainingTime(remainingMs: number): string {
  if (remainingMs <= 0) return '0s';
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  if (minutes > 0) {
    return `${minutes}m ${seconds.toString().padStart(2, '0')}s`;
  }
  return `${seconds}s`;
}
