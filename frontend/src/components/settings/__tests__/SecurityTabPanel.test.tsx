import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import i18n from '@/i18n';
import { SecurityTabPanel } from '@/components/settings/SecurityTabPanel';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'sonner';

vi.mock('@/services/settingsService', () => ({
  updateSettingsApi: vi.fn().mockImplementation(async (payload) => ({
    theme: 'system',
    themeColor: 'blue',
    darkMode: false,
    language: 'en',
    currency: 'USD',
    dateFormat: 'YYYY-MM-DD',
    sessionTimeoutMinutes: 5,
    ...payload,
  })),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const renderSecurityPanel = () =>
  render(
    <MemoryRouter>
      <SecurityTabPanel />
    </MemoryRouter>,
  );

describe('SecurityTabPanel Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'usr_admin_01',
        name: 'Admin User',
        email: 'admin@assetops.com',
        role: 'ADMIN',
      },
      isAuthenticated: true,
      sessionTimeoutDuration: 30 * 60 * 1000,
    });
  });

  it('should render security settings header, edit button, and disabled timeout controls by default', () => {
    renderSecurityPanel();

    expect(screen.getByTestId('security-settings-section')).toBeInTheDocument();
    expect(screen.getByTestId('security-edit-button')).toBeInTheDocument();
    expect(screen.getByTestId('session-timeout-option-15')).toBeDisabled();
    expect(screen.getByTestId('input-custom-session-timeout')).toBeDisabled();
    expect(screen.getByTestId('btn-apply-custom-timeout')).toBeDisabled();
  });

  it('should update session timeout only after Edit, preset selection, and Save', async () => {
    renderSecurityPanel();

    const option15 = screen.getByTestId('session-timeout-option-15');
    fireEvent.click(option15);
    expect(useAuthStore.getState().sessionTimeoutDuration).toBe(30 * 60 * 1000);

    fireEvent.click(screen.getByTestId('security-edit-button'));
    expect(option15).not.toBeDisabled();

    fireEvent.click(option15);
    expect(useAuthStore.getState().sessionTimeoutDuration).toBe(30 * 60 * 1000);
    expect(toast.success).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('security-save-button'));
    await waitFor(() => {
      expect(useAuthStore.getState().sessionTimeoutDuration).toBe(15 * 60 * 1000);
      expect(toast.success).toHaveBeenCalledTimes(1);
    });
  });

  it('should support custom timeout input after Edit and Save', async () => {
    renderSecurityPanel();

    fireEvent.click(screen.getByTestId('security-edit-button'));
    fireEvent.change(screen.getByTestId('input-custom-session-timeout'), {
      target: { value: '45' },
    });
    fireEvent.click(screen.getByTestId('security-save-button'));

    await waitFor(() => {
      expect(useAuthStore.getState().sessionTimeoutDuration).toBe(45 * 60 * 1000);
      expect(toast.success).toHaveBeenCalledTimes(1);
    });
  });

  it('should revert draft changes when Cancel is clicked', () => {
    renderSecurityPanel();

    fireEvent.click(screen.getByTestId('security-edit-button'));
    fireEvent.click(screen.getByTestId('session-timeout-option-15'));
    fireEvent.click(screen.getByTestId('security-cancel-button'));

    expect(useAuthStore.getState().sessionTimeoutDuration).toBe(30 * 60 * 1000);
    expect(screen.getByTestId('security-edit-button')).toBeInTheDocument();
  });

  it('should render localized strings when language is switched to Gujarati and Hindi', async () => {
    await i18n.changeLanguage('gu');
    const { rerender } = renderSecurityPanel();

    expect(screen.getByText('સત્ર અને સુરક્ષા સેટિંગ્સ')).toBeInTheDocument();
    expect(screen.getByText('સમાપ્તિનું અનુકરણ કરો')).toBeInTheDocument();
    expect(screen.getByTestId('security-edit-button')).toHaveTextContent('સંપાદિત કરો');
    expect(screen.getByText('સક્રિય: 30 મિનિટ')).toBeInTheDocument();

    await i18n.changeLanguage('hi');
    rerender(
      <MemoryRouter>
        <SecurityTabPanel />
      </MemoryRouter>,
    );

    expect(screen.getByText('सत्र और सुरक्षा सेटिंग्स')).toBeInTheDocument();
    expect(screen.getByText('समाप्ति का अनुकरण करें')).toBeInTheDocument();
    expect(screen.getByTestId('security-edit-button')).toHaveTextContent('संपादित करें');
    expect(screen.getByText('सक्रिय: 30 मिनट')).toBeInTheDocument();
  });
});
