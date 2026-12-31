/**
 * @description: Constants, tab validation arrays, tab definitions, and test IDs for SettingsPage page
 */
import { Palette, Languages, Coins, Calendar, ShieldCheck, KeyRound } from 'lucide-react';
import type { SettingsTab, SettingsTabDefinition } from '@/types/settings';

export const VALID_SETTINGS_TABS: readonly SettingsTab[] = [
  'appearance',
  'language',
  'currency',
  'dateFormat',
  'security',
  'changePassword',
] as const;

export const DEFAULT_SETTINGS_TAB: SettingsTab = 'appearance';

export const SETTINGS_TABS: readonly SettingsTabDefinition[] = [
  {
    id: 'appearance',
    labelKey: 'tabs.appearance',
    defaultLabel: 'Appearance',
    icon: Palette,
    description: 'Customize theme mode and accent color',
  },
  {
    id: 'language',
    labelKey: 'tabs.language',
    defaultLabel: 'Language',
    icon: Languages,
    description: 'Manage interface display language',
  },
  {
    id: 'currency',
    labelKey: 'tabs.currency',
    defaultLabel: 'Currency',
    icon: Coins,
    description: 'Configure global currency and valuation',
  },
  {
    id: 'dateFormat',
    labelKey: 'tabs.dateFormat',
    defaultLabel: 'Date Format',
    icon: Calendar,
    description: 'Configure global date display preference',
  },
  {
    id: 'security',
    labelKey: 'tabs.security',
    defaultLabel: 'Security & Session',
    icon: ShieldCheck,
    description: 'Configure session timeout and authentication preferences',
  },
  {
    id: 'changePassword',
    labelKey: 'tabs.changePassword',
    defaultLabel: 'Change Password',
    icon: KeyRound,
    description: 'Update your account password or request a password reset link',
  },
] as const;

export const SETTINGS_PAGE_CONSTANTS = {
  I18N_NAMESPACE: 'setting',
  SEARCH_PARAM_KEY: 'tab',
  LEGACY_ORGANIZATION_TAB: 'organization',
  I18N: {
    TITLE: 'title',
    DESCRIPTION: 'description',
  },
  TEST_IDS: {
    DATE_FORMAT_QUICK_PILL: 'quick-pill-date-format',
    TAB: (tabId: string): string => `settings-tab-${tabId}`,
    TAB_ELEMENT: (tabId: string): string => `tab-${tabId}`,
    PANEL_ELEMENT: (tabId: string): string => `panel-${tabId}`,
  },
} as const;
