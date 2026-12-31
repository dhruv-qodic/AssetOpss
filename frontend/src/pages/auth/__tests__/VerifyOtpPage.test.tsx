import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import VerifyOtpPage from '@/pages/auth/VerifyOtpPage';
import { useAuthStore } from '@/store/useAuthStore';
import * as authService from '@/services/authService';

vi.mock('@/services/authService', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/authService')>();
  return {
    ...actual,
    verifyOtpApi: vi.fn(),
    resendOtpApi: vi.fn(),
  };
});

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('VerifyOtpPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      pendingOtp: {
        otpToken: 'otp-challenge-token',
        email: 'a***n@assetops.com',
        expiresInSeconds: 300,
        portal: 'staff',
      },
    });
  });

  it('should redirect to /login when there is no pending OTP session', () => {
    useAuthStore.setState({ pendingOtp: null });

    renderWithProviders(
      <MemoryRouter initialEntries={['/verify-otp']}>
        <Routes>
          <Route path="/verify-otp" element={<VerifyOtpPage />} />
          <Route path="/login" element={<div>Login Page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('should render OTP verification form and submit valid 6-digit OTP', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.verifyOtpApi).mockResolvedValueOnce({
      accessToken: 'jwt-verified-token',
      user: {
        id: 'usr_admin_01',
        employeeCode: 'ADM-001',
        fullName: 'Admin User',
        email: 'admin@assetops.com',
        role: 'ADMIN',
        isActive: true,
      },
    });

    renderWithProviders(
      <MemoryRouter initialEntries={['/verify-otp']}>
        <Routes>
          <Route path="/verify-otp" element={<VerifyOtpPage />} />
          <Route path="/" element={<div>Dashboard Home</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /verify your identity/i })).toBeInTheDocument();
    expect(screen.getByText(/a\*\*\*n@assetops\.com/i)).toBeInTheDocument();

    const otpInput = screen.getByLabelText(/one-time verification code/i);
    await user.type(otpInput, '123456');

    const verifyButton = screen.getByRole('button', { name: /verify & sign in/i });
    expect(verifyButton).toBeEnabled();
    await user.click(verifyButton);

    await waitFor(() => {
      expect(authService.verifyOtpApi).toHaveBeenCalledWith({
        otpToken: 'otp-challenge-token',
        otp: '123456',
      });
      expect(screen.getByText('Dashboard Home')).toBeInTheDocument();
    });
  });

  it('should display an error message when wrong OTP is entered', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.verifyOtpApi).mockRejectedValueOnce(
      new Error('Invalid OTP code. Please check and try again.'),
    );

    renderWithProviders(
      <MemoryRouter initialEntries={['/verify-otp']}>
        <VerifyOtpPage />
      </MemoryRouter>,
    );

    const otpInput = screen.getByLabelText(/one-time verification code/i);
    await user.type(otpInput, '999999');
    await user.click(screen.getByRole('button', { name: /verify & sign in/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/invalid otp code\. please check and try again\./i),
      ).toBeInTheDocument();
    });
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
  });
});
