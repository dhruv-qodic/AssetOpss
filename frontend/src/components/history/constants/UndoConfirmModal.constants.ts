/**
 * @description: Constants, configuration values, styles, and text strings for UndoConfirmModal component
 */
export const UNDO_CONFIRM_MODAL_CONSTANTS = {
  TITLE: 'Undo History Action',
  DESCRIPTION: 'Are you sure you want to revert the following action?',
  WARNING_TEXT:
    'Reverting this action will return the application data to its previous state. You can subsequently Redo this action if needed.',
  CANCEL_BUTTON: 'Cancel',
  CONFIRM_BUTTON: 'Confirm Undo',
  BY_PREFIX: 'By ',
  ENTITY_TYPE_ASSET: 'Asset',
  TEST_IDS: {
    MODAL: 'undo-confirm-modal',
    CANCEL: 'undo-confirm-cancel',
    SUBMIT: 'undo-confirm-submit',
  },
  STYLES: {
    ICON_BG: 'bg-blue-50 dark:bg-blue-950/40',
    ICON_COLOR: 'text-primary',
    TOP_STRIP_COLOR: 'bg-primary',
    CONFIRM_VARIANT: 'primary' as const,
  },
  I18N_KEYS: {
    NAMESPACE: 'history',
    TITLE: 'undoModal.title',
    SUBTITLE: 'undoModal.subtitle',
    WARNING: 'undoModal.warning',
    CANCEL_BUTTON: 'undoModal.cancelButton',
    CONFIRM_BUTTON: 'undoModal.confirmButton',
    BY_PREFIX: 'undoModal.byPrefix',
  },
} as const;
