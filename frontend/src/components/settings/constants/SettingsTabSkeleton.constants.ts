/**
 * @description: Layout and styling constants for SettingsTabSkeleton loader component
 */
export const SETTINGS_TAB_SKELETON_CONSTANTS = {
  GRID_ITEMS_COUNT: 3,
  CLASSES: {
    CONTAINER:
      'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-xs space-y-6 max-w-4xl animate-pulse',
    HEADER_WRAPPER: 'flex items-start gap-3.5 pb-4 border-b border-slate-100 dark:border-slate-800',
    HEADER_ICON: 'size-10 rounded-xl bg-slate-200 dark:bg-slate-800 shrink-0',
    HEADER_TITLE: 'h-5 w-44 rounded-md bg-slate-200 dark:bg-slate-800',
    HEADER_DESCRIPTION: 'h-3.5 w-72 rounded-md bg-slate-100 dark:bg-slate-800/60',
    GRID_WRAPPER: 'grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2',
    GRID_ITEM:
      'h-28 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-800',
    FOOTER:
      'h-16 rounded-xl bg-slate-100/60 dark:bg-slate-800/30 border border-slate-200/50 dark:border-slate-800',
  },
} as const;
