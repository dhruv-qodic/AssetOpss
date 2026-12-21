import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAuthStore } from '@/store/useAuthStore';
import * as authService from '@/services/authService';

vi.mock('@/services/authService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/authService')>();
  return {
    ...actual,
    loginApi: vi.fn(),
    registerApi: vi.fn(),
    refreshApi: vi.fn(),
    getMeApi: vi.fn(),
    logoutApi: vi.fn().mockResolvedValue(undefined),
  };
});

describe('store/useAuthStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  });

  it('should initialize with default empty authentication state', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should handle successful API login with valid credentials', async () => {
    vi.mocked(authService.loginApi).mockResolvedValueOnce({
      accessToken: 'jwt-access-token',
      user: {
        id: 'usr_admin_01',
        employeeCode: 'ADM-001',
        fullName: 'Dhruv Faldu',
        email: 'admin@assetops.com',
        role: 'ADMIN',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
        department: 'IT Administration',
        designation: 'System Administrator',
        phone: '+1 (555) 019-2834',
        isActive: true,
      },
    });

    const result = await useAuthStore.getState().login({
      email: '  ADMIN@ASSETOPS.COM  ',
      password: 'Password@123',
      rememberMe: false,
    });

    expect(result).toBe(true);
    expect(authService.loginApi).toHaveBeenCalledWith({
      email: 'ADMIN@ASSETOPS.COM',
      password: 'Password@123',
      rememberMe: false,
    });

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.accessToken).toBe('jwt-access-token');
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.user).toEqual({
      id: 'usr_admin_01',
      name: 'Dhruv Faldu',
      email: 'admin@assetops.com',
      role: 'ADMIN',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Felix',
      employeeId: 'ADM-001',
      department: 'IT Administration',
      position: 'System Administrator',
      phone: '+1 (555) 019-2834',
      status: 'ACTIVE',
    });
  });

  it('should set error state and return false when API login fails', async () => {
    vi.mocked(authService.loginApi).mockRejectedValueOnce(
      new Error('Invalid email/employee code or password.'),
    );

    const result = await useAuthStore.getState().login({
      email: 'wrong@assetops.com',
      password: 'wrongpassword',
      rememberMe: false,
    });

    expect(result).toBe(false);
    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(state.isLoading).toBe(false);
    expect(state.error).toBe('Invalid email/employee code or password.');
  });

  it('should reset user state and call logoutApi upon logout', async () => {
    useAuthStore.setState({
      user: {
        id: 'usr_admin_01',
        name: 'Dhruv Faldu',
        email: 'admin@assetops.com',
        role: 'ADMIN',
      },
      accessToken: 'jwt-access-token',
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });

    await useAuthStore.getState().logout();

    expect(authService.logoutApi).toHaveBeenCalledTimes(1);
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.accessToken).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.error).toBeNull();
  });

  it('should clear error message when clearError is called', () => {
    useAuthStore.setState({
      error: 'Some error message',
    });

    useAuthStore.getState().clearError();

    expect(useAuthStore.getState().error).toBeNull();
  });

  describe('User Registration via API', () => {
    it('should successfully register a new user with chosen role', async () => {
      vi.mocked(authService.registerApi).mockResolvedValueOnce({
        accessToken: 'jwt-reg-token',
        user: {
          id: 'usr_mgr_01',
          employeeCode: 'EMP-1234',
          fullName: 'Alice Developer',
          email: 'alice@assetops.com',
          role: 'MANAGER',
          isActive: true,
        },
      });

      const result = await useAuthStore.getState().register({
        name: 'Alice Developer',
        email: 'alice@assetops.com',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'MANAGER',
      });

      expect(result.success).toBe(true);
      expect(authService.registerApi).toHaveBeenCalledWith({
        fullName: 'Alice Developer',
        email: 'alice@assetops.com',
        password: 'Password@123',
        role: 'MANAGER',
      });
    });

    it('should return error when API rejects duplicate email registration', async () => {
      vi.mocked(authService.registerApi).mockRejectedValueOnce(
        new Error('An account with this email already exists.'),
      );

      const result = await useAuthStore.getState().register({
        name: 'Imposter Admin',
        email: 'admin@assetops.com',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        role: 'ADMIN',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('An account with this email already exists.');
    });
  });

  describe('Session Bootstrap (Refresh Token + /me)', () => {
    it('should refresh access token and hydrate user via /auth/me on page reload', async () => {
      vi.mocked(authService.refreshApi).mockResolvedValueOnce({
        accessToken: 'refreshed-jwt-token',
      });
      vi.mocked(authService.getMeApi).mockResolvedValueOnce({
        user: {
          id: 'usr_admin_01',
          employeeCode: 'ADM-001',
          fullName: 'Dhruv Faldu',
          email: 'admin@assetops.com',
          role: 'ADMIN',
          isActive: true,
        },
      });

      const user = await useAuthStore.getState().initializeAuth();

      expect(authService.refreshApi).toHaveBeenCalledTimes(1);
      expect(authService.getMeApi).toHaveBeenCalledTimes(1);
      expect(user?.email).toBe('admin@assetops.com');
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
      expect(useAuthStore.getState().accessToken).toBe('refreshed-jwt-token');
      expect(useAuthStore.getState().isInitializing).toBe(false);
    });

    it('should clear auth state when refresh token is missing or expired', async () => {
      vi.mocked(authService.refreshApi).mockRejectedValueOnce(new Error('Unauthorized'));

      const user = await useAuthStore.getState().initializeAuth();

      expect(user).toBeNull();
      expect(authService.getMeApi).not.toHaveBeenCalled();
      expect(useAuthStore.getState().isAuthenticated).toBe(false);
      expect(useAuthStore.getState().accessToken).toBeNull();
      expect(useAuthStore.getState().isInitializing).toBe(false);
    });
  });
});
