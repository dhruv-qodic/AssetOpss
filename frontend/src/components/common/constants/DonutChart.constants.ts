/**
 * @description: Default values and styling configuration for DonutChart component
 */

export const DONUT_CHART_DEFAULTS = {
  RADIUS: 64,
  STROKE_WIDTH: 20,
  STROKE_LINECAP: 'butt' as const,
  TRACK_CLASS: 'stroke-slate-100 dark:stroke-slate-800',
  SIZE_CLASS: 'size-44 sm:size-48',
  CENTER_PRIMARY_CLASS:
    'text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight',
  CENTER_SECONDARY_CLASS: 'text-xs text-slate-400 font-medium mt-0.5',
} as const;
