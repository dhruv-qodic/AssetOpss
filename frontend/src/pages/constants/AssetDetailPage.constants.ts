import type { AssignedEmployee } from '@/types/asset';

/**
 * @description: Constants, configuration values, and text strings for AssetDetailPage page
 */
export const ASSET_DETAIL_PAGE_CONSTANTS = {
  OPTIMISTIC_ACTIONS: {
    DEALLOCATE: 'deallocate',
    ALLOCATE: 'allocate',
  },
  PERMISSIONS: {
    ALLOCATE_ASSET: 'ALLOCATE_ASSET',
  },
  SESSION_ACTIONS: {
    DEALLOCATE_ASSET: 'deallocate_asset',
    OPEN_ALLOCATE_MODAL: 'open_allocate_modal',
  },
  STATUSES: {
    AVAILABLE: 'Available',
    ALLOCATED: 'Allocated',
    MAINTENANCE: 'Maintenance',
    RETIRED: 'Retired',
    LOST: 'Lost',
  },
  TAB_KEYS: {
    DETAILS: 'details',
    HISTORY: 'history',
  },
  QUERY_PARAMS: {
    SCAN: 'scan',
  },
  TRANSLATION_KEYS: {
    ASSET: 'asset',
    BREADCRUMB_TITLE: 'title',
    DETAILS_TITLE: 'detailsPage.title',
    DETAILS_SUBTITLE: 'detailsPage.subtitle',
    QR_CODE_BUTTON: 'detailsPage.qrCodeButton',
    EDIT_ASSET_BUTTON: 'detailsPage.editAssetButton',
    ADDED_PREFIX: 'detailsPage.metadata.addedPrefix',
    METADATA_ASSET_ID: 'detailsPage.metadata.assetId',
    METADATA_SERIAL_NUMBER: 'detailsPage.metadata.serialNumber',
    METADATA_LOCATION: 'detailsPage.metadata.location',
    METADATA_PURCHASE_DATE: 'detailsPage.metadata.purchaseDate',
    METADATA_PURCHASE_COST: 'detailsPage.metadata.purchaseCost',
    METADATA_NOT_AVAILABLE: 'detailsPage.metadata.notAvailable',
    METADATA_WARRANTY: 'detailsPage.metadata.warranty',
    METADATA_DEFAULT_WARRANTY: 'detailsPage.metadata.defaultWarranty',
    TABS_DETAILS: 'detailsPage.tabs.details',
    TABS_HISTORY: 'detailsPage.tabs.history',
    CURRENT_ALLOCATION_TITLE: 'detailsPage.currentAllocation.title',
    CURRENT_ALLOCATION_ALLOCATED_ON_PREFIX: 'detailsPage.currentAllocation.allocatedOnPrefix',
    CURRENT_ALLOCATION_UNALLOCATED_DESC: 'detailsPage.currentAllocation.unallocatedDesc',
    SPECIFICATIONS_TITLE: 'detailsPage.specifications.title',
    SPECIFICATIONS_EDIT_SPECS_BUTTON: 'detailsPage.specifications.editSpecsButton',
    SPECIFICATIONS_CATEGORY: 'detailsPage.specifications.category',
    SPECIFICATIONS_LOCATION: 'detailsPage.specifications.location',
    SPECIFICATIONS_NOTES_TITLE: 'detailsPage.specifications.notesTitle',
    HISTORY_TITLE: 'detailsPage.historySection.title',
    HISTORY_SUBTITLE: 'detailsPage.historySection.subtitle',
    HISTORY_TOTAL_EVENTS: 'detailsPage.historySection.totalEvents',
    HISTORY_LOGGED_BY_PREFIX: 'detailsPage.historySection.loggedByPrefix',
    HISTORY_EMPTY_TITLE: 'detailsPage.historySection.emptyTitle',
    HISTORY_EMPTY_DESC: 'detailsPage.historySection.emptyDesc',
    TOAST_CHECKED_IN: 'toasts.checkedIn',
    CATEGORY_PREFIX: 'categories.',
    LOCATION_PREFIX: 'locations.',
  },
  LOADING: {
    TITLE: 'Loading Asset Details...',
    DESCRIPTION: 'Fetching the latest asset profile and history.',
  },
  NOT_FOUND: {
    TITLE: 'Asset Not Found',
    DESCRIPTION: (assetId: string) =>
      `We couldn't locate an asset with identifier "${assetId}". It may have been retired or removed.`,
    ACTION_LABEL: 'Back to Assets List',
    ASSETS_PATH: '/assets',
  },
  TOAST: {
    CHECK_IN_SUCCESS: (name: string) => `${name} has been returned to inventory`,
    DEALLOCATE_SUCCESS: (name: string) => `${name} has been returned to inventory`,
    DEALLOCATE_ERROR: 'Failed to deallocate asset',
  },
  OPERATIONAL: {
    CHECK_IN: 'Return Asset',
    CHECK_OUT: 'Allocate Asset',
    RETURN_ASSET: 'Return Asset',
    ALLOCATE_ASSET: 'Allocate Asset',
    CHECK_IN_ARIA: 'Return asset / Deallocate to inventory',
    CHECK_OUT_ARIA: 'Allocate asset to employee',
    NOT_AVAILABLE_TO_MOVE: (status: string) =>
      `This asset is currently ${status === 'Maintenance' ? 'in Maintenance' : status} and is not available to move.`,
    SCAN_BANNER_TITLE: (name: string, id: string) => `QR Code Scanned: ${name} (${id})`,
    SCAN_BANNER_ALLOCATED: (assignedTo: string) =>
      `You scanned this asset. It is currently allocated to ${assignedTo}. Return it to restore it to available inventory.`,
    SCAN_BANNER_AVAILABLE:
      'You scanned this asset. It is currently available in stock. Allocate it to assign it to an employee.',
    SCAN_BANNER_UNAVAILABLE: (status: string) =>
      `You scanned this asset. This asset is currently ${status === 'Maintenance' ? 'in Maintenance' : status} and is not available to move.`,
  },
  BREADCRUMB: {
    ASSETS: 'Assets',
    SEPARATOR: '/',
  },
  HEADER: {
    TITLE: 'Asset Details',
    SUBTITLE: (name: string, assetId: string) =>
      `Detailed hardware specifications, current allocation, and historical activity for ${name} (${assetId}).`,
    QR_CODE_BUTTON: 'QR Code',
    EDIT_ASSET_BUTTON: 'Edit Asset',
  },
  METADATA: {
    ADDED_PREFIX: 'Added ',
    ASSET_ID: 'Asset ID',
    SERIAL_NUMBER: 'Serial Number',
    LOCATION: 'Location',
    PURCHASE_DATE: 'Purchase Date',
    PURCHASE_COST: 'Purchase Cost',
    WARRANTY: 'Warranty',
    DEFAULT_WARRANTY: 'Valid (3 Years)',
    NOT_AVAILABLE: 'N/A',
  },
  TABS: {
    DETAILS: 'Details',
    HISTORY: 'Allocation History',
  },
  CURRENT_ALLOCATION: {
    TITLE: 'Current Allocation',
    DEALLOCATE_BUTTON: 'Deallocate',
    ALLOCATE_BUTTON: 'Allocate Asset',
    DEFAULT_DEPARTMENT: 'IT Department',
    DEFAULT_EMAIL: 'employee@assetops.com',
    ALLOCATED_ON_PREFIX: 'Allocated on ',
    UNALLOCATED_DESCRIPTION:
      'This asset is currently in inventory and not allocated to any team member.',
  },
  SPECIFICATIONS: {
    TITLE: 'Asset Specifications',
    EDIT_SPECS_BUTTON: 'Edit Specs',
    CATEGORY: 'Category',
    LOCATION: 'Location',
    NOTES_TITLE: 'Notes & Remarks:',
  },
  HISTORY_SECTION: {
    TITLE: 'Complete Allocation & Deallocation History',
    SUBTITLE: (name: string, assetId: string) =>
      `Full chronological lifecycle of assignments and returns for ${name} (${assetId})`,
    TOTAL_EVENTS: 'Total Events:',
    EMPTY_TITLE: 'No allocation or deallocation history recorded yet.',
    EMPTY_DESCRIPTION:
      'Future assignment events will automatically appear in this chronological audit log.',
    LOGGED_BY_PREFIX: 'Logged by ',
    ACTION_ALLOCATED: 'Allocated',
  },
} as const;

export type DetailTab =
  (typeof ASSET_DETAIL_PAGE_CONSTANTS.TAB_KEYS)[keyof typeof ASSET_DETAIL_PAGE_CONSTANTS.TAB_KEYS];

export type OptimisticDetailAction =
  | { type: typeof ASSET_DETAIL_PAGE_CONSTANTS.OPTIMISTIC_ACTIONS.DEALLOCATE }
  | {
      type: typeof ASSET_DETAIL_PAGE_CONSTANTS.OPTIMISTIC_ACTIONS.ALLOCATE;
      employee: AssignedEmployee;
    };
