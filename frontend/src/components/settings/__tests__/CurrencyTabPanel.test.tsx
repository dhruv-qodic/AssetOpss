import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CurrencyTabPanel } from '@/components/settings/CurrencyTabPanel';
import { useThemeStore } from '@/store/useThemeStore';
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

describe('CurrencyTabPanel Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useThemeStore.setState({
      currency: 'USD',
    });
  });

  it('should render currency settings header, edit button, disabled options, and info callout', () => {
    render(<CurrencyTabPanel />);

    expect(screen.getByTestId('currency-settings-section')).toBeInTheDocument();
    expect(screen.getByTestId('currency-edit-button')).toBeInTheDocument();
    expect(screen.getByRole('radiogroup')).toBeInTheDocument();
    expect(screen.getByTestId('currency-option-USD')).toBeDisabled();
    expect(screen.getByTestId('currency-option-EUR')).toBeDisabled();
    expect(screen.getByTestId('currency-option-GBP')).toBeDisabled();
    expect(screen.getByTestId('currency-option-INR')).toBeDisabled();
    expect(screen.getByText('Source Currency & Dynamic Valuation')).toBeInTheDocument();
  });

  it('should change active currency and trigger toast only after Edit and Save', async () => {
    render(<CurrencyTabPanel />);

    const eurOption = screen.getByTestId('currency-option-EUR');
    fireEvent.click(eurOption);
    expect(useThemeStore.getState().currency).toBe('USD');

    fireEvent.click(screen.getByTestId('currency-edit-button'));
    expect(eurOption).not.toBeDisabled();

    fireEvent.click(eurOption);
    expect(useThemeStore.getState().currency).toBe('USD');
    expect(toast.success).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('currency-save-button'));
    await waitFor(() => {
      expect(useThemeStore.getState().currency).toBe('EUR');
      expect(toast.success).toHaveBeenCalledTimes(1);
    });
  });

  it('should not trigger toast when saving unchanged active currency', () => {
    render(<CurrencyTabPanel />);

    fireEvent.click(screen.getByTestId('currency-edit-button'));
    fireEvent.click(screen.getByTestId('currency-save-button'));

    expect(useThemeStore.getState().currency).toBe('USD');
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('should revert draft currency when Cancel is clicked', () => {
    render(<CurrencyTabPanel />);

    fireEvent.click(screen.getByTestId('currency-edit-button'));
    fireEvent.click(screen.getByTestId('currency-option-GBP'));
    fireEvent.click(screen.getByTestId('currency-cancel-button'));

    expect(useThemeStore.getState().currency).toBe('USD');
    expect(screen.getByTestId('currency-edit-button')).toBeInTheDocument();
  });
});
