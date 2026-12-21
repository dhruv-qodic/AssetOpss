/**
 * @description: Constants, namespaces, translation keys, and default configurations for ConfirmDialog component
 */

export const CONFIRM_DIALOG_I18N_NAMESPACES = {
  SETTING: 'setting',
} as const;

export const CONFIRM_DIALOG_TRANSLATION_KEYS = {
  CANCEL: 'common.cancel',
  CONFIRM: 'common.confirm',
} as const;

export const CONFIRM_DIALOG_VARIANTS = {
  DESTRUCTIVE: 'destructive',
  PRIMARY: 'primary',
} as const;

export const CONFIRM_DIALOG_DEFAULTS = {
  CANCEL_LABEL: 'Cancel',
  CONFIRM_LABEL: 'Confirm',
  CONFIRM_VARIANT: 'destructive' as const,
  IS_CONFIRMING: false,
  ICON_BG: 'bg-rose-50 dark:bg-rose-950/40',
  ICON_COLOR: 'text-rose-600',
} as const;
