import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import EmployeeLoginPage from '@/pages/auth/EmployeeLoginPage';
import { useAuthStore } from '@/store/useAuthStore';
import { EMPLOYEE_STORAGE_KEY } from '@/utils/employeeStorage';
import type { Employee } from '@/types/employee';

describe('EmployeeLoginPage Component', () => {
  const testEmployees: Employee[] = [
    {
      id: 'emp_dev_01',
      employeeId: 'EMP-9001',
      firstName: 'Jim',
      lastName: 'Halpert',
      email: 'jim@company.com',
      phone: '+1 555-0155',
      department: 'Sales',
      position: 'Senior Sales Representative',
      status: 'active',
      type: 'full-time',
      location: 'Scranton Branch',
      assignedAssets: [],
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
  ];

  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    localStorage.clear();
    localStorage.setItem(
      EMPLOYEE_STORAGE_KEY,
      JSON.stringify({ state: { employees: testEmployees }, version: 0 }),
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

  it('should render employee portal header, badge, form controls, and default password hint', () => {
    render(
      <MemoryRouter initialEntries={['/employee/login']}>
        <EmployeeLoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /employee login/i })).toBeInTheDocument();
    expect(screen.getByText(/employee self-service portal/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e\.g\. john@company\.com or E001/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter your password/i)).toBeInTheDocument();
    expect(screen.getByText(/default password for all employees is/i)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /remember me/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in to employee portal/i })).toBeInTheDocument();
    expect(screen.getByText(/available employees in system/i)).toBeInTheDocument();
  });

  it('should toggle password visibility when show/hide button is clicked', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <MemoryRouter initialEntries={['/employee/login']}>
        <EmployeeLoginPage />
      </MemoryRouter>,
    );

    const passwordInput = screen.getByPlaceholderText(/enter your password/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    const toggleButton = screen.getByRole('button', { name: /show password/i });
    await user.click(toggleButton);

    expect(passwordInput).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: /hide password/i })).toBeInTheDocument();
  });

  it('should display validation errors when submitting empty form', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <MemoryRouter initialEntries={['/employee/login']}>
        <EmployeeLoginPage />
      </MemoryRouter>,
    );

    const submitBtn = screen.getByRole('button', { name: /sign in to employee portal/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText(/work email or employee id is required/i)).toBeInTheDocument();
      expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    });
  });

  it('should display authentication failure error when employee does NOT exist in localStorage', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <MemoryRouter initialEntries={['/employee/login']}>
        <EmployeeLoginPage />
      </MemoryRouter>,
    );

    const emailInput = screen.getByPlaceholderText(/e\.g\. john@company\.com or E001/i);
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);
    const submitBtn = screen.getByRole('button', { name: /sign in to employee portal/i });

    await user.type(emailInput, 'unknown.person@company.com');
    await user.type(passwordInput, 'Password');

    await act(async () => {
      await user.click(submitBtn);
      await vi.advanceTimersByTimeAsync(400);
    });

    await waitFor(() => {
      expect(screen.getByText(/no employee account found in system/i)).toBeInTheDocument();
    });
  });

  it('should display authentication error when employee exists in localStorage but password is NOT "Password"', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(
      <MemoryRouter initialEntries={['/employee/login']}>
        <EmployeeLoginPage />
      </MemoryRouter>,
    );

    const emailInput = screen.getByPlaceholderText(/e\.g\. john@company\.com or E001/i);
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);
    const submitBtn = screen.getByRole('button', { name: /sign in to employee portal/i });

    await user.type(emailInput, 'jim@company.com');
    await user.type(passwordInput, 'WrongPassword123');

    await act(async () => {
      await user.click(submitBtn);
      await vi.advanceTimersByTimeAsync(400);
    });

    await waitFor(() => {
      expect(
        screen.getByText(
          /incorrect password\. the default login password for employees is "password"/i,
        ),
      ).toBeInTheDocument();
    });
  });

  it('should successfully log in employee with password "Password" and redirect straight to Dashboard page', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(
      <MemoryRouter initialEntries={['/employee/login']}>
        <Routes>
          <Route path="/employee/login" element={<EmployeeLoginPage />} />
          <Route path="/employee/dashboard" element={<div>Employee Dashboard Home</div>} />
        </Routes>
      </MemoryRouter>,
    );

    const emailInput = screen.getByPlaceholderText(/e\.g\. john@company\.com or E001/i);
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);
    const submitBtn = screen.getByRole('button', { name: /sign in to employee portal/i });

    await user.type(emailInput, 'jim@company.com');
    await user.type(passwordInput, 'Password');

    await act(async () => {
      await user.click(submitBtn);
      await vi.advanceTimersByTimeAsync(400);
    });

    // Should redirect to Dashboard page
    await waitFor(() => {
      expect(screen.getByText('Employee Dashboard Home')).toBeInTheDocument();
    });

    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user?.name).toBe('Jim Halpert');
    expect(useAuthStore.getState().user?.role).toBe('EMPLOYEE');
  });

  it('should redirect to requested employee subpath when from state is an employee route', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/employee/login',
            state: { from: { pathname: '/employee/assets' } },
          },
        ]}
      >
        <Routes>
          <Route path="/employee/login" element={<EmployeeLoginPage />} />
          <Route path="/employee/assets" element={<div>Employee Assets Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    const emailInput = screen.getByPlaceholderText(/e\.g\. john@company\.com or E001/i);
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);
    const submitBtn = screen.getByRole('button', { name: /sign in to employee portal/i });

    await user.type(emailInput, 'jim@company.com');
    await user.type(passwordInput, 'Password');

    await act(async () => {
      await user.click(submitBtn);
      await vi.advanceTimersByTimeAsync(400);
    });

    await waitFor(() => {
      expect(screen.getByText('Employee Assets Page')).toBeInTheDocument();
    });
  });

  it('should fallback redirect to /employee/dashboard when from state is a non-employee route', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/employee/login',
            state: { from: { pathname: '/settings' } },
          },
        ]}
      >
        <Routes>
          <Route path="/employee/login" element={<EmployeeLoginPage />} />
          <Route path="/employee/dashboard" element={<div>Employee Dashboard Home</div>} />
        </Routes>
      </MemoryRouter>,
    );

    const emailInput = screen.getByPlaceholderText(/e\.g\. john@company\.com or E001/i);
    const passwordInput = screen.getByPlaceholderText(/enter your password/i);
    const submitBtn = screen.getByRole('button', { name: /sign in to employee portal/i });

    await user.type(emailInput, 'jim@company.com');
    await user.type(passwordInput, 'Password');

    await act(async () => {
      await user.click(submitBtn);
      await vi.advanceTimersByTimeAsync(400);
    });

    await waitFor(() => {
      expect(screen.getByText('Employee Dashboard Home')).toBeInTheDocument();
    });
  });

  it('should 1-click log in when employee quick-select button is clicked', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(
      <MemoryRouter initialEntries={['/employee/login']}>
        <Routes>
          <Route path="/employee/login" element={<EmployeeLoginPage />} />
          <Route path="/employee/dashboard" element={<div>Dashboard Landed</div>} />
        </Routes>
      </MemoryRouter>,
    );

    const quickSelectBtn = screen.getByRole('button', {
      name: /jim halpert/i,
    });

    await act(async () => {
      await user.click(quickSelectBtn);
      await vi.advanceTimersByTimeAsync(400);
    });

    await waitFor(() => {
      expect(screen.getByText('Dashboard Landed')).toBeInTheDocument();
    });

    expect(useAuthStore.getState().user?.email).toBe('jim@company.com');
  });

  it('should provide link back to staff / admin login', () => {
    render(
      <MemoryRouter initialEntries={['/employee/login']}>
        <EmployeeLoginPage />
      </MemoryRouter>,
    );

    const staffLink = screen.getByRole('link', { name: /staff \/ management login/i });
    expect(staffLink).toHaveAttribute('href', '/login');
  });
});
