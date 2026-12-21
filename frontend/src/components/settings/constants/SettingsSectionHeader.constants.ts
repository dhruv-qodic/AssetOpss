/**
 * @description: Styling constants and layout class names for SettingsSectionHeader component
 */
export const SETTINGS_SECTION_HEADER_CONSTANTS = {
  CLASSES: {
    CONTAINER:
      'flex items-start justify-between gap-3.5 pb-4 border-b border-slate-100 dark:border-slate-800',
    LEFT_WRAPPER: 'flex items-start gap-3.5',
    ICON_CONTAINER: 'p-2.5 rounded-xl bg-primary/10 text-primary shrink-0',
    ICON: 'size-5',
    TITLE: 'text-base sm:text-lg font-bold text-slate-900 dark:text-white',
    DESCRIPTION: 'text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5',
    BADGE_CONTAINER: 'shrink-0',
  },
} as const;
