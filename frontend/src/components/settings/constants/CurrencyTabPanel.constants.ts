/**
 * @description: Constants, supported currency options, and configuration values for CurrencyTabPanel component
 */
import type { CurrencyOptionItem } from '@/types/settings';

export const CURRENCY_OPTIONS: readonly CurrencyOptionItem[] = [
  {
    code: 'USD',
    symbol: '$',
    labelKey: 'organization.currencyUsd',
    defaultLabel: 'USD ($) - US Dollar',
  },
  {
    code: 'INR',
    symbol: '₹',
    labelKey: 'organization.currencyInr',
    defaultLabel: 'INR (₹) - Indian Rupee',
  },
  {
    code: 'EUR',
    symbol: '€',
    labelKey: 'organization.currencyEur',
    defaultLabel: 'EUR (€) - Euro',
  },
  {
    code: 'GBP',
    symbol: '£',
    labelKey: 'organization.currencyGbp',
    defaultLabel: 'GBP (£) - British Pound',
  },
] as const;

export const CURRENCY_TAB_PANEL_CONSTANTS = {
  PANEL_ID: 'panel-currency',
  TAB_ID: 'tab-currency',
  TEST_ID: 'currency-settings-section',
  I18N_NAMESPACE: 'setting',
  I18N: {
    TITLE: 'currency.title',
    DESCRIPTION: 'currency.description',
    CHANGED_TOAST: 'currency.changedToast',
    EDIT: 'common.edit',
    SAVE: 'common.save',
    CANCEL: 'common.cancel',
  },
  DEFAULTS: {
    TITLE: 'Currency Preference',
    DESCRIPTION:
      'Select your preferred display currency. All asset costs, valuations, and reports update immediately.',
    CHANGED_TOAST: 'Currency updated successfully',
    EDIT: 'Edit',
    SAVE: 'Save Changes',
    CANCEL: 'Cancel',
  },
  CALLOUT: {
    TITLE: 'Source Currency & Dynamic Valuation',
    DESCRIPTION:
      'All asset purchase costs are safely preserved in base USD. When you select another currency, monetary values across tables, KPI cards, charts, and exports are accurately converted in real time using official rates without modifying underlying records.',
  },
  KEYBOARD_KEYS: {
    ARROW_RIGHT: 'ArrowRight',
    ARROW_DOWN: 'ArrowDown',
    ARROW_LEFT: 'ArrowLeft',
    ARROW_UP: 'ArrowUp',
  },
  TEST_IDS: {
    OPTION_PREFIX: 'currency-option-',
    OPTION: (code: string): string => `currency-option-${code}`,
    EDIT_BUTTON: 'currency-edit-button',
    SAVE_BUTTON: 'currency-save-button',
    CANCEL_BUTTON: 'currency-cancel-button',
  },
} as const;
