/**
 * @description: Constants, configuration values, and text strings for OrganizationTabPanel component
 */
export const ORGANIZATION_TAB_PANEL_CONSTANTS = {
  PANEL_ID: 'panel-organization',
  I18N_NAMESPACE: 'setting',
  TIME_CONVERSION: {
    MS_PER_MINUTE: 60 * 1000,
  },
  THEME_VALUES: {
    DARK: 'dark',
    LIGHT: 'light',
    SYSTEM: 'system',
  },
  TEST_IDS: {
    SECTION: 'org-settings-section',
    DATE_FORMAT_VALUE: 'org-date-format-value',
    SESSION_TIMEOUT_VALUE: 'org-session-timeout-value',
  },
  I18N: {
    TITLE: 'organization.title',
    DESCRIPTION: 'organization.description',
    CURRENCY_LABEL: 'organization.currencyLabel',
    DATE_FORMAT_LABEL: 'organization.dateFormatLabel',
    TIMEZONE_LABEL: 'organization.timezoneLabel',
    TIMEZONE_VALUE: 'organization.timezoneValue',
  },
  BADGE: {
    LIVE_SYNC: 'Live Sync',
    VERIFIED: 'Verified',
    LIVE: 'Live',
  },
  WORKSPACE: {
    TITLE: 'AssetOps Enterprise Fleet Workspace',
    CODE: 'ORG-FLEET-2026 • Verified Standard',
  },
  PREFERENCES: {
    CURRENCY: {
      VALUATION_STANDARD: 'Active valuation standard',
    },
    DATE_FORMAT: {
      SAMPLE_PREFIX: 'e.g.',
      DELIMITER: '-',
    },
    LANGUAGE: {
      TITLE: 'Interface Language',
      SUBTITLE: 'System UI translation active',
    },
    THEME: {
      TITLE: 'Theme & Accent',
      MODE_SUFFIX: 'mode',
      ACCENT_LABEL: 'Accent:',
    },
    TIMEZONE: {
      SUBTITLE: 'Audit log synchronization',
    },
    SESSION: {
      TITLE: 'Session Inactivity',
      UNIT: 'Minutes',
      SUBTITLE: 'Enforced across all open tabs',
    },
  },
  FOOTER: {
    NOTICE: 'Updates apply immediately to inventory & reports',
    VERSION: 'v2.4.0',
  },
} as const;
