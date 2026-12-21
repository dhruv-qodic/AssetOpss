import { Sun, Moon, Laptop } from 'lucide-react';
import type { Theme } from '@/store/useThemeStore';

/**
 * @description: Options, translation keys, and configuration values for ThemeDropdown component
 */

export interface ThemeOption {
  value: Theme;
  labelKey: string;
  icon: React.ElementType;
}

export const THEME_DROPDOWN_CONSTANTS = {
  CLOSE_TIMEOUT_MS: 180,
  FOCUS_TIMEOUT_MS: 50,
  TRANSLATION_NAMESPACES: {
    SETTING: 'setting',
  },
  TRANSLATION_KEYS: {
    LIGHT: 'theme.light',
    DARK: 'theme.dark',
    SYSTEM: 'theme.system',
  },
  THEMES: {
    LIGHT: 'light' as Theme,
    DARK: 'dark' as Theme,
    SYSTEM: 'system' as Theme,
  },
  ARIA_LABEL_PREFIX: 'Theme selector (current: ',
  TITLE_PREFIX: 'Theme: ',
  MODE_NAMES: {
    SYSTEM: 'System Default',
    DARK: 'Dark',
    LIGHT: 'Light',
  },
} as const;

export const THEME_OPTIONS: ThemeOption[] = [
  {
    value: THEME_DROPDOWN_CONSTANTS.THEMES.LIGHT,
    labelKey: THEME_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.LIGHT,
    icon: Sun,
  },
  {
    value: THEME_DROPDOWN_CONSTANTS.THEMES.DARK,
    labelKey: THEME_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.DARK,
    icon: Moon,
  },
  {
    value: THEME_DROPDOWN_CONSTANTS.THEMES.SYSTEM,
    labelKey: THEME_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.SYSTEM,
    icon: Laptop,
  },
];
