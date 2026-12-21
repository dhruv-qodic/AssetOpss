import { z } from 'zod';

/**
 * @description: Zod validation schema for new hardware asset allocation requests by employees
 */
export const newAssetRequestSchema = z.object({
  availableAssetId: z
    .string()
    .trim()
    .min(1, { message: 'Please select an available asset from the main pool.' }),
  category: z.string(),
  title: z
    .string()
    .trim()
    .min(1, { message: 'Request subject/title is required.' })
    .min(4, { message: 'Request title must be at least 4 characters.' }),
  priority: z
    .string()
    .min(1, { message: 'Please select a priority urgency level.' })
    .refine((val) => ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(val), {
      message: 'Please select a priority urgency level.',
    }),
  description: z
    .string()
    .trim()
    .min(1, { message: 'Please provide a business justification or details.' })
    .min(10, { message: 'Description must be at least 10 characters.' }),
});

export type NewAssetRequestFormData = z.infer<typeof newAssetRequestSchema>;

/**
 * @description: Zod validation schema for reporting hardware faults or requesting asset maintenance by employees
 */
export const reportIssueSchema = z.object({
  allocatedAssetId: z
    .string()
    .trim()
    .min(1, { message: 'Please select one of your allocated assets.' }),
  issueCategory: z.string().trim().min(1, { message: 'Please select an issue category.' }),
  title: z
    .string()
    .trim()
    .min(1, { message: 'Issue summary/title is required.' })
    .min(4, { message: 'Issue title must be at least 4 characters.' }),
  priority: z
    .string()
    .min(1, { message: 'Please select an urgency / priority level.' })
    .refine((val) => ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(val), {
      message: 'Please select an urgency / priority level.',
    }),
  description: z
    .string()
    .trim()
    .min(1, { message: 'Please describe the damage or issue symptoms.' })
    .min(10, { message: 'Description must be at least 10 characters.' }),
});

export type ReportIssueFormData = z.infer<typeof reportIssueSchema>;
