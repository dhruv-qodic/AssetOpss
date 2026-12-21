/**
 * @description: Constants, configuration values, and text strings for DateFormatTabPanel component
 */
export const DATE_FORMAT_TAB_PANEL_CONSTANTS = {
  PANEL_ID: 'panel-dateFormat',
  TAB_ID: 'tab-dateFormat',
  TEST_ID: 'date-format-settings-section',
  DELIMITER: '-',
  I18N_NAMESPACE: 'setting',
  I18N: {
    TITLE: 'dateFormat.title',
    DESCRIPTION: 'dateFormat.description',
    CHANGED_TOAST: 'dateFormat.changedToast',
    PREVIEW_TITLE: 'dateFormat.previewTitle',
    PREVIEW_DESC: 'dateFormat.previewDesc',
    ACTIVE_FORMAT: 'dateFormat.activeFormat',
    EDIT: 'common.edit',
    SAVE: 'common.save',
    CANCEL: 'common.cancel',
  },
  DEFAULTS: {
    TITLE: 'Date Format Preference',
    DESCRIPTION:
      'Select your preferred date format. All dates across tables, details, allocations, and reports update immediately.',
    CHANGED_TOAST: 'Date format updated successfully',
    PREVIEW_TITLE: 'Live Format Preview',
    PREVIEW_DESC:
      'Here is how dates currently look across the system with your selected preference:',
    ACTIVE_FORMAT: 'Active',
    EDIT: 'Edit',
    SAVE: 'Save Changes',
    CANCEL: 'Cancel',
  },
  CALLOUT: {
    TITLE: 'Application-Wide Synchronization',
    DESCRIPTION:
      'All asset purchase dates, allocation timelines, warranty expirations, audit timestamps, and export reports adapt immediately to your preferred date format across every screen.',
  },
  KEYBOARD_KEYS: {
    ARROW_RIGHT: 'ArrowRight',
    ARROW_DOWN: 'ArrowDown',
    ARROW_LEFT: 'ArrowLeft',
    ARROW_UP: 'ArrowUp',
  },
  TEST_IDS: {
    LIVE_PREVIEW: 'date-format-live-preview',
    OPTION_PREFIX: 'date-format-option-',
    OPTION: (key: string): string => `date-format-option-${key}`,
    EDIT_BUTTON: 'date-format-edit-button',
    SAVE_BUTTON: 'date-format-save-button',
    CANCEL_BUTTON: 'date-format-cancel-button',
  },
} as const;
