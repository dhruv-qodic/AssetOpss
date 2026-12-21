import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { LanguageTabPanel } from '@/components/settings/LanguageTabPanel';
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

describe('LanguageTabPanel Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useThemeStore.setState({
      language: 'en',
    });
  });

  it('should render language settings header, edit button, and disabled radio options by default', () => {
    render(<LanguageTabPanel />);

    expect(screen.getByTestId('language-settings-section')).toBeInTheDocument();
    expect(screen.getByTestId('language-edit-button')).toBeInTheDocument();
    expect(screen.getByTestId('language-option-en')).toBeDisabled();
    expect(screen.getByTestId('language-option-hi')).toBeDisabled();
    expect(screen.getByTestId('language-option-gu')).toBeDisabled();
  });

  it('should change language and trigger toast only after Edit, radio selection, and Save', async () => {
    render(<LanguageTabPanel />);

    const hiOption = screen.getByTestId('language-option-hi');
    fireEvent.click(hiOption);
    expect(useThemeStore.getState().language).toBe('en');

    fireEvent.click(screen.getByTestId('language-edit-button'));
    expect(hiOption).not.toBeDisabled();

    fireEvent.click(hiOption);
    expect(useThemeStore.getState().language).toBe('en');
    expect(toast.success).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('language-save-button'));
    await waitFor(() => {
      expect(useThemeStore.getState().language).toBe('hi');
      expect(toast.success).toHaveBeenCalledTimes(1);
    });
  });

  it('should not trigger toast when saving unchanged active language', () => {
    render(<LanguageTabPanel />);

    fireEvent.click(screen.getByTestId('language-edit-button'));
    fireEvent.click(screen.getByTestId('language-save-button'));

    expect(useThemeStore.getState().language).toBe('en');
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('should revert draft selection when Cancel is clicked', () => {
    render(<LanguageTabPanel />);

    fireEvent.click(screen.getByTestId('language-edit-button'));
    fireEvent.click(screen.getByTestId('language-option-gu'));
    fireEvent.click(screen.getByTestId('language-cancel-button'));

    expect(useThemeStore.getState().language).toBe('en');
    expect(screen.getByTestId('language-option-en')).toBeChecked();
  });
});
