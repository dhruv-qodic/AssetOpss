/**
 * @description: Constants, theme modes, configuration values, and text keys for AppearanceTabPanel component
 */
import { Sun, Moon, Laptop } from 'lucide-react';
import type { ThemeModeOption } from '@/types/settings';

export const THEME_MODES: readonly ThemeModeOption[] = [
  { value: 'light', labelKey: 'theme.light', defaultLabel: 'Light', icon: Sun },
  { value: 'dark', labelKey: 'theme.dark', defaultLabel: 'Dark', icon: Moon },
  { value: 'system', labelKey: 'theme.system', defaultLabel: 'System Default', icon: Laptop },
] as const;

export const APPEARANCE_TAB_PANEL_CONSTANTS = {
  PANEL_ID: 'panel-appearance',
  TAB_ID: 'tab-appearance',
  TEST_ID: 'theme-settings-section',
  I18N_NAMESPACE: 'setting',
  I18N: {
    TITLE: 'theme.title',
    DESCRIPTION: 'theme.description',
    MODE: 'theme.mode',
    ACCENT_COLOR: 'theme.accentColor',
    CHANGED_TOAST: 'theme.changedToast',
    EDIT: 'common.edit',
    SAVE: 'common.save',
    CANCEL: 'common.cancel',
  },
  DEFAULTS: {
    CHANGED_TOAST: 'Appearance settings saved successfully',
    EDIT: 'Edit',
    SAVE: 'Save Changes',
    CANCEL: 'Cancel',
  },
  TEST_IDS: {
    EDIT_BUTTON: 'appearance-edit-button',
    SAVE_BUTTON: 'appearance-save-button',
    CANCEL_BUTTON: 'appearance-cancel-button',
    MODE_RADIO: (mode: string): string => `theme-mode-radio-${mode}`,
  },
  ARIA: {
    ACCENT_COLOR_LABEL: (label: string): string => `${label} accent color`,
  },
} as const;
