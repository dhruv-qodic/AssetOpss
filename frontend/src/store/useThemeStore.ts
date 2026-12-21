import { create } from 'zustand';
import { DEFAULT_THEME_COLOR, type ThemeColor, THEME_COLORS } from '@/constant/theme';
import i18n, { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@/i18n';
import { STORE_CONSTANTS } from '@/store/constants/useStoreConstant';
import type { ApiUserPreferences } from '@/services/authService';

export type Theme = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export type SupportedCurrency = 'USD' | 'INR' | 'EUR' | 'GBP';
export type SupportedDateFormat =
  | 'YYYY-MM-DD'
  | 'DD/MM/YYYY'
  | 'MM/DD/YYYY'
  | 'DD-MM-YYYY'
  | 'MMM d, yyyy'
  | 'd MMM yyyy'
  | 'MMMM d, yyyy';
export type { SupportedLanguage };

interface ThemeState {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  initializeTheme: () => void;
  themeColor: ThemeColor;
  setThemeColor: (themeColor: ThemeColor) => void;
  language: SupportedLanguage;
  setLanguage: (language: SupportedLanguage) => void;
  currency: SupportedCurrency;
  setCurrency: (currency: SupportedCurrency) => void;
  dateFormat: SupportedDateFormat;
  setDateFormat: (dateFormat: SupportedDateFormat) => void;
  hydratePreferences: (prefs?: Partial<ApiUserPreferences> | null) => void;
  resetPreferences: () => void;
}

/**
 * @description: Apply selected accent palette to the document root
 * @param {ThemeColor} themeColor - Selected application theme color
 * @returns {void}
 */
function applyThemeColor(themeColor: ThemeColor): void {
  if (typeof document === 'undefined') return;

  const selectedColor = THEME_COLORS.find((option) => option.value === themeColor);

  if (!selectedColor) return;

  const root = document.documentElement;

  root.setAttribute(STORE_CONSTANTS.THEME.THEME_COLOR_ATTRIBUTE, selectedColor.value);
}

/**
 * @description: Detect current system color scheme preference
 * @returns {ResolvedTheme} The resolved system theme ('light' or 'dark')
 */
function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return STORE_CONSTANTS.THEME.DEFAULT_RESOLVED_THEME;
  }
  return window.matchMedia(STORE_CONSTANTS.THEME.DARK_MODE_MEDIA_QUERY).matches
    ? STORE_CONSTANTS.THEME.DARK_THEME
    : STORE_CONSTANTS.THEME.DEFAULT_RESOLVED_THEME;
}

/**
 * @description: Resolve effective theme based on user selection and system preference
 * @param {Theme} theme - The theme to resolve
 * @returns {ResolvedTheme} The resolved theme
 */
function resolveTheme(theme: Theme): ResolvedTheme {
  return theme === STORE_CONSTANTS.THEME.SYSTEM_THEME ? getSystemTheme() : theme;
}

/**
 * @description: Apply selected theme to document root and color scheme
 * @param {Theme} theme - The theme to apply
 * @returns {ResolvedTheme} The resolved theme
 */
function applyTheme(theme: Theme): ResolvedTheme {
  if (typeof document === 'undefined') return STORE_CONSTANTS.THEME.DEFAULT_RESOLVED_THEME;

  const resolved = resolveTheme(theme);
  const root = document.documentElement;

  root.classList.toggle(
    STORE_CONSTANTS.THEME.DARK_CLASS,
    resolved === STORE_CONSTANTS.THEME.DARK_THEME,
  );
  root.style.colorScheme = resolved;

  return resolved;
}

let mediaQueryList: MediaQueryList | null = null;
let mediaListener: ((event: MediaQueryListEvent) => void) | null = null;

/**
 * @description: Set up system theme change listener
 * @param {() => void} onSystemChange - Callback invoked when system scheme changes
 * @returns {void}
 */
function setupSystemListener(onSystemChange: () => void) {
  if (typeof window === 'undefined') return;

  if (!mediaQueryList) {
    mediaQueryList = window.matchMedia(STORE_CONSTANTS.THEME.DARK_MODE_MEDIA_QUERY);
  }

  if (mediaListener) {
    mediaQueryList.removeEventListener(STORE_CONSTANTS.THEME.MEDIA_CHANGE_EVENT, mediaListener);
  }

  mediaListener = () => {
    onSystemChange();
  };

  mediaQueryList.addEventListener(STORE_CONSTANTS.THEME.MEDIA_CHANGE_EVENT, mediaListener);
}

/**
 * @description: In-memory Zustand store managing theme preferences, accent color, language, currency, and date formats.
 * Preferences are hydrated from and persisted via the backend Settings API.
 */
export const useThemeStore = create<ThemeState>()((set, get) => ({
  theme: STORE_CONSTANTS.THEME.DEFAULT_THEME,
  resolvedTheme:
    typeof window !== 'undefined'
      ? getSystemTheme()
      : STORE_CONSTANTS.THEME.DEFAULT_RESOLVED_THEME,

  setTheme: (theme) => {
    const resolved = applyTheme(theme);
    set({ theme, resolvedTheme: resolved });
  },

  toggleTheme: () => {
    const current = get().theme;
    const { LIGHT_THEME, DARK_THEME, SYSTEM_THEME } = STORE_CONSTANTS.THEME;
    const nextTheme: Theme =
      current === LIGHT_THEME
        ? DARK_THEME
        : current === DARK_THEME
          ? SYSTEM_THEME
          : LIGHT_THEME;

    const resolved = applyTheme(nextTheme);
    set({ theme: nextTheme, resolvedTheme: resolved });
  },

  initializeTheme: () => {
    applyThemeColor(get().themeColor);
    const currentTheme = get().theme;
    const resolved = applyTheme(currentTheme);
    set({ theme: currentTheme, resolvedTheme: resolved });

    const currentLang = get().language;
    if (i18n.language !== currentLang) {
      void i18n.changeLanguage(currentLang);
    }

    setupSystemListener(() => {
      if (get().theme === STORE_CONSTANTS.THEME.SYSTEM_THEME) {
        const updated = applyTheme(STORE_CONSTANTS.THEME.SYSTEM_THEME);
        set({ resolvedTheme: updated });
      }
    });
  },

  themeColor: DEFAULT_THEME_COLOR,

  setThemeColor: (themeColor) => {
    applyThemeColor(themeColor);
    set({ themeColor });
  },

  language: 'en',

  setLanguage: (language: SupportedLanguage) => {
    void i18n.changeLanguage(language);
    set({ language });
  },

  currency: STORE_CONSTANTS.THEME.DEFAULT_CURRENCY,

  setCurrency: (currency: SupportedCurrency) => {
    set({ currency });
  },

  dateFormat: STORE_CONSTANTS.THEME.DEFAULT_DATE_FORMAT,

  setDateFormat: (dateFormat: SupportedDateFormat) => {
    set({ dateFormat });
  },

  hydratePreferences: (prefs) => {
    if (!prefs) return;

    const nextTheme: Theme =
      prefs.theme === 'light' || prefs.theme === 'dark' || prefs.theme === 'system'
        ? prefs.theme
        : prefs.darkMode
          ? 'dark'
          : get().theme;

    const isValidColor =
      typeof prefs.themeColor === 'string' &&
      THEME_COLORS.some((c) => c.value === prefs.themeColor);
    const nextThemeColor: ThemeColor = isValidColor
      ? (prefs.themeColor as ThemeColor)
      : get().themeColor;

    const nextLanguage: SupportedLanguage =
      prefs.language && SUPPORTED_LANGUAGES.includes(prefs.language)
        ? prefs.language
        : get().language;

    const nextCurrency: SupportedCurrency =
      prefs.currency &&
      (STORE_CONSTANTS.THEME.VALID_CURRENCIES as readonly string[]).includes(prefs.currency)
        ? prefs.currency
        : get().currency;

    const nextDateFormat: SupportedDateFormat =
      prefs.dateFormat &&
      (STORE_CONSTANTS.THEME.VALID_DATE_FORMATS as readonly string[]).includes(prefs.dateFormat)
        ? prefs.dateFormat
        : get().dateFormat;

    const resolved = applyTheme(nextTheme);
    applyThemeColor(nextThemeColor);
    if (i18n.language !== nextLanguage) {
      void i18n.changeLanguage(nextLanguage);
    }

    set({
      theme: nextTheme,
      resolvedTheme: resolved,
      themeColor: nextThemeColor,
      language: nextLanguage,
      currency: nextCurrency,
      dateFormat: nextDateFormat,
    });
  },

  resetPreferences: () => {
    const defaultTheme = STORE_CONSTANTS.THEME.DEFAULT_THEME;
    const resolved = applyTheme(defaultTheme);
    applyThemeColor(DEFAULT_THEME_COLOR);
    if (i18n.language !== 'en') {
      void i18n.changeLanguage('en');
    }

    set({
      theme: defaultTheme,
      resolvedTheme: resolved,
      themeColor: DEFAULT_THEME_COLOR,
      language: 'en',
      currency: STORE_CONSTANTS.THEME.DEFAULT_CURRENCY,
      dateFormat: STORE_CONSTANTS.THEME.DEFAULT_DATE_FORMAT,
    });
  },
}));
