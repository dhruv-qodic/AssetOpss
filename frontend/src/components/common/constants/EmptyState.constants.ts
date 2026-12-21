/**
 * @description: Translation keys, default labels, and styling for EmptyState component
 */

export const EMPTY_STATE_CONSTANTS = {
  TRANSLATION_KEYS: {
    NAMESPACE: 'setting',
    NO_DATA: 'common.noData',
  },
  DEFAULT_LABELS: {
    NO_DATA: 'No data available',
  },
  STYLES: {
    CONTAINER:
      'flex flex-col items-center justify-center text-center p-8 sm:p-12 animate-in fade-in duration-200',
    ICON_CONTAINER:
      'flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-3 border border-primary/20 shadow-2xs',
    TITLE: 'text-base font-semibold text-slate-900 dark:text-slate-100 tracking-tight',
    DESCRIPTION: 'text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1 leading-relaxed',
  },
} as const;
