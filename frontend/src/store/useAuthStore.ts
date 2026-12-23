import { create } from 'zustand';
import type { User } from '@/types/auth';
import type { LoginFormData, RegisterFormData } from '@/schemas/auth.schema';
import { queryClient } from '@/lib/queryClient';
import { toast } from 'sonner';
import { DEFAULT_SESSION_TIMEOUT_MS, SESSION_MESSAGES } from '@/constant/session.constants';
import { STORE_CONSTANTS } from '@/store/constants/useStoreConstant';
import {
  extractApiErrorMessage,
  registerAuthFailureHandler,
  setAccessToken,
} from '@/services/apiClient';
import {
  getMeApi,
  loginApi,
  logoutApi,
  mapApiUserToFrontendUser,
  refreshApi,
  registerApi,
  resendOtpApi,
  verifyOtpApi,
  type ApiUserPreferences,
  type LoginResponseData,
} from '@/services/authService';
import { useThemeStore } from '@/store/useThemeStore';

function applyAuthPreferences(
  preferences: ApiUserPreferences | undefined,
  setSessionTimeout: (durationMs: number) => void,
) {
  if (!preferences) return;
  useThemeStore.getState().hydratePreferences(preferences);
  if (typeof preferences.sessionTimeoutMinutes === 'number') {
    setSessionTimeout(preferences.sessionTimeoutMinutes * 60 * 1000);
  }
}

function isOtpChallengeResponse(
  data: LoginResponseData,
): data is Extract<LoginResponseData, { otpRequired: true }> {
  return 'otpRequired' in data && data.otpRequired === true;
}

export interface PendingOtpSession {
  otpToken: string;
  email: string;
  expiresInSeconds: number;
  portal: 'staff' | 'employee';
}

// ─── Store shape ─────────────────────────────────────────────────────────────
export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitializing: boolean;
  error: string | null;
  pendingOtp: PendingOtpSession | null;

  // Session Timeout State (in-memory)
  sessionTimeoutDuration: number;
  lastActivity: number;
  isSessionExpired: boolean;

  // Actions
  initializeAuth: () => Promise<User | null>;
  login: (credentials: LoginFormData) => Promise<boolean>;
  loginAsEmployee: (credentials: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }) => Promise<{ success: boolean; otpRequired?: boolean; error?: string }>;
  verifyOtp: (otp: string) => Promise<{ success: boolean; error?: string }>;
  resendOtp: () => Promise<{ success: boolean; error?: string }>;
  clearPendingOtp: () => void;
  register: (data: RegisterFormData) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  clearError: () => void;
  updateUser: (updates: Partial<User>) => void;

  // Session Actions
  setSessionTimeoutDuration: (durationMs: number) => void;
  updateActivity: () => void;
  checkSession: (options?: { showToast?: boolean; customMessage?: string }) => boolean;
  expireSession: (options?: { reason?: string; showToast?: boolean }) => void;
  resetSessionState: () => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────
/**
 * @description: In-memory Zustand store managing API-based authentication for all portals
 *               (Admin, Manager, Viewer, and Employee) via JWT + HTTP-only refresh token.
 */
export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: false,
  isInitializing: false,
  error: null,
  pendingOtp: null,

  sessionTimeoutDuration: DEFAULT_SESSION_TIMEOUT_MS,
  lastActivity: Date.now(),
  isSessionExpired: false,

  initializeAuth: async () => {
    set({ isInitializing: true });
    try {
      const { accessToken } = await refreshApi();
      setAccessToken(accessToken);

      const { user: apiUser, preferences } = await getMeApi();
      const mappedUser = mapApiUserToFrontendUser(apiUser);

      applyAuthPreferences(preferences ?? apiUser.preferences, get().setSessionTimeoutDuration);

      set({
        user: mappedUser,
        accessToken,
        isAuthenticated: true,
        isInitializing: false,
        isSessionExpired: false,
        lastActivity: Date.now(),
        error: null,
      });

      return mappedUser;
    } catch {
      setAccessToken(null);
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isInitializing: false,
      });
      return null;
    }
  },

  login: async (credentials: LoginFormData) => {
    set({ isLoading: true, error: null });

    try {
      const responseData = await loginApi({
        email: credentials.email.trim(),
        password: credentials.password,
        rememberMe: credentials.rememberMe,
      });

      if (isOtpChallengeResponse(responseData)) {
        set({
          pendingOtp: {
            otpToken: responseData.otpToken,
            email: responseData.email,
            expiresInSeconds: responseData.expiresInSeconds,
            portal: 'staff',
          },
          isLoading: false,
          error: null,
        });
        return true;
      }

      setAccessToken(responseData.accessToken);
      const mappedUser = mapApiUserToFrontendUser(responseData.user);

      applyAuthPreferences(
        responseData.preferences ?? responseData.user.preferences,
        get().setSessionTimeoutDuration,
      );

      set({
        user: mappedUser,
        accessToken: responseData.accessToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        pendingOtp: null,
        isSessionExpired: false,
        lastActivity: Date.now(),
      });
      return true;
    } catch (error) {
      const message = extractApiErrorMessage(
        error,
        STORE_CONSTANTS.AUTH.ERRORS.INVALID_CREDENTIALS,
      );
      set({
        isLoading: false,
        error: message,
      });
      return false;
    }
  },

  loginAsEmployee: async (credentials: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }) => {
    set({ isLoading: true, error: null });

    try {
      const responseData = await loginApi({
        email: credentials.email.trim(),
        password: credentials.password,
        rememberMe: credentials.rememberMe,
      });

      if (isOtpChallengeResponse(responseData)) {
        set({
          pendingOtp: {
            otpToken: responseData.otpToken,
            email: responseData.email,
            expiresInSeconds: responseData.expiresInSeconds,
            portal: 'employee',
          },
          isLoading: false,
          error: null,
        });
        return { success: true, otpRequired: true };
      }

      setAccessToken(responseData.accessToken);
      const mappedUser = mapApiUserToFrontendUser(responseData.user);

      applyAuthPreferences(
        responseData.preferences ?? responseData.user.preferences,
        get().setSessionTimeoutDuration,
      );

      set({
        user: mappedUser,
        accessToken: responseData.accessToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        pendingOtp: null,
        isSessionExpired: false,
        lastActivity: Date.now(),
      });

      return { success: true };
    } catch (error) {
      const message = extractApiErrorMessage(
        error,
        STORE_CONSTANTS.AUTH.ERRORS.EMPLOYEE_NOT_FOUND,
      );
      set({
        isLoading: false,
        error: message,
      });
      return { success: false, error: message };
    }
  },

  verifyOtp: async (otp: string) => {
    const pendingOtp = get().pendingOtp;
    if (!pendingOtp) {
      return { success: false, error: 'OTP session expired. Please sign in again.' };
    }

    set({ isLoading: true, error: null });

    try {
      const responseData = await verifyOtpApi({
        otpToken: pendingOtp.otpToken,
        otp: otp.trim(),
      });

      setAccessToken(responseData.accessToken);
      const mappedUser = mapApiUserToFrontendUser(responseData.user);

      applyAuthPreferences(
        responseData.preferences ?? responseData.user.preferences,
        get().setSessionTimeoutDuration,
      );

      set({
        user: mappedUser,
        accessToken: responseData.accessToken,
        isAuthenticated: true,
        isLoading: false,
        error: null,
        pendingOtp: null,
        isSessionExpired: false,
        lastActivity: Date.now(),
      });

      return { success: true };
    } catch (error) {
      const message = extractApiErrorMessage(error, 'Invalid OTP code. Please try again.');
      set({
        isLoading: false,
        error: message,
      });
      return { success: false, error: message };
    }
  },

  resendOtp: async () => {
    const pendingOtp = get().pendingOtp;
    if (!pendingOtp) {
      return { success: false, error: 'OTP session expired. Please sign in again.' };
    }

    set({ isLoading: true, error: null });

    try {
      const responseData = await resendOtpApi({
        otpToken: pendingOtp.otpToken,
      });

      set({
        pendingOtp: {
          ...pendingOtp,
          otpToken: responseData.otpToken,
          email: responseData.email,
          expiresInSeconds: responseData.expiresInSeconds,
        },
        isLoading: false,
        error: null,
      });

      return { success: true };
    } catch (error) {
      const message = extractApiErrorMessage(error, 'Unable to resend OTP. Please try again.');
      set({
        isLoading: false,
        error: message,
      });
      return { success: false, error: message };
    }
  },

  clearPendingOtp: () => {
    set({ pendingOtp: null, error: null });
  },

  register: async (data: RegisterFormData) => {
    set({ isLoading: true, error: null });

    try {
      await registerApi({
        fullName: data.name.trim(),
        email: data.email.trim().toLowerCase(),
        password: data.password,
        role: data.role,
      });

      set({
        isLoading: false,
        error: null,
      });

      return { success: true };
    } catch (error) {
      const message = extractApiErrorMessage(error, STORE_CONSTANTS.AUTH.ERRORS.EMAIL_EXISTS);
      set({ isLoading: false, error: null });
      return { success: false, error: message };
    }
  },

  logout: async () => {
    const currentToken = get().accessToken;
    try {
      if (currentToken) {
        await logoutApi();
      }
    } catch {
      // Proceed with local session cleanup even if the server session was already invalidated
    } finally {
      setAccessToken(null);
      queryClient.removeQueries({ queryKey: ['auth', 'me'] });
      useThemeStore.getState().resetPreferences();
      set({
        user: null,
        accessToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        isSessionExpired: false,
        sessionTimeoutDuration: DEFAULT_SESSION_TIMEOUT_MS,
      });
    }
  },

  clearError: () => {
    set({ error: null });
  },

  updateUser: (updates: Partial<User>) => {
    set((state) => ({
      user: state.user ? { ...state.user, ...updates } : null,
    }));
  },

  setSessionTimeoutDuration: (durationMs: number) => {
    const validDuration = Math.max(durationMs, STORE_CONSTANTS.AUTH.MIN_SESSION_TIMEOUT_MS);
    set({ sessionTimeoutDuration: validDuration });
  },

  updateActivity: () => {
    set({ lastActivity: Date.now(), isSessionExpired: false });
  },

  checkSession: (options?: { showToast?: boolean; customMessage?: string }) => {
    const state = get();
    if (!state.isAuthenticated) {
      if (state.isSessionExpired && options?.showToast) {
        toast.error(options.customMessage || SESSION_MESSAGES.EXPIRED_DEFAULT);
      }
      return false;
    }

    const now = Date.now();
    const elapsed = now - (state.lastActivity || now);

    if (elapsed >= state.sessionTimeoutDuration) {
      get().expireSession({
        showToast: options?.showToast ?? true,
        reason: options?.customMessage || SESSION_MESSAGES.EXPIRED_INACTIVITY,
      });
      return false;
    }

    return true;
  },

  expireSession: (options?: { reason?: string; showToast?: boolean }) => {
    const state = get();
    const reason = options?.reason || SESSION_MESSAGES.EXPIRED_DEFAULT;

    if (!state.isAuthenticated && state.isSessionExpired) {
      if (options?.showToast) {
        toast.error(reason);
      }
      return;
    }

    setAccessToken(null);

    set({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      isSessionExpired: true,
    });

    if (options?.showToast !== false) {
      toast.error(reason);
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent(STORE_CONSTANTS.AUTH.SESSION_EXPIRED_EVENT, {
          detail: { reason },
        }),
      );
    }
  },

  resetSessionState: () => {
    set({ isSessionExpired: false, lastActivity: Date.now() });
  },
}));

registerAuthFailureHandler(() => {
  useAuthStore.getState().expireSession({ showToast: true });
});
