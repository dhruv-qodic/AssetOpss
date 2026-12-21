/**
 * @description: Constants, configuration values, and text strings for AllocationSummaryCard component
 */

/**
 * Text labels and legend captions for allocation summary donut chart
 */
export const ALLOCATION_SUMMARY_CARD_TEXT = {
  TITLE: 'Allocation Summary',
  DEFAULT_TOTAL: '1,248',
  TOTAL_ASSETS_LABEL: 'Total Assets',
  ALLOCATED_LABEL: 'Allocated',
  AVAILABLE_LABEL: 'Available',
  MAINTENANCE_LABEL: 'Maintenance',
} as const;

/**
 * Configuration parameters, segment colors, and default percentages for donut chart
 */
export const ALLOCATION_SUMMARY_CARD_CONFIG = {
  SEGMENT_COLORS: {
    ALLOCATED: '#2563EB',
    AVAILABLE: '#38BDF8',
    MAINTENANCE: '#F97316',
  },
  DEFAULT_PERCENTAGES: {
    ALLOCATED: 68,
    AVAILABLE: 24,
    MAINTENANCE: 8,
  },
  STATUS: {
    ALLOCATED: 'Allocated',
    AVAILABLE: 'Available',
  },
  SEGMENT_IDS: {
    ALLOCATED: 'allocated',
    AVAILABLE: 'available',
    MAINTENANCE: 'maintenance',
  },
} as const;
