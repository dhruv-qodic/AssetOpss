/**
 * @description: Constants, configuration values, and text strings for SecurityTabPanel component
 */
export const SECURITY_TAB_PANEL_CONSTANTS = {
  PANEL_ID: 'panel-security',
  TAB_ID: 'tab-security',
  MS_PER_MINUTE: 60 * 1000,
  I18N_NAMESPACE: 'setting',
  I18N: {
    TITLE: 'security.title',
    DESCRIPTION: 'security.description',
    SIMULATE_BUTTON: 'security.simulateButton',
    SIMULATE_TITLE: 'security.simulateTitle',
    PRESETS_TITLE: 'security.presetsTitle',
    ACTIVE_LABEL: 'security.activeLabel',
    CUSTOM_TITLE: 'security.customTitle',
    CUSTOM_DESCRIPTION: 'security.customDescription',
    CUSTOM_PLACEHOLDER: 'security.customPlaceholder',
    APPLY_BUTTON: 'security.applyButton',
    ERROR_INVALID_RANGE: 'security.errorInvalidRange',
    EDITING_HINT: 'security.editingHint',
    READ_ONLY_HINT: 'security.readOnlyHint',
    TIMEOUT_UPDATED_TOAST: 'security.timeoutUpdatedToast',
    EXPIRED_INACTIVITY: 'security.expiredInactivity',
    EDIT: 'common.edit',
    SAVE: 'common.save',
    CANCEL: 'common.cancel',
  },
  DEFAULTS: {
    EDIT: 'Edit',
    SAVE: 'Save Changes',
    CANCEL: 'Cancel',
    EDITING_HINT: 'Choose a preset or custom duration, then save changes.',
    READ_ONLY_HINT: 'Click <strong>Edit</strong> above to modify session inactivity timeout.',
  },
  TEST_IDS: {
    SECTION: 'security-settings-section',
    TIME_REMAINING: 'session-time-remaining',
    BTN_TEST_TIMEOUT: 'btn-test-session-timeout',
    OPTION_PREFIX: 'session-timeout-option-',
    OPTION: (minutes: number): string => `session-timeout-option-${minutes}`,
    INPUT_CUSTOM: 'input-custom-session-timeout',
    BTN_APPLY_CUSTOM: 'btn-apply-custom-timeout',
    EDIT_BUTTON: 'security-edit-button',
    SAVE_BUTTON: 'security-save-button',
    CANCEL_BUTTON: 'security-cancel-button',
  },
  HEADER: {
    TITLE: 'Session & Security Settings',
    DESCRIPTION:
      'Configure client-side automatic session timeout to automatically log out inactive users and safeguard corporate asset records.',
  },
  ACTIVE_SESSION: {
    TITLE: 'Current Active Session',
    BADGE: 'Active',
    SIGNED_IN_PREFIX: 'Signed in as',
    TIME_REMAINING_LABEL: 'Time Remaining',
    SIMULATE_BUTTON: 'Simulate Expiration',
    SIMULATE_TITLE: 'Test immediate session expiration',
  },
  PRESETS: {
    TITLE: 'Inactivity Timeout Duration',
    DESCRIPTION:
      'Select how long a user can remain inactive before their session expires and they are redirected to login.',
  },
  CUSTOM_TIMEOUT: {
    TITLE: 'Custom Timeout Duration',
    DESCRIPTION: 'Specify a custom period between 1 and 120 minutes.',
    MIN_MINUTES: 1,
    MAX_MINUTES: 120,
    PLACEHOLDER: 'Minutes (1 - 120)',
    APPLY_BUTTON: 'Apply',
    ERROR_INVALID_RANGE: 'Please enter a duration between 1 and 120 minutes.',
    ACTIVE_LABEL: (minutes: number): string => `Active: ${minutes} min`,
  },
  HIGHLIGHTS: {
    TITLE: 'Multi-Tab Activity Synchronization',
    DESCRIPTION:
      'Inactivity resets seamlessly across all open browser windows as you interact with the app.',
    BADGE: 'Client-Side Enforced',
  },
} as const;
