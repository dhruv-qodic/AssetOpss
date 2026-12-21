/**
 * @description: Constants and labels for WarrantySummaryCards component
 */

/**
 * Titles for warranty summary cards
 */
export const WARRANTY_SUMMARY_TITLES = {
  ENDING_SOON: 'Warranty Ending Soon',
  EXPIRED: 'Warranty Expired',
} as const;

/**
 * Labels and subtitles for warranty metrics
 */
export const WARRANTY_SUMMARY_LABELS = {
  ENDING_SOON_SUBTITLE: 'Within next 30 days',
  EXPIRED_SUBTITLE: 'Warranty date has passed',
  VIEW_ASSETS_PREFIX: 'View',
  VIEW_ASSETS_SUFFIX: 'assets',
} as const;

/**
 * Filter keys for warranty expiration intervals
 */
export const WARRANTY_SUMMARY_FILTERS = {
  DAYS_30: '30-days',
  EXPIRED: 'expired',
} as const;
