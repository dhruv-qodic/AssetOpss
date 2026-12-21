/**
 * @description: Constants, configuration values, and text strings for ActiveAllocationsHeader component
 */

/**
 * Header title, subtitle, and button text labels
 */
export const ACTIVE_ALLOCATIONS_HEADER_TEXT = {
  TITLE: 'Active Allocations',
  SUBTITLE: 'View, track, and manage all currently active hardware allocations across employees',
  BUTTON_NEW_ALLOCATION: 'New Allocation',
} as const;

/**
 * Required permissions for allocation actions
 */
export const ACTIVE_ALLOCATIONS_HEADER_PERMISSIONS = {
  ALLOCATE_ASSET: 'ALLOCATE_ASSET',
} as const;
