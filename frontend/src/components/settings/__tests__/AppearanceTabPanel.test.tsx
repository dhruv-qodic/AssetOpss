import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AppearanceTabPanel } from '@/components/settings/AppearanceTabPanel';
import { useThemeStore } from '@/store/useThemeStore';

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

describe('AppearanceTabPanel Component', () => {
  beforeEach(() => {
    useThemeStore.setState({
      theme: 'system',
      themeColor: 'blue',
      resolvedTheme: 'light',
    });
  });

  it('should render appearance settings header, edit button, and disabled theme mode radios by default', () => {
    render(<AppearanceTabPanel />);

    expect(screen.getByTestId('theme-settings-section')).toBeInTheDocument();
    expect(screen.getByTestId('appearance-edit-button')).toBeInTheDocument();

    const lightRadio = screen.getByRole('radio', { name: /light/i });
    const darkRadio = screen.getByRole('radio', { name: /dark/i });
    const systemRadio = screen.getByRole('radio', { name: /system/i });

    expect(lightRadio).toBeDisabled();
    expect(darkRadio).toBeDisabled();
    expect(systemRadio).toBeDisabled();
    expect(screen.getByTitle('Purple')).toBeDisabled();
  });

  it('should not change theme mode until Edit is clicked and saved', async () => {
    render(<AppearanceTabPanel />);

    const darkRadio = screen.getByRole('radio', { name: /dark/i });
    fireEvent.click(darkRadio);
    expect(useThemeStore.getState().theme).toBe('system');

    // Click Edit to enable editing
    fireEvent.click(screen.getByTestId('appearance-edit-button'));
    expect(darkRadio).not.toBeDisabled();

    // Select Dark radio (not saved yet)
    fireEvent.click(darkRadio);
    expect(useThemeStore.getState().theme).toBe('system');

    // Save changes
    fireEvent.click(screen.getByTestId('appearance-save-button'));
    await waitFor(() => {
      expect(useThemeStore.getState().theme).toBe('dark');
    });
  });

  it('should revert draft changes when Cancel is clicked', () => {
    render(<AppearanceTabPanel />);

    fireEvent.click(screen.getByTestId('appearance-edit-button'));
    fireEvent.click(screen.getByRole('radio', { name: /dark/i }));
    fireEvent.click(screen.getByTitle('Purple'));
    fireEvent.click(screen.getByTestId('appearance-cancel-button'));

    expect(useThemeStore.getState().theme).toBe('system');
    expect(useThemeStore.getState().themeColor).toBe('blue');
    expect(screen.getByTestId('appearance-edit-button')).toBeInTheDocument();
  });

  it('should switch accent color when Edit is clicked and saved', async () => {
    render(<AppearanceTabPanel />);

    fireEvent.click(screen.getByTestId('appearance-edit-button'));
    const purpleBtn = screen.getByTitle('Purple');
    fireEvent.click(purpleBtn);
    expect(useThemeStore.getState().themeColor).toBe('blue');

    fireEvent.click(screen.getByTestId('appearance-save-button'));
    await waitFor(() => {
      expect(useThemeStore.getState().themeColor).toBe('purple');
    });
  });
});
