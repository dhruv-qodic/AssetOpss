import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import LoginPage from '@/pages/auth/LoginPage';
import { useAuthStore } from '@/store/useAuthStore';
import * as authService from '@/services/authService';

vi.mock('@/services/authService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/authService')>();
  return {
    ...actual,
    loginApi: vi.fn(),
    registerApi: vi.fn(),
    logoutApi: vi.fn().mockResolvedValue(undefined),
  };
});

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('LoginPage Component', () => {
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

  it('should render form controls, registration/employee links, and no demo accounts section', () => {
    renderWithProviders(
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter your email address/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/enter your password/i)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /remember me/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /create one/i })).toHaveAttribute('href', '/register');
    expect(screen.getByRole('link', { name: /employee login/i })).toHaveAttribute(
      'href',
      '/employee/login',
    );
    expect(screen.queryByText(/demo accounts/i)).not.toBeInTheDocument();
  });

  it('should toggle password visibility when eye button is clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>,
    );

    const passwordInput = screen.getByPlaceholderText(/enter your password/i);
    expect(passwordInput).toHaveAttribute('type', 'password');

    const toggleButton = screen.getByRole('button', { name: /show password/i });
    await user.click(toggleButton);
    expect(passwordInput).toHaveAttribute('type', 'text');

    const hideButton = screen.getByRole('button', { name: /hide password/i });
    await user.click(hideButton);
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('should show validation errors when submitting empty form', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <MemoryRouter initialEntries={['/login']}>
        <LoginPage />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText(/email address is required/i)).toBeInTheDocument();
      expect(screen.getByText(/password is required/i)).toBeInTheDocument();
    });
  });

  it('should prefill email from registeredEmail router state and navigate on login', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.loginApi).mockResolvedValueOnce({
      accessToken: 'jwt-mgr-token',
      user: {
        id: 'usr_mgr_01',
        employeeCode: 'MGR-001',
        fullName: 'Jane Manager',
        email: 'jane@assetops.com',
        role: 'MANAGER',
        isActive: true,
      },
    });

    renderWithProviders(
      <MemoryRouter
        initialEntries={[{ pathname: '/login', state: { registeredEmail: 'jane@assetops.com' } }]}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<div>Dashboard Home</div>} />
        </Routes>
      </MemoryRouter>,
    );

    const emailInput = screen.getByPlaceholderText(/enter your email address/i);
    expect(emailInput).toHaveValue('jane@assetops.com');

    await user.type(screen.getByPlaceholderText(/enter your password/i), 'Password1!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Dashboard Home')).toBeInTheDocument();
    });
  });

  it('should redirect Admin to / when logging in even if previous session state was an employee path', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.loginApi).mockResolvedValueOnce({
      accessToken: 'jwt-adm-token',
      user: {
        id: 'usr_adm_01',
        employeeCode: 'ADM-001',
        fullName: 'Dhruv Faldu',
        email: 'admin@assetops.com',
        role: 'ADMIN',
        isActive: true,
      },
    });

    renderWithProviders(
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/login',
            state: { from: { pathname: '/employee/dashboard' } },
          },
        ]}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<div>Admin Dashboard Home</div>} />
          <Route path="/employee/dashboard" element={<div>Employee Dashboard Home</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByPlaceholderText(/enter your email address/i), 'admin@assetops.com');
    await user.type(screen.getByPlaceholderText(/enter your password/i), 'Password@123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Admin Dashboard Home')).toBeInTheDocument();
      expect(screen.queryByText('Employee Dashboard Home')).not.toBeInTheDocument();
    });
  });
});
