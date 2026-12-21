import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SettingsPage from '@/pages/SettingsPage';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import * as settingsService from '@/services/settingsService';

vi.mock('@/services/settingsService', () => ({
  getSettingsApi: vi.fn().mockResolvedValue({
    theme: 'light',
    themeColor: 'blue',
    darkMode: false,
    language: 'en',
    currency: 'USD',
    dateFormat: 'YYYY-MM-DD',
    sessionTimeoutMinutes: 5,
  }),
  updateSettingsApi: vi.fn().mockImplementation(async (payload) => ({
    theme: 'light',
    themeColor: 'blue',
    darkMode: false,
    language: 'en',
    currency: 'USD',
    dateFormat: 'YYYY-MM-DD',
    sessionTimeoutMinutes: 5,
    ...payload,
  })),
  resetSettingsApi: vi.fn(),
}));

const renderSettingsPage = (initialEntries = ['/settings']) =>
  render(
    <MemoryRouter initialEntries={initialEntries}>
      <SettingsPage />
    </MemoryRouter>,
  );

describe('SettingsPage Tabs & Currency Configuration', () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.setState({
      user: {
        id: 'usr_admin_01',
        name: 'Admin User',
        email: 'admin@assetops.com',
        role: 'ADMIN',
      },
      isAuthenticated: true,
    });
    useThemeStore.setState({
      currency: 'USD',
      theme: 'light',
      language: 'en',
    });
  });

  describe('Tab Navigation', () => {
    it('should render all settings navigation tabs', () => {
      renderSettingsPage();

      expect(screen.getByTestId('settings-tab-appearance')).toBeInTheDocument();
      expect(screen.getByTestId('settings-tab-language')).toBeInTheDocument();
      expect(screen.getByTestId('settings-tab-currency')).toBeInTheDocument();
      expect(screen.getByTestId('settings-tab-dateFormat')).toBeInTheDocument();
      expect(screen.getByTestId('settings-tab-security')).toBeInTheDocument();
      expect(screen.getByTestId('org-settings-section')).toBeInTheDocument();
    });

    it('should switch between tabs and show corresponding content with organization on the side', async () => {
      renderSettingsPage();

      // Default active tab is Appearance
      expect(await screen.findByTestId('theme-settings-section')).toBeInTheDocument();
      expect(screen.queryByTestId('language-settings-section')).not.toBeInTheDocument();
      expect(screen.getByTestId('org-settings-section')).toBeInTheDocument();

      // Click Language tab
      fireEvent.click(screen.getByTestId('settings-tab-language'));
      expect(await screen.findByTestId('language-settings-section')).toBeInTheDocument();
      expect(screen.queryByTestId('theme-settings-section')).not.toBeInTheDocument();
      expect(screen.getByTestId('org-settings-section')).toBeInTheDocument();

      // Click Currency tab
      fireEvent.click(screen.getByTestId('settings-tab-currency'));
      expect(await screen.findByTestId('currency-settings-section')).toBeInTheDocument();
      expect(screen.queryByTestId('language-settings-section')).not.toBeInTheDocument();
      expect(screen.getByTestId('org-settings-section')).toBeInTheDocument();
    });

    it('should initialize active tab from URL query parameter', async () => {
      renderSettingsPage(['/settings?tab=currency']);

      expect(await screen.findByTestId('currency-settings-section')).toBeInTheDocument();
      expect(screen.queryByTestId('theme-settings-section')).not.toBeInTheDocument();
    });

    it('should render language options and allow switching language in language tab after Edit and Save', async () => {
      renderSettingsPage(['/settings?tab=language']);

      expect(await screen.findByTestId('language-settings-section')).toBeInTheDocument();
      expect(screen.getByTestId('language-option-en')).toBeInTheDocument();
      expect(screen.getByTestId('language-option-gu')).toBeInTheDocument();
      expect(screen.getByTestId('language-option-hi')).toBeInTheDocument();

      fireEvent.click(screen.getByTestId('language-edit-button'));
      fireEvent.click(screen.getByTestId('language-option-gu'));
      fireEvent.click(screen.getByTestId('language-save-button'));
      await waitFor(() => {
        expect(settingsService.updateSettingsApi).toHaveBeenCalledWith({ language: 'gu' });
        expect(useThemeStore.getState().language).toBe('gu');
      });
    });
  });

  describe('Currency Selection', () => {
    it('should render the Currency Preference section with all supported options', async () => {
      renderSettingsPage(['/settings?tab=currency']);

      expect(await screen.findByTestId('currency-settings-section')).toBeInTheDocument();
      expect(screen.getByTestId('currency-option-USD')).toBeInTheDocument();
      expect(screen.getByTestId('currency-option-INR')).toBeInTheDocument();
      expect(screen.getByTestId('currency-option-EUR')).toBeInTheDocument();
      expect(screen.getByTestId('currency-option-GBP')).toBeInTheDocument();
    });

    it('should update currency to INR when INR option is clicked after Edit and Save', async () => {
      renderSettingsPage(['/settings?tab=currency']);

      const editBtn = await screen.findByTestId('currency-edit-button');
      fireEvent.click(editBtn);
      fireEvent.click(screen.getByTestId('currency-option-INR'));
      fireEvent.click(screen.getByTestId('currency-save-button'));

      await waitFor(() => {
        expect(settingsService.updateSettingsApi).toHaveBeenCalledWith({ currency: 'INR' });
        expect(useThemeStore.getState().currency).toBe('INR');
      });
      expect(localStorage.getItem('assetops_currency')).toBeNull();
    });

    it('should switch back to USD when USD option is clicked after Edit and Save', async () => {
      useThemeStore.setState({ currency: 'INR' });
      renderSettingsPage(['/settings?tab=currency']);

      const editBtn = await screen.findByTestId('currency-edit-button');
      fireEvent.click(editBtn);
      fireEvent.click(screen.getByTestId('currency-option-USD'));
      fireEvent.click(screen.getByTestId('currency-save-button'));

      await waitFor(() => {
        expect(settingsService.updateSettingsApi).toHaveBeenCalledWith({ currency: 'USD' });
        expect(useThemeStore.getState().currency).toBe('USD');
      });
      expect(localStorage.getItem('assetops_currency')).toBeNull();
    });

    it('should display active currency in Organization Information card', async () => {
      useThemeStore.setState({ currency: 'INR' });
      renderSettingsPage(['/settings?tab=organization']);

      expect(await screen.findByText(/INR \(₹\)/i)).toBeInTheDocument();
    });
  });
});
