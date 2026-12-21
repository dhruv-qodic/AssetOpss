import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// English translations
import enAuth from '@/locales/en/auth';
import enAsset from '@/locales/en/asset';
import enEmployee from '@/locales/en/employee';
import enAllocation from '@/locales/en/allocation';
import enReport from '@/locales/en/report';
import enHistory from '@/locales/en/history';
import enDashboard from '@/locales/en/dashboard';
import enSetting from '@/locales/en/setting';
import enRequest from '@/locales/en/request';
import enMaintenance from '@/locales/en/maintenance';

// Gujarati translations
import guAuth from '@/locales/gu/auth';
import guAsset from '@/locales/gu/asset';
import guEmployee from '@/locales/gu/employee';
import guAllocation from '@/locales/gu/allocation';
import guReport from '@/locales/gu/report';
import guHistory from '@/locales/gu/history';
import guDashboard from '@/locales/gu/dashboard';
import guSetting from '@/locales/gu/setting';
import guRequest from '@/locales/gu/request';
import guMaintenance from '@/locales/gu/maintenance';

// Hindi translations
import hiAuth from '@/locales/hi/auth';
import hiAsset from '@/locales/hi/asset';
import hiEmployee from '@/locales/hi/employee';
import hiAllocation from '@/locales/hi/allocation';
import hiReport from '@/locales/hi/report';
import hiHistory from '@/locales/hi/history';
import hiDashboard from '@/locales/hi/dashboard';
import hiSetting from '@/locales/hi/setting';
import hiRequest from '@/locales/hi/request';
import hiMaintenance from '@/locales/hi/maintenance';

export const SUPPORTED_LANGUAGES = ['en', 'gu', 'hi'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export const supportedLanguages = SUPPORTED_LANGUAGES;
export const fallbackLng = 'en';
export const defaultNS = 'setting';

export const NAMESPACES = [
  'auth',
  'asset',
  'employee',
  'allocation',
  'report',
  'history',
  'dashboard',
  'setting',
  'request',
  'maintenance',
] as const;
export type Namespace = (typeof NAMESPACES)[number];

export const resources = {
  en: {
    auth: enAuth,
    asset: enAsset,
    employee: enEmployee,
    allocation: enAllocation,
    report: enReport,
    history: enHistory,
    dashboard: enDashboard,
    setting: enSetting,
    request: enRequest,
    maintenance: enMaintenance,
  },
  gu: {
    auth: guAuth,
    asset: guAsset,
    employee: guEmployee,
    allocation: guAllocation,
    report: guReport,
    history: guHistory,
    dashboard: guDashboard,
    setting: guSetting,
    request: guRequest,
    maintenance: guMaintenance,
  },
  hi: {
    auth: hiAuth,
    asset: hiAsset,
    employee: hiEmployee,
    allocation: hiAllocation,
    report: hiReport,
    history: hiHistory,
    dashboard: hiDashboard,
    setting: hiSetting,
    request: hiRequest,
    maintenance: hiMaintenance,
  },
} as const;

/**
 * Resolves default language preference without localStorage.
 * User language preference is hydrated from the backend settings API.
 * @returns {SupportedLanguage} The default language preference.
 */
export function getSavedLanguage(): SupportedLanguage {
  return fallbackLng;
}

if (!i18n.isInitialized) {
  void i18n.use(initReactI18next).init({
    resources,
    lng: getSavedLanguage(),
    fallbackLng: 'en',
    ns: NAMESPACES,
    defaultNS: 'asset',
    interpolation: {
      escapeValue: false, // React already escapes values safely
    },
    react: {
      useSuspense: false,
    },
  });
}

export default i18n;
