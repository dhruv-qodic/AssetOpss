import { z } from 'zod';

export const REPORT_TYPES = [
  'Asset Overview',
  'Allocation Report',
  'Maintenance Report',
  'Department Summary',
  'Lifecycle Report',
] as const;

export const REPORT_TIME_RANGES = [
  'Last 7 Days',
  'Last 30 Days',
  'Last 90 Days',
  'Year to Date',
  'All Time',
] as const;

export const generateReportSchema = z.object({
  reportType: z.enum(REPORT_TYPES).default('Asset Overview'),
  timeRange: z.enum(REPORT_TIME_RANGES).default('Last 30 Days'),
  department: z.string().trim().min(1).default('All'),
});

export const downloadReportQuerySchema = generateReportSchema.extend({
  format: z.enum(['csv']).default('csv'),
});

export type GenerateReportInput = z.infer<typeof generateReportSchema>;
export type DownloadReportQuery = z.infer<typeof downloadReportQuerySchema>;
