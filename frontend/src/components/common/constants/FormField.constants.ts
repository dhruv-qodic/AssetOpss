/**
 * @description: Configuration, default values, and styling constants for FormField components
 */

export const FORM_FIELD_CONSTANTS = {
  DEFAULT_INPUT_TYPE: 'text',
  DEFAULT_TEXTAREA_ROWS: 3,
  REQUIRED_ASTERISK: '*',
} as const;

export const FORM_FIELD_STYLES = {
  LABEL_CONTAINER:
    'text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5',
  HELPER_TEXT: 'text-[11px] text-slate-400 dark:text-slate-500 leading-tight',
  ERROR_BORDER:
    'border-red-400 focus-visible:ring-red-400/20 focus-visible:border-red-500 aria-invalid:border-red-400',
  DEFAULT_INPUT: 'h-9 text-xs sm:text-sm rounded-md transition-colors',
  DEFAULT_TEXTAREA:
    'w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors',
} as const;
