import { renderHook, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { useSessionTimeout } from '@/hooks/useSessionTimeout';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'sonner';
import { SESSION_STORAGE_KEYS, SESSION_MESSAGES } from '@/constant/session.constants';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
  },
}));

describe('useSessionTimeout Hook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
    localStorage.clear();

    useAuthStore.setState({
      user: {
        id: 'usr_admin_01',
        name: 'Admin User',
        email: 'admin@assetops.com',
        role: 'ADMIN',
      },
      isAuthenticated: true,
      isLoading: false,
      error: null,
      sessionTimeoutDuration: 15 * 60 * 1000, // 15 mins
      lastActivity: Date.now(),
      isSessionExpired: false,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should initialize with remaining time when authenticated', () => {
    const { result } = renderHook(() => useSessionTimeout());

    expect(result.current.remainingMs).toBeGreaterThan(0);
    expect(result.current.formattedRemaining).toContain('m');
    expect(result.current.isSessionExpired).toBe(false);
  });

  it('should trigger handleExpire and redirect to /login when timeout is reached', () => {
    renderHook(() => useSessionTimeout({ autoRedirect: true }));

    // Fast-forward past 15 minutes of inactivity
    act(() => {
      vi.advanceTimersByTime(15 * 60 * 1000 + 1000);
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isSessionExpired).toBe(true);
    expect(mockNavigate).toHaveBeenCalledWith('/login', {
      replace: true,
      state: { sessionExpired: true },
    });
    expect(toast.error).toHaveBeenCalledWith(SESSION_MESSAGES.EXPIRED_INACTIVITY);
  });

  it('should reset inactivity when user interactions occur (e.g., keydown, mousemove)', () => {
    renderHook(() => useSessionTimeout({ throttleMs: 500 }));

    const initialActivity = useAuthStore.getState().lastActivity;

    // Advance 5 minutes
    act(() => {
      vi.advanceTimersByTime(5 * 60 * 1000);
    });

    // Fire user interaction event
    act(() => {
      window.dispatchEvent(new MouseEvent('mousemove'));
    });

    const updatedActivity = useAuthStore.getState().lastActivity;
    expect(updatedActivity).toBeGreaterThan(initialActivity);
  });

  it('should sync activity across browser tabs via storage event', () => {
    renderHook(() => useSessionTimeout());

    const initialActivity = useAuthStore.getState().lastActivity;
    const newTimestamp = Date.now() + 10000;

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: SESSION_STORAGE_KEYS.LAST_ACTIVITY,
          newValue: String(newTimestamp),
        }),
      );
    });

    expect(useAuthStore.getState().lastActivity).toBe(newTimestamp);
    expect(useAuthStore.getState().lastActivity).toBeGreaterThan(initialActivity);
  });

  it('should clean up listeners and timers on unmount', () => {
    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useSessionTimeout());

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalled();
  });
});
