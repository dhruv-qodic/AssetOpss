/**
 * @description: Constants, language options, and configuration values for LanguageTabPanel component
 */
import type { LanguageOption } from '@/types/settings';

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'en', labelKey: 'language.english', defaultLabel: 'English' },
  { code: 'gu', labelKey: 'language.gujarati', defaultLabel: 'ગુજરાતી (Gujarati)' },
  { code: 'hi', labelKey: 'language.hindi', defaultLabel: 'हिन्दी (Hindi)' },
] as const;

export const LANGUAGE_TAB_PANEL_CONSTANTS = {
  PANEL_ID: 'panel-language',
  TAB_ID: 'tab-language',
  TEST_ID: 'language-settings-section',
  I18N_NAMESPACE: 'setting',
  I18N: {
    TITLE: 'language.title',
    DESCRIPTION: 'language.description',
    CHANGED_TOAST: 'language.changedToast',
    ACTIVE_LANGUAGE: 'language.activeLanguage',
    EDIT: 'common.edit',
    SAVE: 'common.save',
    CANCEL: 'common.cancel',
  },
  DEFAULTS: {
    ACTIVE_LANGUAGE: 'Active Language',
    EDIT: 'Edit',
    SAVE: 'Save Changes',
    CANCEL: 'Cancel',
  },
  KEYBOARD_KEYS: {
    ARROW_RIGHT: 'ArrowRight',
    ARROW_DOWN: 'ArrowDown',
    ARROW_LEFT: 'ArrowLeft',
    ARROW_UP: 'ArrowUp',
  },
  TEST_IDS: {
    OPTION_PREFIX: 'language-option-',
    OPTION: (code: string): string => `language-option-${code}`,
    EDIT_BUTTON: 'language-edit-button',
    SAVE_BUTTON: 'language-save-button',
    CANCEL_BUTTON: 'language-cancel-button',
  },
} as const;
