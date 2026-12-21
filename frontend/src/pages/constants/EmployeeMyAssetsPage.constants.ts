export const EMPLOYEE_MY_ASSETS_CATEGORIES = [
  'All',
  'Laptop',
  'Monitor',
  'Mobile',
  'Desktop',
  'Accessories',
] as const;

export const EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS = {
  CATEGORIES: EMPLOYEE_MY_ASSETS_CATEGORIES,
  DEFAULT_CATEGORY: 'All',
  HEADER: {
    TITLE: 'My Assigned Equipment',
    SUBTITLE:
      'Manage hardware in your custody, view technical specifications, and track warranties',
    BUTTON: 'Request Equipment',
  },
  STAT_CARDS: {
    TOTAL_DEVICES: {
      TITLE: 'Total Assigned Devices',
      BADGE_ACTIVE: 'Active Fleet',
      BADGE_USAGE: (inUse: number, unused: number): string => `${inUse} In Use • ${unused} Unused`,
      DESCRIPTION: 'Total hardware units currently checked out',
    },
    LAPTOPS: {
      TITLE: 'Laptops & Workstations',
      BADGE: 'Primary',
      DESCRIPTION: 'Computing machines for daily workflow',
    },
    PERIPHERALS: {
      TITLE: 'Peripherals & Displays',
      BADGE: 'Accessories',
      DESCRIPTION: 'External monitors, docking stations, and gear',
    },
    COVERAGE: {
      TITLE: 'Hardware Coverage',
      VALUE: '100%',
      BADGE: 'Protected',
      DESCRIPTION: 'Active manufacturer warranty on file',
    },
  },
  TOOLBAR: {
    SEARCH_PLACEHOLDER: 'Search by device name, model, serial #, or tag...',
    GRID_VIEW_ARIA: 'Grid View',
    TABLE_VIEW_ARIA: 'Table View',
  },
  EMPTY_STATE: {
    TITLE: 'No matching equipment found',
    DESCRIPTION_FILTERED: 'Try adjusting your search terms or clearing active filters.',
    DESCRIPTION_EMPTY: 'You do not have any company hardware assigned to your account.',
    RESET_BUTTON: 'Reset Filters',
    REQUEST_BUTTON: 'Request Hardware',
  },
} as const;
