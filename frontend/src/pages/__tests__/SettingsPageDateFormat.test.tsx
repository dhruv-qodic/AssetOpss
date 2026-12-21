import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SettingsPage from '@/pages/SettingsPage';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import { formatDate } from '@/utils/date';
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

describe('SettingsPage Date Format Configuration', () => {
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
      dateFormat: 'YYYY-MM-DD',
    });
  });

  describe('Date Format Tab Navigation', () => {
    it('should render the Date Format navigation tab in settings', () => {
      renderSettingsPage();
      expect(screen.getByTestId('settings-tab-dateFormat')).toBeInTheDocument();
    });

    it('should switch to Date Format tab when clicked', async () => {
      renderSettingsPage();

      // Initially on Appearance tab
      expect(await screen.findByTestId('theme-settings-section')).toBeInTheDocument();
      expect(screen.queryByTestId('date-format-settings-section')).not.toBeInTheDocument();

      // Click Date Format tab
      fireEvent.click(screen.getByTestId('settings-tab-dateFormat'));
      expect(await screen.findByTestId('date-format-settings-section')).toBeInTheDocument();
      expect(screen.queryByTestId('theme-settings-section')).not.toBeInTheDocument();
    });

    it('should initialize Date Format tab when URL query param contains ?tab=dateFormat', async () => {
      renderSettingsPage(['/settings?tab=dateFormat']);
      expect(await screen.findByTestId('date-format-settings-section')).toBeInTheDocument();
    });
  });

  describe('Date Format Selection & Persistence', () => {
    it('should render all supported date format options in the grid', async () => {
      renderSettingsPage(['/settings?tab=dateFormat']);

      expect(await screen.findByTestId('date-format-option-YYYY-MM-DD')).toBeInTheDocument();
      expect(screen.getByTestId('date-format-option-DD/MM/YYYY')).toBeInTheDocument();
      expect(screen.getByTestId('date-format-option-MM/DD/YYYY')).toBeInTheDocument();
      expect(screen.getByTestId('date-format-option-DD-MM-YYYY')).toBeInTheDocument();
      expect(screen.getByTestId('date-format-option-MMM d, yyyy')).toBeInTheDocument();
      expect(screen.getByTestId('date-format-option-d MMM yyyy')).toBeInTheDocument();
      expect(screen.getByTestId('date-format-option-MMMM d, yyyy')).toBeInTheDocument();
    });

    it('should render live format preview matching the active format', async () => {
      renderSettingsPage(['/settings?tab=dateFormat']);

      const previewElement = await screen.findByTestId('date-format-live-preview');
      expect(previewElement).toBeInTheDocument();
      expect(previewElement.textContent).toBe(formatDate(new Date(), '-', 'YYYY-MM-DD'));
    });

    it('should update date format to DD/MM/YYYY when clicked after Edit and Save', async () => {
      renderSettingsPage(['/settings?tab=dateFormat']);

      const editBtn = await screen.findByTestId('date-format-edit-button');
      fireEvent.click(editBtn);
      fireEvent.click(screen.getByTestId('date-format-option-DD/MM/YYYY'));
      fireEvent.click(screen.getByTestId('date-format-save-button'));

      await waitFor(() => {
        expect(settingsService.updateSettingsApi).toHaveBeenCalledWith({
          dateFormat: 'DD/MM/YYYY',
        });
        expect(useThemeStore.getState().dateFormat).toBe('DD/MM/YYYY');
      });
      expect(localStorage.getItem('assetops_date_format')).toBeNull();
    });

    it('should update date format to MMM d, yyyy when clicked after Edit and Save', async () => {
      renderSettingsPage(['/settings?tab=dateFormat']);

      const editBtn = await screen.findByTestId('date-format-edit-button');
      fireEvent.click(editBtn);
      fireEvent.click(screen.getByTestId('date-format-option-MMM d, yyyy'));
      fireEvent.click(screen.getByTestId('date-format-save-button'));

      await waitFor(() => {
        expect(settingsService.updateSettingsApi).toHaveBeenCalledWith({
          dateFormat: 'MMM d, yyyy',
        });
        expect(useThemeStore.getState().dateFormat).toBe('MMM d, yyyy');
      });
      expect(localStorage.getItem('assetops_date_format')).toBeNull();
    });

    it('should display active date format in the header quick pill', () => {
      useThemeStore.setState({ dateFormat: 'DD/MM/YYYY' });
      renderSettingsPage();

      const quickPill = screen.getByTestId('quick-pill-date-format');
      expect(quickPill).toBeInTheDocument();
      expect(quickPill.textContent).toContain('DD/MM/YYYY');
    });

    it('should display active date format in Organization Information tab', async () => {
      useThemeStore.setState({ dateFormat: 'MM/DD/YYYY' });
      renderSettingsPage(['/settings?tab=organization']);

      const orgFormatValue = await screen.findByTestId('org-date-format-value');
      expect(orgFormatValue).toBeInTheDocument();
      expect(orgFormatValue.textContent).toContain('MM/DD/YYYY');
    });
  });
});
