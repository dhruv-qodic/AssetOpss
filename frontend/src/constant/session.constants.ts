/**
 * @description: Global constants and configuration definitions for Session domain
 */
export const DEFAULT_SESSION_TIMEOUT_MINUTES = 5;
export const DEFAULT_SESSION_TIMEOUT_MS = DEFAULT_SESSION_TIMEOUT_MINUTES * 60 * 1000;

export interface SessionTimeoutOption {
  minutes: number;
  labelKey: string;
  defaultLabel: string;
  descriptionKey: string;
  description: string;
}

export const SESSION_TIMEOUT_OPTIONS: readonly SessionTimeoutOption[] = [
  {
    minutes: 5,
    labelKey: 'security.timeout5m',
    defaultLabel: '5 Minutes',
    descriptionKey: 'security.timeout5mDesc',
    description: 'High security environments & shared kiosks',
  },
  {
    minutes: 15,
    labelKey: 'security.timeout15m',
    defaultLabel: '15 Minutes (Default)',
    descriptionKey: 'security.timeout15mDesc',
    description: 'Balanced enterprise protection and standard workflow',
  },
  {
    minutes: 30,
    labelKey: 'security.timeout30m',
    defaultLabel: '30 Minutes',
    descriptionKey: 'security.timeout30mDesc',
    description: 'Extended workstation productivity sessions',
  },
  {
    minutes: 60,
    labelKey: 'security.timeout60m',
    defaultLabel: '60 Minutes (1 Hour)',
    descriptionKey: 'security.timeout60mDesc',
    description: 'Long duration monitoring dashboards',
  },
] as const;

export const SESSION_STORAGE_KEYS = {
  LAST_ACTIVITY: 'assetops_last_activity',
  TIMEOUT_DURATION: 'assetops_session_timeout',
  SESSION_EXPIRED: 'assetops_session_expired',
} as const;

export const SESSION_MESSAGES = {
  EXPIRED_DEFAULT: 'Your session has expired. Please log in again.',
  EXPIRED_INACTIVITY: 'Your session has expired due to inactivity. Please log in again.',
  EXPIRED_ACTION: 'Your session has expired. Please log in again to continue.',
  TIMEOUT_UPDATED: (minutes: number) => `Session timeout updated to ${minutes} minutes.`,
  SIMULATED_TIMEOUT: 'Session timeout simulated for testing.',
} as const;

export const ACTIVITY_TRACKING_EVENTS = [
  'mousedown',
  'mousemove',
  'keydown',
  'scroll',
  'touchstart',
  'click',
] as const;
