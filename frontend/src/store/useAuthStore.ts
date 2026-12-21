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
  type ApiUserPreferences,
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

// ─── Store shape ─────────────────────────────────────────────────────────────
export interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitializing: boolean;
  error: string | null;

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
  }) => Promise<{ success: boolean; error?: string }>;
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
