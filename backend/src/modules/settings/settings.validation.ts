import { z } from 'zod';

export const THEME_VALUES = ['light', 'dark', 'system'] as const;
export const THEME_COLOR_VALUES = ['purple', 'blue', 'pink', 'green', 'orange'] as const;
export const LANGUAGE_VALUES = ['en', 'gu', 'hi'] as const;
export const CURRENCY_VALUES = ['USD', 'INR', 'EUR', 'GBP'] as const;
export const DATE_FORMAT_VALUES = [
  'YYYY-MM-DD',
  'DD/MM/YYYY',
  'MM/DD/YYYY',
  'DD-MM-YYYY',
  'MMM d, yyyy',
  'd MMM yyyy',
  'MMMM d, yyyy',
] as const;

export const updateSettingsSchema = z
  .object({
    theme: z.enum(THEME_VALUES).optional(),
    themeColor: z.enum(THEME_COLOR_VALUES).optional(),
    language: z.enum(LANGUAGE_VALUES).optional(),
    currency: z.enum(CURRENCY_VALUES).optional(),
    dateFormat: z.enum(DATE_FORMAT_VALUES).optional(),
    sessionTimeoutMinutes: z
      .number()
      .int('Session timeout must be a whole number of minutes')
      .min(1, 'Session timeout must be at least 1 minute')
      .max(240, 'Session timeout cannot exceed 240 minutes')
      .optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one setting field must be provided for update',
  });

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;
