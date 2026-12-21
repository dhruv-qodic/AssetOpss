/**
 * @description: Centralized theme styling, sizing, and configuration constants for RequestLifecycleIndicators component
 */
export const REQUEST_LIFECYCLE_INDICATORS_CONSTANTS = {
  DEFAULTS: {
    SIZE: 'md' as const,
    VARIANT: 'stepper' as const,
    SHOW_LABELS: true,
  },

  STAGE_KEYS: {
    REQUEST: 'request',
    REVIEW: 'review',
    ACTION: 'action',
    RESOLVE: 'resolve',
    REVIEWED: 'reviewed',
    ACTION_TAKEN: 'actionTaken',
  },

  LABELS: {
    REQUEST: 'Request',
    REVIEW: 'Review',
    ACTION: 'Action',
    RESOLVE: 'Resolve',
    REVIEWED: 'Reviewed',
    ACTION_TAKEN: 'Action Taken',
    RESOLVED: 'Resolved',
    REJECTED: 'Request Rejected',
    PENDING: 'Pending',
    INITIAL: 'Initial',
    COMPLETE: 'complete',
    PENDING_IT_REVIEW: 'Pending IT Review',
    ACTION_PENDING: 'Action Pending',
    RESOLUTION_PENDING: 'Resolution Pending',
  },

  TOOLTIP_TEMPLATES: {
    SUBMITTED_ON: (date: string) => `Submitted on ${date}`,
    REVIEWED_ON: (date: string) => `Reviewed on ${date}`,
    REVIEWED_BY: (date: string, by: string) => `Reviewed on ${date} by ${by}`,
    ACTION_TAKEN_ON: (date: string) => `Action taken on ${date}`,
    ACTION_TAKEN_BY: (date: string, by: string) => `Action taken on ${date} by ${by}`,
    RESOLVED_ON: (date: string) => `Resolved on ${date}`,
    RESOLVED_BY: (date: string, by: string) => `Resolved on ${date} by ${by}`,
    BADGE_TOOLTIP_DONE: (label: string, date: string) => `${label} on ${date}`,
    BADGE_TOOLTIP_DONE_BY: (label: string, date: string, by: string) =>
      `${label} on ${date} by ${by}`,
    BADGE_TOOLTIP_PENDING: (label: string, pendingLabel: string) => `${label} (${pendingLabel})`,
  },

  STYLES: {
    // Rejected Banner / Badge
    REJECTED_BADGE:
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-[11px] font-semibold',
    REJECTED_ICON_SIZE: 'size-3.5',

    // Stepper Variant Styles
    STEPPER_CONTAINER: 'flex items-start justify-between w-full max-w-[230px] select-none py-0.5',
    STEP_ITEM: 'flex-1 flex flex-col items-center relative group min-w-0',

    // Connecting Lines
    STEPPER_LINE_BASE: 'absolute left-1/2 w-full h-[2px] -z-0 transition-colors duration-300',
    STEPPER_LINE_ACTIVE: 'bg-primary',
    STEPPER_LINE_INACTIVE: 'bg-slate-200 dark:bg-slate-700',

    // Stepper Node Indicators
    NODE_WRAPPER: 'relative z-10 flex items-center justify-center',
    DOT_DONE:
      'rounded-full bg-primary ring-2 sm:ring-3 ring-primary/20 dark:ring-primary/30 shadow-2xs transition-all',
    DOT_PENDING:
      'rounded-full border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 transition-all',

    // Stepper Labels
    LABEL_BASE: 'mt-1.5 tracking-tight truncate max-w-full transition-colors',
    LABEL_DONE: 'text-slate-700 dark:text-slate-300 font-semibold',
    LABEL_PENDING: 'text-slate-400 dark:text-slate-500 font-medium',

    // Badges Variant Styles
    BADGES_CONTAINER: 'flex items-center gap-1.5 sm:gap-2',
    BADGE_LINE_BASE: 'h-0.5 w-2 sm:w-3.5 transition-colors',
    BADGE_LINE_ACTIVE: 'bg-emerald-500',
    BADGE_LINE_INACTIVE: 'bg-slate-200 dark:bg-slate-700',

    BADGE_BASE:
      'inline-flex items-center gap-1 sm:gap-1.5 rounded-lg border font-semibold transition-all',
    BADGE_DONE:
      'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 shadow-2xs',
    BADGE_PENDING:
      'bg-slate-50 text-slate-400 dark:bg-slate-800/80 dark:text-slate-400 border-slate-200 dark:border-slate-800',

    // Icons
    CHECK_ICON_WRAPPER:
      'size-3.5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0',
    CHECK_ICON: 'size-2.5 stroke-[3]',
    PENDING_CIRCLE_ICON: 'size-3 text-slate-300 dark:text-slate-600 shrink-0',
  },

  SIZES: {
    DOT: {
      sm: 'size-2',
      md: 'size-2.5',
      lg: 'size-3',
    },
    TOP_OFFSET: {
      sm: 'top-[4px]',
      md: 'top-[5px]',
      lg: 'top-[6px]',
    },
    LABEL_TEXT: {
      sm: 'text-[9px]',
      md: 'text-[9px] sm:text-[10px]',
      lg: 'text-[10px]',
    },
    BADGE_TEXT: {
      sm: 'text-[10px]',
      md: 'text-[11px]',
      lg: 'text-[11px]',
    },
    BADGE_PADDING: {
      sm: 'px-1.5 py-0.5',
      md: 'px-2 py-1',
      lg: 'px-2 py-1',
    },
  },
} as const;
