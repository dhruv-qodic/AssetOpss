/**
 * @description: Centralized date formatting, parsing, and preference utilities for AssetOps powered by date-fns
 */
import {
  addYears,
  differenceInCalendarDays,
  format as dateFnsFormat,
  isValid,
  parseISO,
} from 'date-fns';
import i18n from '@/i18n';
import { useThemeStore, type SupportedDateFormat } from '@/store/useThemeStore';

export type { SupportedDateFormat };

export interface DateFormatOption {
  key: SupportedDateFormat;
  /** Format pattern for date-fns format() */
  pattern: string;
  /** Format pattern for date-fns format() including time */
  dateTimePattern: string;
  /** Human readable format label */
  label: string;
  /** Geographical / standard context */
  description: string;
  /** Representative static example */
  example: string;
}

/** Default system fallback date format: ISO 8601 */
export const DEFAULT_DATE_FORMAT: SupportedDateFormat = 'YYYY-MM-DD';

/**
 * Supported date formats across AssetOps application with date-fns format patterns.
 */
export const SUPPORTED_DATE_FORMATS: Record<SupportedDateFormat, DateFormatOption> = {
  'YYYY-MM-DD': {
    key: 'YYYY-MM-DD',
    pattern: 'yyyy-MM-dd',
    dateTimePattern: 'yyyy-MM-dd HH:mm',
    label: 'YYYY-MM-DD',
    description: 'ISO 8601 (e.g. 2026-10-16)',
    example: '2026-10-16',
  },
  'DD/MM/YYYY': {
    key: 'DD/MM/YYYY',
    pattern: 'dd/MM/yyyy',
    dateTimePattern: 'dd/MM/yyyy HH:mm',
    label: 'DD/MM/YYYY',
    description: 'European & Indian Standard (e.g. 16/10/2026)',
    example: '16/10/2026',
  },
  'MM/DD/YYYY': {
    key: 'MM/DD/YYYY',
    pattern: 'MM/dd/yyyy',
    dateTimePattern: 'MM/dd/yyyy hh:mm a',
    label: 'MM/DD/YYYY',
    description: 'US Standard (e.g. 10/16/2026)',
    example: '10/16/2026',
  },
  'DD-MM-YYYY': {
    key: 'DD-MM-YYYY',
    pattern: 'dd-MM-yyyy',
    dateTimePattern: 'dd-MM-yyyy HH:mm',
    label: 'DD-MM-YYYY',
    description: 'Hyphenated Standard (e.g. 16-10-2026)',
    example: '16-10-2026',
  },
  'MMM d, yyyy': {
    key: 'MMM d, yyyy',
    pattern: 'MMM d, yyyy',
    dateTimePattern: 'MMM d, yyyy, h:mm a',
    label: 'MMM D, YYYY',
    description: 'Abbreviated Month (e.g. Oct 16, 2026)',
    example: 'Oct 16, 2026',
  },
  'd MMM yyyy': {
    key: 'd MMM yyyy',
    pattern: 'd MMM yyyy',
    dateTimePattern: 'd MMM yyyy, HH:mm',
    label: 'D MMM YYYY',
    description: 'Day-First Abbreviated (e.g. 16 Oct 2026)',
    example: '16 Oct 2026',
  },
  'MMMM d, yyyy': {
    key: 'MMMM d, yyyy',
    pattern: 'MMMM d, yyyy',
    dateTimePattern: 'MMMM d, yyyy, h:mm a',
    label: 'MMMM D, YYYY',
    description: 'Full Month Name (e.g. October 16, 2026)',
    example: 'October 16, 2026',
  },
};

/**
 * @description: Safely parse any date string, timestamp, or Date object into a valid Date instance
 * @param {Date | string | number | null | undefined} input - Value to parse into a Date
 * @returns {Date | null} Parsed Date instance or null if invalid
 */
export function toValidDate(input: Date | string | number | null | undefined): Date | null {
  if (input == null || input === '') return null;

  if (input instanceof Date) {
    return isValid(input) ? input : null;
  }

  if (typeof input === 'number') {
    const dateObject = new Date(input);
    return isValid(dateObject) ? dateObject : null;
  }

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return null;

    // Fast path: date-only strings 'YYYY-MM-DD'
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const parsedIso = parseISO(trimmed);
      if (isValid(parsedIso)) return parsedIso;
    }

    // Try ISO string parser
    const parsedIso = parseISO(trimmed);
    if (isValid(parsedIso)) return parsedIso;

    // Fallback to standard Date constructor
    const dateObject = new Date(trimmed);
    if (isValid(dateObject)) return dateObject;
  }

  return null;
}

export interface FormatDateOptions {
  format?: SupportedDateFormat;
  fallback?: string;
}

/**
 * @description: Format a date value into the user's preferred format using date-fns
 * @param {Date | string | number | null} [date] - Date object, timestamp, or date string
 * @param {string} [fallback='-'] - Fallback string if date is null/undefined or invalid
 * @param {SupportedDateFormat | FormatDateOptions | Intl.DateTimeFormatOptions} [optionsOrFormat] - Explicit format key or options override
 * @param {string} [_legacyLocale] - Legacy locale argument
 * @returns {string} Formatted date string
 */
export function formatDate(
  date?: string | number | Date | null,
  fallback = '-',
  optionsOrFormat?: SupportedDateFormat | FormatDateOptions | Intl.DateTimeFormatOptions,
  _legacyLocale?: string,
): string {
  if (date == null || date === '') {
    return fallback;
  }

  const validDate = toValidDate(date);
  if (!validDate) {
    // If it's a non-empty string that's not parseable as a date (e.g. 'Valid (Until Apr 2027)'), preserve it
    return typeof date === 'string' && date.trim() !== '' ? date : fallback;
  }

  // Resolve target date format key
  let formatKey: SupportedDateFormat;

  if (typeof optionsOrFormat === 'string') {
    formatKey = optionsOrFormat;
  } else if (
    optionsOrFormat &&
    typeof optionsOrFormat === 'object' &&
    'format' in optionsOrFormat &&
    typeof optionsOrFormat.format === 'string'
  ) {
    formatKey = optionsOrFormat.format;
  } else {
    try {
      formatKey = useThemeStore.getState().dateFormat;
    } catch {
      formatKey = DEFAULT_DATE_FORMAT;
    }
  }

  const config = SUPPORTED_DATE_FORMATS[formatKey];

  try {
    return dateFnsFormat(validDate, config.pattern);
  } catch {
    return typeof date === 'string' ? date : fallback;
  }
}

/**
 * @description: Format a date value including timestamp (date + time) using the user's preferred format
 * @param {Date | string | number | null} [date] - Date object, timestamp, or ISO string
 * @param {string} [fallback='-'] - Fallback string if date is null/undefined or invalid
 * @param {SupportedDateFormat} [formatOption] - Optional format key override
 * @returns {string} Formatted date and time string
 */
export function formatDateTime(
  date?: string | number | Date | null,
  fallback = '-',
  formatOption?: SupportedDateFormat,
): string {
  if (date == null || date === '') {
    return fallback;
  }

  const validDate = toValidDate(date);
  if (!validDate) {
    return typeof date === 'string' && date.trim() !== '' ? date : fallback;
  }

  let formatKey: SupportedDateFormat;
  if (formatOption) {
    formatKey = formatOption;
  } else {
    try {
      formatKey = useThemeStore.getState().dateFormat;
    } catch {
      formatKey = DEFAULT_DATE_FORMAT;
    }
  }

  const config = SUPPORTED_DATE_FORMATS[formatKey];

  try {
    return dateFnsFormat(validDate, config.dateTimePattern);
  } catch {
    return typeof date === 'string' ? date : fallback;
  }
}

/**
 * @description: Return the date-fns format pattern for a given SupportedDateFormat or active format
 * @param {SupportedDateFormat} [formatKey] - Format key
 * @returns {string} Date-fns format pattern
 */
export function getDateFormatPattern(formatKey?: SupportedDateFormat): string {
  const key = formatKey ?? useThemeStore.getState().dateFormat;
  return SUPPORTED_DATE_FORMATS[key].pattern;
}

/**
 * @description: Return the human-readable label for a given format key or active format
 * @param {SupportedDateFormat} [formatKey] - Format key
 * @returns {string} Human-readable format label
 */
export function getDateFormatLabel(formatKey?: SupportedDateFormat): string {
  const key = formatKey ?? useThemeStore.getState().dateFormat;
  return SUPPORTED_DATE_FORMATS[key].label;
}

/**
 * @description: Format an ISO date string or timestamp into a relative human-readable time interval (e.g. 'Just now', '12m ago')
 * @param {string | number | Date | null} [dateString] - ISO date string, timestamp, or Date
 * @param {string} [fallback='recently'] - Fallback string if date is falsy
 * @returns {string} Relative time string
 */
export function formatRelativeTime(
  dateString?: string | number | Date | null,
  fallback = 'recently',
): string {
  if (!dateString) return fallback;

  const str = String(dateString);
  // If already relative formatted (e.g. '12m ago' or 'Just now')
  if (str.includes('ago') || str === 'Just now') {
    return str;
  }

  const validDate = toValidDate(dateString);
  if (!validDate) return str;

  const parsed = validDate.getTime();
  const diffMs = Date.now() - parsed;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHour = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHour / 24);

  const translate = (key: string, options?: Record<string, unknown>) => {
    try {
      if (i18n.isInitialized) {
        return i18n.t(key, options);
      }
    } catch {
      // ignore
    }
    return (options?.defaultValue as string) || key;
  };

  if (diffSec < 45) {
    return translate('history:relativeTime.justNow', { defaultValue: 'Just now' });
  }
  if (diffMin < 60) {
    const count = Math.max(1, diffMin);
    return translate('history:relativeTime.minutesAgo', {
      count,
      defaultValue: `${count}m ago`,
    });
  }
  if (diffHour < 24) {
    return translate('history:relativeTime.hoursAgo', {
      count: diffHour,
      defaultValue: `${diffHour}h ago`,
    });
  }
  if (diffDay === 1) {
    return translate('history:relativeTime.yesterday', { defaultValue: 'Yesterday' });
  }
  if (diffDay < 30) {
    return translate('history:relativeTime.daysAgo', {
      count: diffDay,
      defaultValue: `${diffDay}d ago`,
    });
  }

  // For dates older than 30 days, format consistently according to user preference!
  return formatDate(validDate);
}

export type WarrantyStatus = 'expired' | 'expiring-soon' | 'active' | 'none';

export type WarrantyExpiryFilter = '30-days' | '60-days' | '90-days' | 'expired' | null;

export interface WarrantyCounts {
  expiringSoonCount: number;
  expiredCount: number;
}

/**
 * @description: Evaluate the warranty status for an asset relative to a reference date
 * @param {string | number | Date | null | undefined} [warrantyDate] - Warranty expiry date value
 * @param {Date} [referenceDate=new Date()] - Reference date for comparison
 * @returns {WarrantyStatus} 'expired' | 'expiring-soon' | 'active' | 'none'
 */
export function getWarrantyStatus(
  warrantyDate?: string | number | Date | null,
  referenceDate: Date = new Date(),
): WarrantyStatus {
  if (warrantyDate == null || warrantyDate === '') {
    return 'none';
  }

  const validDate = toValidDate(warrantyDate);
  if (!validDate) {
    return 'none';
  }

  const diff = differenceInCalendarDays(validDate, referenceDate);

  if (diff < 0) {
    return 'expired';
  }
  if (diff <= 30) {
    return 'expiring-soon';
  }
  return 'active';
}

/**
 * @description: Calculate dynamic warranty counts across a collection of assets
 * @param {Array<{ warrantyExpiry?: string | null }>} assets - Asset records
 * @param {Date} [referenceDate=new Date()] - Reference date for calculation
 * @returns {WarrantyCounts} Counts for expiring-soon (0-30 days) and expired (< 0 days)
 */
export function calculateWarrantyCounts(
  assets: Array<{ warrantyExpiry?: string | null }>,
  referenceDate: Date = new Date(),
): WarrantyCounts {
  let expiringSoonCount = 0;
  let expiredCount = 0;

  for (const asset of assets) {
    const status = getWarrantyStatus(asset.warrantyExpiry, referenceDate);
    if (status === 'expiring-soon') {
      expiringSoonCount++;
    } else if (status === 'expired') {
      expiredCount++;
    }
  }

  return { expiringSoonCount, expiredCount };
}

/**
 * @description: Check if a warranty expiry date matches the specified warranty filter window
 * @param {string | number | Date | null | undefined} [warrantyDate] - Warranty expiry date
 * @param {WarrantyExpiryFilter} [filter] - Warranty filter to check against
 * @param {Date} [referenceDate=new Date()] - Reference comparison date
 * @returns {boolean} Whether the warranty date satisfies the filter
 */
export function matchesWarrantyFilter(
  warrantyDate?: string | number | Date | null,
  filter?: WarrantyExpiryFilter,
  referenceDate: Date = new Date(),
): boolean {
  if (!filter) {
    return true;
  }

  const validDate = toValidDate(warrantyDate);
  if (!validDate) {
    return false;
  }

  const diff = differenceInCalendarDays(validDate, referenceDate);

  switch (filter) {
    case '30-days':
      return diff >= 0 && diff <= 30;
    case '60-days':
      return diff >= 0 && diff <= 60;
    case '90-days':
      return diff >= 0 && diff <= 90;
    case 'expired':
      return diff < 0;
    default:
      return true;
  }
}

/**
 * @description: Calculate the total warranty coverage duration (in years or months) between purchaseDate and warrantyExpiry
 * @param {string | number | Date | null | undefined} [purchaseDate] - Asset acquisition date
 * @param {string | number | Date | null | undefined} [warrantyExpiry] - Asset warranty expiry date
 * @returns {string | null} Formatted duration string (e.g. '1 Year', '3 Years') or null
 */
export function getWarrantyDurationLabel(
  purchaseDate?: string | number | Date | null,
  warrantyExpiry?: string | number | Date | null,
): string | null {
  const start = toValidDate(purchaseDate);
  const end = toValidDate(warrantyExpiry);

  if (!start || !end) {
    return null;
  }

  const totalDays = differenceInCalendarDays(end, start);
  if (totalDays <= 0) {
    return null;
  }

  // Check approximate full years (365 days)
  const years = Math.round(totalDays / 365);
  if (years >= 1) {
    return `${years} ${years === 1 ? 'Year' : 'Years'}`;
  }

  // Under 1 year: approximate months
  const months = Math.round(totalDays / 30.4375);
  if (months >= 1) {
    return `${months} ${months === 1 ? 'Month' : 'Months'}`;
  }

  return `${totalDays} ${totalDays === 1 ? 'Day' : 'Days'}`;
}

/**
 * @description: Return a human-readable remaining time or elapsed time label for an asset warranty relative to a reference date
 * @param {string | number | Date | null | undefined} [warrantyExpiry] - Warranty expiry date
 * @param {Date} [referenceDate=new Date()] - Comparison reference date
 * @returns {string | null} Relative summary (e.g. 'Expires today', '14 days left') or null
 */
export function getWarrantyRemainingLabel(
  warrantyExpiry?: string | number | Date | null,
  referenceDate: Date = new Date(),
): string | null {
  const validDate = toValidDate(warrantyExpiry);
  if (!validDate) {
    return null;
  }

  const diff = differenceInCalendarDays(validDate, referenceDate);

  if (diff < 0) {
    const absDiff = Math.abs(diff);
    if (absDiff === 1) return 'Expired yesterday';
    if (absDiff <= 30) return `Expired ${absDiff}d ago`;
    if (absDiff < 365) return `Expired ${Math.round(absDiff / 30.4)}mo ago`;
    const elapsedYears = Math.round(absDiff / 365);
    return `Expired ${elapsedYears}y ago`;
  }

  if (diff === 0) return 'Expires today';
  if (diff === 1) return 'Expires tomorrow';
  if (diff <= 30) return `${diff} days left`;
  if (diff < 365) {
    const remainingMonths = Math.round(diff / 30.4);
    return `${remainingMonths} ${remainingMonths === 1 ? 'month' : 'months'} left`;
  }
  const remainingYears = (diff / 365).toFixed(1).replace('.0', '');
  return `${remainingYears} years left`;
}

/**
 * @description: Calculate a default warranty expiry date based on a purchase date by adding a given number of years (default 3)
 * @param {string | number | Date | null | undefined} [purchaseDate] - Asset acquisition date
 * @param {number} [years=3] - Number of years to add
 * @returns {string} Formatted ISO date string 'YYYY-MM-DD' or empty string
 */
export function calculateDefaultWarrantyDate(
  purchaseDate?: string | number | Date | null,
  years: number = 3,
): string {
  if (!purchaseDate) return '';
  const valid = toValidDate(purchaseDate);
  if (!valid) return '';
  const future = addYears(valid, years);
  return dateFnsFormat(future, 'yyyy-MM-dd');
}
