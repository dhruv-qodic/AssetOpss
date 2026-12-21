import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DateFormatTabPanel } from '@/components/settings/DateFormatTabPanel';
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

describe('DateFormatTabPanel Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useThemeStore.setState({
      dateFormat: 'YYYY-MM-DD',
    });
  });

  it('should render date format header, edit button, disabled options, and live format preview', () => {
    render(<DateFormatTabPanel />);

    expect(screen.getByTestId('date-format-settings-section')).toBeInTheDocument();
    expect(screen.getByTestId('date-format-edit-button')).toBeInTheDocument();
    expect(screen.getByTestId('date-format-live-preview')).toBeInTheDocument();
    expect(screen.getByTestId('date-format-option-YYYY-MM-DD')).toBeDisabled();
    expect(screen.queryByText('Application-Wide Synchronization')).not.toBeInTheDocument();
  });

  it('should change date format and trigger toast only after Edit and Save', async () => {
    render(<DateFormatTabPanel />);

    const ddmmyyyyOption = screen.getByTestId('date-format-option-DD-MM-YYYY');
    fireEvent.click(ddmmyyyyOption);
    expect(useThemeStore.getState().dateFormat).toBe('YYYY-MM-DD');

    fireEvent.click(screen.getByTestId('date-format-edit-button'));
    expect(ddmmyyyyOption).not.toBeDisabled();

    fireEvent.click(ddmmyyyyOption);
    expect(useThemeStore.getState().dateFormat).toBe('YYYY-MM-DD');
    expect(toast.success).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('date-format-save-button'));
    await waitFor(() => {
      expect(useThemeStore.getState().dateFormat).toBe('DD-MM-YYYY');
      expect(toast.success).toHaveBeenCalledTimes(1);
    });
  });

  it('should not trigger toast when saving unchanged active date format', () => {
    render(<DateFormatTabPanel />);

    fireEvent.click(screen.getByTestId('date-format-edit-button'));
    fireEvent.click(screen.getByTestId('date-format-save-button'));

    expect(useThemeStore.getState().dateFormat).toBe('YYYY-MM-DD');
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('should revert draft date format when Cancel is clicked', () => {
    render(<DateFormatTabPanel />);

    fireEvent.click(screen.getByTestId('date-format-edit-button'));
    fireEvent.click(screen.getByTestId('date-format-option-DD-MM-YYYY'));
    fireEvent.click(screen.getByTestId('date-format-cancel-button'));

    expect(useThemeStore.getState().dateFormat).toBe('YYYY-MM-DD');
    expect(screen.getByTestId('date-format-edit-button')).toBeInTheDocument();
  });
});
