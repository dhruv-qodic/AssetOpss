import { EMPLOYEE_ASSET_CATEGORIES, EMPLOYEE_WORKFLOW_MODES } from './employee.constants';

export const EMPLOYEE_QUICK_ACTIONS_CONSTANTS = {
  TITLE: 'Quick Actions',
  SUBTITLE: 'Self-service IT actions',
  WORKFLOW_MODES: EMPLOYEE_WORKFLOW_MODES,
  CATEGORIES: EMPLOYEE_ASSET_CATEGORIES,
  ACTIONS: {
    REQUEST_NEW_ASSET: {
      TITLE: 'Request New Asset',
      DESCRIPTION: 'Submit a requisition for hardware, laptops, or workstation peripherals',
    },
    REPORT_ISSUE: {
      TITLE: 'Report an Issue',
      DESCRIPTION: 'Report hardware damage, software defects, or schedule maintenance',
    },
    RETURN_ASSET: {
      TITLE: 'Return Asset',
      DESCRIPTION: 'View your assigned equipment and initiate an equipment return',
    },
  },
  RETURN_MODAL: {
    TITLE: 'Return Assigned Asset',
    DESCRIPTION: 'Select one of your assigned devices below to initiate an equipment return.',
    EMPTY_TITLE: 'No equipment currently assigned',
    EMPTY_DESCRIPTION:
      'You do not have any company hardware in your custody to return at this time.',
    CLOSE_BUTTON: 'Close',
    CANCEL_BUTTON: 'Cancel',
    INITIATE_BUTTON: 'Initiate Return',
    DEFAULT_MODEL: 'Standard Configuration',
  },
} as const;
