/**
 * @description: Theme styling configurations for maintenance summary KPI cards
 */
export const MAINTENANCE_SUMMARY_CARDS_THEME = {
  GRID_LAYOUT: 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 w-full',
  CARDS: {
    OPEN: {
      ICON_BG: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400',
      BAR_COLOR: 'from-amber-400 to-amber-600',
      ACCENT_GLOW: 'hover:border-amber-400/50 hover:shadow-amber-500/10',
      BADGE_STYLE:
        'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-200/50',
      ACTIVE_RING:
        'ring-2 ring-amber-500 border-amber-400 dark:border-amber-500 bg-amber-50/50 dark:bg-amber-950/30 shadow-md',
    },
    IN_PROGRESS: {
      ICON_BG: 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400',
      BAR_COLOR: 'from-blue-400 to-blue-600',
      ACCENT_GLOW: 'hover:border-blue-400/50 hover:shadow-blue-500/10',
      BADGE_STYLE:
        'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border border-blue-200/50',
      ACTIVE_RING:
        'ring-2 ring-blue-500 border-blue-400 dark:border-blue-500 bg-blue-50/50 dark:bg-blue-950/30 shadow-md',
    },
    OVERDUE: {
      ICON_BG: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400',
      BAR_COLOR: 'from-rose-400 to-rose-600',
      ACCENT_GLOW: 'hover:border-rose-400/50 hover:shadow-rose-500/10',
      BADGE_STYLE:
        'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border border-rose-200/50',
      ACTIVE_RING:
        'ring-2 ring-rose-500 border-rose-400 dark:border-rose-500 bg-rose-50/50 dark:bg-rose-950/30 shadow-md',
    },
    COMPLETED: {
      ICON_BG: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400',
      BAR_COLOR: 'from-emerald-400 to-emerald-600',
      ACCENT_GLOW: 'hover:border-emerald-400/50 hover:shadow-emerald-500/10',
      BADGE_STYLE:
        'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200/50',
      ACTIVE_RING:
        'ring-2 ring-emerald-500 border-emerald-400 dark:border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 shadow-md',
    },
  },
} as const;

/**
 * @description: Constants, KPI card metrics, and styling configurations for MaintenanceSummaryCards
 */
export const MAINTENANCE_SUMMARY_CARDS_CONSTANTS = {
  THEME: MAINTENANCE_SUMMARY_CARDS_THEME,
  KPIS: {
    OPEN: {
      TITLE: 'Open Tickets',
      SUBTITLE: 'Pending triage & dispatch',
      BADGE_ACTIVE: 'Pending Triage',
      BADGE_EMPTY: 'None',
      ICON_BG: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.OPEN.ICON_BG,
      BAR_COLOR: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.OPEN.BAR_COLOR,
      ACCENT_GLOW: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.OPEN.ACCENT_GLOW,
      BADGE_STYLE: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.OPEN.BADGE_STYLE,
      ACTIVE_RING: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.OPEN.ACTIVE_RING,
      TEST_ID: 'stat-card-open',
    },
    IN_PROGRESS: {
      TITLE: 'In Progress',
      SUBTITLE: 'Currently under repair',
      BADGE: (count: number) => `${count} Active`,
      ICON_BG: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.IN_PROGRESS.ICON_BG,
      BAR_COLOR: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.IN_PROGRESS.BAR_COLOR,
      ACCENT_GLOW: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.IN_PROGRESS.ACCENT_GLOW,
      BADGE_STYLE: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.IN_PROGRESS.BADGE_STYLE,
      ACTIVE_RING: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.IN_PROGRESS.ACTIVE_RING,
      TEST_ID: 'stat-card-in-progress',
    },
    OVERDUE: {
      TITLE: 'Overdue Tickets',
      SUBTITLE: 'Requires urgent escalation',
      BADGE_ACTIVE: 'Requires Action',
      BADGE_EMPTY: 'All Clear',
      ICON_BG: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.OVERDUE.ICON_BG,
      BAR_COLOR: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.OVERDUE.BAR_COLOR,
      ACCENT_GLOW: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.OVERDUE.ACCENT_GLOW,
      BADGE_STYLE: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.OVERDUE.BADGE_STYLE,
      ACTIVE_RING: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.OVERDUE.ACTIVE_RING,
      TEST_ID: 'stat-card-overdue',
    },
    COMPLETED: {
      TITLE: 'Completed Tickets',
      SUBTITLE: 'Successfully repaired',
      BADGE: (count: number) => `${count} Resolved`,
      ICON_BG: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.COMPLETED.ICON_BG,
      BAR_COLOR: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.COMPLETED.BAR_COLOR,
      ACCENT_GLOW: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.COMPLETED.ACCENT_GLOW,
      BADGE_STYLE: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.COMPLETED.BADGE_STYLE,
      ACTIVE_RING: MAINTENANCE_SUMMARY_CARDS_THEME.CARDS.COMPLETED.ACTIVE_RING,
      TEST_ID: 'stat-card-completed',
    },
  },
  STATUSES: {
    OPEN: 'Open' as const,
    IN_PROGRESS: 'In Progress' as const,
    OVERDUE: 'Overdue' as const,
    COMPLETED: 'Completed' as const,
    ALL: 'All' as const,
  },
  DEFAULT_STATUS: 'All' as const,
  GRID_LAYOUT_CLASS: MAINTENANCE_SUMMARY_CARDS_THEME.GRID_LAYOUT,
} as const;
