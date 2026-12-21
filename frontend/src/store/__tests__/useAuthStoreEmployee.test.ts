import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useAuthStore } from '@/store/useAuthStore';
import { EMPLOYEE_STORAGE_KEY } from '@/utils/employeeStorage';
import type { Employee } from '@/types/employee';

describe('store/useAuthStore - Employee Authentication', () => {
  const sampleEmployees: Employee[] = [
    {
      id: 'emp_101',
      employeeId: 'EMP-101',
      firstName: 'Michael',
      lastName: 'Scott',
      email: 'mscott@company.com',
      phone: '+1 555-0199',
      department: 'Management',
      position: 'Regional Manager',
      status: 'active',
      type: 'full-time',
      location: 'Scranton Branch',
      assignedAssets: ['asset_01'],
      createdAt: '2024-01-10T00:00:00Z',
      updatedAt: '2024-01-10T00:00:00Z',
    },
    {
      id: 'emp_102',
      employeeId: 'EMP-102',
      firstName: 'Pam',
      lastName: 'Beesly',
      email: 'pbeesly@company.com',
      phone: '+1 555-0198',
      department: 'Administration',
      position: 'Office Administrator',
      status: 'active',
      type: 'full-time',
      location: 'Scranton Branch',
      assignedAssets: [],
      createdAt: '2024-01-11T00:00:00Z',
      updatedAt: '2024-01-11T00:00:00Z',
    },
  ];

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    // Seed localStorage with mock employees
    localStorage.setItem(
      EMPLOYEE_STORAGE_KEY,
      JSON.stringify({ state: { employees: sampleEmployees }, version: 0 }),
    );

    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  describe('loginAsEmployee', () => {
    it('should successfully log in employee when stored in localStorage and password is "Password"', async () => {
      const loginPromise = useAuthStore.getState().loginAsEmployee({
        email: 'mscott@company.com',
        password: 'Password',
        rememberMe: false,
      });

      expect(useAuthStore.getState().isLoading).toBe(true);

      await vi.advanceTimersByTimeAsync(400);
      const result = await loginPromise;

      expect(result.success).toBe(true);
      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(true);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
      expect(state.user).toMatchObject({
        id: 'emp_101',
        name: 'Michael Scott',
        email: 'mscott@company.com',
        role: 'EMPLOYEE',
        employeeId: 'EMP-101',
        department: 'Management',
        position: 'Regional Manager',
      });
    });

    it('should support logging in via employee ID with password "Password"', async () => {
      const loginPromise = useAuthStore.getState().loginAsEmployee({
        email: 'EMP-102',
        password: 'Password',
        rememberMe: true,
      });

      await vi.advanceTimersByTimeAsync(400);
      const result = await loginPromise;

      expect(result.success).toBe(true);
      expect(useAuthStore.getState().user?.email).toBe('pbeesly@company.com');
      expect(useAuthStore.getState().user?.role).toBe('EMPLOYEE');
    });

    it('should fail authentication and display error message when employee is NOT in localStorage', async () => {
      const loginPromise = useAuthStore.getState().loginAsEmployee({
        email: 'dwight@company.com',
        password: 'Password',
        rememberMe: false,
      });

      await vi.advanceTimersByTimeAsync(400);
      const result = await loginPromise;

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/no employee account found/i);
      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
      expect(state.error).toMatch(/no employee account found/i);
    });

    it('should fail authentication when employee exists in localStorage but password is NOT "Password"', async () => {
      const loginPromise = useAuthStore.getState().loginAsEmployee({
        email: 'mscott@company.com',
        password: 'WrongPassword',
        rememberMe: false,
      });

      await vi.advanceTimersByTimeAsync(400);
      const result = await loginPromise;

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/incorrect password/i);
      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
      expect(state.error).toMatch(/incorrect password/i);
    });

    it('should also authenticate employees via generic login method with password "Password"', async () => {
      const loginPromise = useAuthStore.getState().login({
        email: 'pbeesly@company.com',
        password: 'Password',
        rememberMe: false,
      });

      await vi.advanceTimersByTimeAsync(500);
      const result = await loginPromise;

      expect(result).toBe(true);
      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(true);
      expect(state.user?.name).toBe('Pam Beesly');
      expect(state.user?.role).toBe('EMPLOYEE');
    });
  });
});
