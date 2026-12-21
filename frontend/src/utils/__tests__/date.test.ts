import { describe, it, expect, beforeEach } from 'vitest';
import {
  DEFAULT_DATE_FORMAT,
  SUPPORTED_DATE_FORMATS,
  toValidDate,
  formatDate,
  formatDateTime,
  getDateFormatPattern,
  getDateFormatLabel,
  formatRelativeTime,
  getWarrantyStatus,
  calculateWarrantyCounts,
  matchesWarrantyFilter,
  getWarrantyDurationLabel,
  getWarrantyRemainingLabel,
  calculateDefaultWarrantyDate,
  type SupportedDateFormat,
} from '@/utils/date';
import { useThemeStore } from '@/store/useThemeStore';

describe('Global Date Formatting & Preference System (date-fns)', () => {
  beforeEach(() => {
    localStorage.clear();
    useThemeStore.setState({ dateFormat: 'YYYY-MM-DD' });
  });

  describe('1. Default Date Format and Configurations', () => {
    it('should have YYYY-MM-DD as the default fallback format', () => {
      expect(DEFAULT_DATE_FORMAT).toBe('YYYY-MM-DD');
    });

    it('should provide complete configuration for all supported date formats', () => {
      const keys: SupportedDateFormat[] = [
        'YYYY-MM-DD',
        'DD/MM/YYYY',
        'MM/DD/YYYY',
        'DD-MM-YYYY',
        'MMM d, yyyy',
        'd MMM yyyy',
        'MMMM d, yyyy',
      ];

      keys.forEach((key) => {
        const config = SUPPORTED_DATE_FORMATS[key];
        expect(config).toBeDefined();
        expect(config.key).toBe(key);
        expect(config.pattern).toBeTypeOf('string');
        expect(config.dateTimePattern).toBeTypeOf('string');
        expect(config.label).toBeTypeOf('string');
        expect(config.description).toBeTypeOf('string');
        expect(config.example).toBeTypeOf('string');
      });
    });

    it('should return correct pattern and label helpers', () => {
      expect(getDateFormatPattern('DD/MM/YYYY')).toBe('dd/MM/yyyy');
      expect(getDateFormatLabel('DD/MM/YYYY')).toBe('DD/MM/YYYY');
      expect(getDateFormatPattern()).toBe('yyyy-MM-dd'); // Default
      expect(getDateFormatLabel()).toBe('YYYY-MM-DD');
    });
  });

  describe('2. Date Parsing (toValidDate)', () => {
    it('should parse YYYY-MM-DD date-only strings accurately without timezone shift', () => {
      const parsed = toValidDate('2026-10-16');
      expect(parsed).not.toBeNull();
      expect(parsed?.getFullYear()).toBe(2026);
      expect(parsed?.getMonth()).toBe(9); // 0-indexed: 9 is October
      expect(parsed?.getDate()).toBe(16);
    });

    it('should parse numeric epoch timestamps', () => {
      const timestamp = new Date(2026, 9, 16, 12, 0, 0).getTime();
      const parsed = toValidDate(timestamp);
      expect(parsed).not.toBeNull();
      expect(parsed?.getFullYear()).toBe(2026);
      expect(parsed?.getDate()).toBe(16);
    });

    it('should accept existing Date objects', () => {
      const original = new Date(2026, 5, 20);
      const parsed = toValidDate(original);
      expect(parsed).toBe(original);
    });

    it('should return null for null, undefined, empty string, or invalid date values', () => {
      expect(toValidDate(null)).toBeNull();
      expect(toValidDate(undefined)).toBeNull();
      expect(toValidDate('')).toBeNull();
      expect(toValidDate('   ')).toBeNull();
      expect(toValidDate('not-a-valid-date')).toBeNull();
    });
  });

  describe('3. Date Formatting (formatDate)', () => {
    const testDate = '2026-10-16';

    it('should format date with default format (YYYY-MM-DD)', () => {
      expect(formatDate(testDate)).toBe('2026-10-16');
    });

    it('should format date according to user preference in global store', () => {
      useThemeStore.setState({ dateFormat: 'DD/MM/YYYY' });
      expect(formatDate(testDate)).toBe('16/10/2026');

      useThemeStore.setState({ dateFormat: 'MM/DD/YYYY' });
      expect(formatDate(testDate)).toBe('10/16/2026');

      useThemeStore.setState({ dateFormat: 'DD-MM-YYYY' });
      expect(formatDate(testDate)).toBe('16-10-2026');

      useThemeStore.setState({ dateFormat: 'MMM d, yyyy' });
      expect(formatDate(testDate)).toBe('Oct 16, 2026');

      useThemeStore.setState({ dateFormat: 'd MMM yyyy' });
      expect(formatDate(testDate)).toBe('16 Oct 2026');

      useThemeStore.setState({ dateFormat: 'MMMM d, yyyy' });
      expect(formatDate(testDate)).toBe('October 16, 2026');
    });

    it('should support explicit format override argument as string', () => {
      useThemeStore.setState({ dateFormat: 'YYYY-MM-DD' });
      expect(formatDate(testDate, '-', 'DD/MM/YYYY')).toBe('16/10/2026');
      expect(formatDate(testDate, '-', 'MMM d, yyyy')).toBe('Oct 16, 2026');
    });

    it('should support explicit format override in options object', () => {
      expect(formatDate(testDate, '-', { format: 'd MMM yyyy' })).toBe('16 Oct 2026');
    });

    it('should return fallback string when date is null, undefined, or empty', () => {
      expect(formatDate(null)).toBe('-');
      expect(formatDate(undefined, 'N/A')).toBe('N/A');
      expect(formatDate('', 'No Date')).toBe('No Date');
    });

    it('should gracefully preserve unparseable descriptive strings like warranty text', () => {
      const warranty = 'Valid (Until Apr 2027)';
      expect(formatDate(warranty)).toBe('Valid (Until Apr 2027)');
    });
  });

  describe('4. Date & Time Formatting (formatDateTime)', () => {
    it('should format date and time according to active format pattern', () => {
      const date = new Date(2026, 9, 16, 14, 30, 0);

      useThemeStore.setState({ dateFormat: 'YYYY-MM-DD' });
      expect(formatDateTime(date)).toBe('2026-10-16 14:30');

      useThemeStore.setState({ dateFormat: 'DD/MM/YYYY' });
      expect(formatDateTime(date)).toBe('16/10/2026 14:30');

      useThemeStore.setState({ dateFormat: 'MMM d, yyyy' });
      expect(formatDateTime(date)).toBe('Oct 16, 2026, 2:30 PM');
    });

    it('should handle null, undefined, or invalid inputs gracefully', () => {
      expect(formatDateTime(null)).toBe('-');
      expect(formatDateTime(undefined, 'N/A')).toBe('N/A');
      expect(formatDateTime('invalid')).toBe('invalid');
    });
  });

  describe('5. Relative Time Formatting (formatRelativeTime)', () => {
    it('should return already relative strings unchanged', () => {
      expect(formatRelativeTime('5m ago')).toBe('5m ago');
      expect(formatRelativeTime('Just now')).toBe('Just now');
    });

    it('should return "Just now" for dates within 45 seconds', () => {
      const now = new Date(Date.now() - 10000).toISOString();
      expect(formatRelativeTime(now)).toBe('Just now');
    });

    it('should format minutes ago accurately', () => {
      const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();
      expect(formatRelativeTime(tenMinsAgo)).toBe('10m ago');
    });

    it('should format hours ago accurately', () => {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
      expect(formatRelativeTime(twoHoursAgo)).toBe('2h ago');
    });

    it('should format yesterday accurately', () => {
      const yesterday = new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString();
      expect(formatRelativeTime(yesterday)).toBe('Yesterday');
    });

    it('should format days ago within 30 days', () => {
      const fiveDaysAgo = new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString();
      expect(formatRelativeTime(fiveDaysAgo)).toBe('5d ago');
    });

    it('should format dates older than 30 days using active date format preference', () => {
      useThemeStore.setState({ dateFormat: 'DD/MM/YYYY' });
      const oldDate = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
      const expected = formatDate(oldDate, '-', 'DD/MM/YYYY');
      expect(formatRelativeTime(oldDate)).toBe(expected);
    });
  });

  describe('5. Warranty Status & Count Calculations', () => {
    const referenceDate = new Date(2026, 9, 26, 12, 0, 0); // Oct 26, 2026

    it('should identify warranties expiring today as expiring-soon', () => {
      expect(getWarrantyStatus('2026-10-26', referenceDate)).toBe('expiring-soon');
    });

    it('should identify warranties within the next 30 days as expiring-soon', () => {
      expect(getWarrantyStatus('2026-10-27', referenceDate)).toBe('expiring-soon'); // 1 day
      expect(getWarrantyStatus('2026-11-15', referenceDate)).toBe('expiring-soon'); // 20 days
      expect(getWarrantyStatus('2026-11-25', referenceDate)).toBe('expiring-soon'); // 30 days (last day)
    });

    it('should identify warranties beyond 30 days as active', () => {
      expect(getWarrantyStatus('2026-11-26', referenceDate)).toBe('active'); // 31 days
      expect(getWarrantyStatus('2027-01-01', referenceDate)).toBe('active');
    });

    it('should identify warranties before today as expired', () => {
      expect(getWarrantyStatus('2026-10-25', referenceDate)).toBe('expired'); // yesterday
      expect(getWarrantyStatus('2025-10-26', referenceDate)).toBe('expired'); // 1 year ago
    });

    it('should return none for missing, blank, or invalid dates', () => {
      expect(getWarrantyStatus(null, referenceDate)).toBe('none');
      expect(getWarrantyStatus(undefined, referenceDate)).toBe('none');
      expect(getWarrantyStatus('', referenceDate)).toBe('none');
      expect(getWarrantyStatus('   ', referenceDate)).toBe('none');
      expect(getWarrantyStatus('invalid-date', referenceDate)).toBe('none');
      expect(getWarrantyStatus('Valid (Until Apr 2027)', referenceDate)).toBe('none');
    });

    it('should calculate warranty counts correctly across an asset array', () => {
      const assets = [
        { warrantyExpiry: '2026-10-26' }, // expiring-soon (today)
        { warrantyExpiry: '2026-11-10' }, // expiring-soon (15 days)
        { warrantyExpiry: '2026-11-25' }, // expiring-soon (30 days)
        { warrantyExpiry: '2026-10-25' }, // expired (yesterday)
        { warrantyExpiry: '2025-01-01' }, // expired (past)
        { warrantyExpiry: '2026-11-26' }, // active (> 30 days)
        { warrantyExpiry: '2027-10-26' }, // active (> 30 days)
        { warrantyExpiry: undefined }, // excluded (missing)
        { warrantyExpiry: '' }, // excluded (blank)
        { warrantyExpiry: '   ' }, // excluded (whitespace)
        { warrantyExpiry: 'invalid' }, // excluded (invalid)
      ];

      const counts = calculateWarrantyCounts(assets, referenceDate);
      expect(counts.expiringSoonCount).toBe(3);
      expect(counts.expiredCount).toBe(2);
    });

    describe('matchesWarrantyFilter', () => {
      it('should return true for all dates when filter is null or undefined', () => {
        expect(matchesWarrantyFilter('2026-10-26', null, referenceDate)).toBe(true);
        expect(matchesWarrantyFilter('2026-10-25', null, referenceDate)).toBe(true);
        expect(matchesWarrantyFilter(undefined, null, referenceDate)).toBe(true);
        expect(matchesWarrantyFilter('', undefined, referenceDate)).toBe(true);
        expect(matchesWarrantyFilter('invalid', null, referenceDate)).toBe(true);
      });

      it('should match 30-day window including today and 30th day, but exclude 31+ days and expired', () => {
        // Reference is 2026-10-26
        expect(matchesWarrantyFilter('2026-10-26', '30-days', referenceDate)).toBe(true); // 0 days (today)
        expect(matchesWarrantyFilter('2026-11-05', '30-days', referenceDate)).toBe(true); // 10 days
        expect(matchesWarrantyFilter('2026-11-25', '30-days', referenceDate)).toBe(true); // 30 days (last day)
        expect(matchesWarrantyFilter('2026-11-26', '30-days', referenceDate)).toBe(false); // 31 days
        expect(matchesWarrantyFilter('2026-12-05', '30-days', referenceDate)).toBe(false); // 40 days
        expect(matchesWarrantyFilter('2026-10-25', '30-days', referenceDate)).toBe(false); // yesterday (-1 day)
        expect(matchesWarrantyFilter('2025-01-01', '30-days', referenceDate)).toBe(false); // past
        expect(matchesWarrantyFilter(null, '30-days', referenceDate)).toBe(false);
        expect(matchesWarrantyFilter('', '30-days', referenceDate)).toBe(false);
        expect(matchesWarrantyFilter('invalid', '30-days', referenceDate)).toBe(false);
      });

      it('should match 60-day window including 40 days, but exclude 61+ days and expired', () => {
        expect(matchesWarrantyFilter('2026-10-26', '60-days', referenceDate)).toBe(true); // 0 days (today)
        expect(matchesWarrantyFilter('2026-11-05', '60-days', referenceDate)).toBe(true); // 10 days
        expect(matchesWarrantyFilter('2026-12-05', '60-days', referenceDate)).toBe(true); // 40 days
        expect(matchesWarrantyFilter('2026-12-25', '60-days', referenceDate)).toBe(true); // 60 days
        expect(matchesWarrantyFilter('2026-12-26', '60-days', referenceDate)).toBe(false); // 61 days
        expect(matchesWarrantyFilter('2026-10-25', '60-days', referenceDate)).toBe(false); // yesterday
        expect(matchesWarrantyFilter(null, '60-days', referenceDate)).toBe(false);
      });

      it('should match 90-day window including 40 and 80 days, but exclude 91+ days and expired', () => {
        expect(matchesWarrantyFilter('2026-10-26', '90-days', referenceDate)).toBe(true); // 0 days (today)
        expect(matchesWarrantyFilter('2026-11-05', '90-days', referenceDate)).toBe(true); // 10 days
        expect(matchesWarrantyFilter('2026-12-05', '90-days', referenceDate)).toBe(true); // 40 days
        expect(matchesWarrantyFilter('2027-01-14', '90-days', referenceDate)).toBe(true); // 80 days
        expect(matchesWarrantyFilter('2027-01-24', '90-days', referenceDate)).toBe(true); // 90 days
        expect(matchesWarrantyFilter('2027-01-25', '90-days', referenceDate)).toBe(false); // 91 days
        expect(matchesWarrantyFilter('2026-10-25', '90-days', referenceDate)).toBe(false); // yesterday
        expect(matchesWarrantyFilter(undefined, '90-days', referenceDate)).toBe(false);
      });

      it('should match expired filter only for past dates and exclude upcoming or missing dates', () => {
        expect(matchesWarrantyFilter('2026-10-25', 'expired', referenceDate)).toBe(true); // yesterday (-1 day)
        expect(matchesWarrantyFilter('2026-10-16', 'expired', referenceDate)).toBe(true); // 10 days ago
        expect(matchesWarrantyFilter('2025-01-01', 'expired', referenceDate)).toBe(true); // past
        expect(matchesWarrantyFilter('2026-10-26', 'expired', referenceDate)).toBe(false); // today (0 days)
        expect(matchesWarrantyFilter('2026-10-27', 'expired', referenceDate)).toBe(false); // tomorrow
        expect(matchesWarrantyFilter('2026-11-05', 'expired', referenceDate)).toBe(false); // 10 days upcoming
        expect(matchesWarrantyFilter(null, 'expired', referenceDate)).toBe(false);
        expect(matchesWarrantyFilter('', 'expired', referenceDate)).toBe(false);
        expect(matchesWarrantyFilter('invalid', 'expired', referenceDate)).toBe(false);
      });
    });

    describe('getWarrantyDurationLabel', () => {
      it('should calculate 1, 3, and 5 year warranty durations', () => {
        expect(getWarrantyDurationLabel('2023-01-15', '2026-01-15')).toBe('3 Years');
        expect(getWarrantyDurationLabel('2024-05-10', '2025-05-10')).toBe('1 Year');
        expect(getWarrantyDurationLabel('2020-01-01', '2025-01-01')).toBe('5 Years');
      });

      it('should calculate months for warranties under 1 year', () => {
        expect(getWarrantyDurationLabel('2024-01-01', '2024-07-01')).toBe('6 Months');
        expect(getWarrantyDurationLabel('2024-01-01', '2024-02-01')).toBe('1 Month');
      });

      it('should return null for missing, invalid, or backwards dates', () => {
        expect(getWarrantyDurationLabel(undefined, '2026-01-15')).toBeNull();
        expect(getWarrantyDurationLabel('2023-01-15', null)).toBeNull();
        expect(getWarrantyDurationLabel('', '')).toBeNull();
        expect(getWarrantyDurationLabel('invalid', '2026-01-15')).toBeNull();
        expect(getWarrantyDurationLabel('2026-01-15', '2023-01-15')).toBeNull(); // Expiry before purchase
      });
    });

    describe('getWarrantyRemainingLabel', () => {
      const refDate = new Date('2026-10-26T12:00:00Z');

      it('should label expired warranties accurately', () => {
        expect(getWarrantyRemainingLabel('2026-10-25', refDate)).toBe('Expired yesterday');
        expect(getWarrantyRemainingLabel('2026-10-16', refDate)).toBe('Expired 10d ago');
        expect(getWarrantyRemainingLabel('2025-10-26', refDate)).toBe('Expired 1y ago');
      });

      it('should label upcoming and active warranties accurately', () => {
        expect(getWarrantyRemainingLabel('2026-10-26', refDate)).toBe('Expires today');
        expect(getWarrantyRemainingLabel('2026-10-27', refDate)).toBe('Expires tomorrow');
        expect(getWarrantyRemainingLabel('2026-11-05', refDate)).toBe('10 days left');
        expect(getWarrantyRemainingLabel('2027-04-26', refDate)).toBe('6 months left');
      });

      it('should return null for invalid or missing dates', () => {
        expect(getWarrantyRemainingLabel(undefined, refDate)).toBeNull();
        expect(getWarrantyRemainingLabel('', refDate)).toBeNull();
        expect(getWarrantyRemainingLabel('invalid', refDate)).toBeNull();
      });
    });

    describe('calculateDefaultWarrantyDate', () => {
      it('should calculate +3 years by default from ISO purchase date string', () => {
        expect(calculateDefaultWarrantyDate('2024-05-10')).toBe('2027-05-10');
        expect(calculateDefaultWarrantyDate('2023-01-01')).toBe('2026-01-01');
      });

      it('should support custom years duration', () => {
        expect(calculateDefaultWarrantyDate('2024-05-10', 1)).toBe('2025-05-10');
        expect(calculateDefaultWarrantyDate('2024-05-10', 5)).toBe('2029-05-10');
      });

      it('should handle leap year correctly', () => {
        // 2024 is a leap year; 2027 is not
        expect(calculateDefaultWarrantyDate('2024-02-29', 3)).toBe('2027-02-28');
      });

      it('should return empty string for null, undefined, empty, or invalid dates', () => {
        expect(calculateDefaultWarrantyDate(null)).toBe('');
        expect(calculateDefaultWarrantyDate(undefined)).toBe('');
        expect(calculateDefaultWarrantyDate('')).toBe('');
        expect(calculateDefaultWarrantyDate('invalid-date')).toBe('');
      });
    });
  });
});
