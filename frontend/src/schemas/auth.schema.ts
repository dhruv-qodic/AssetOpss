import { z } from 'zod';
import type { Role } from '@/types/auth';
import { registerPasswordSchema } from '@/utils/passwordValidation';

/**
 * @description: Zod validation schema for admin/staff user login form
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'Email address is required' })
    .pipe(z.email({ message: 'Please enter a valid email address' })),
  password: z
    .string()
    .min(1, { message: 'Password is required' })
    .min(6, { message: 'Password must be at least 6 characters long' }),
  rememberMe: z.boolean(),
});

/**
 * @description: Zod validation schema for employee portal login form
 */
export const employeeLoginSchema = z.object({
  email: z.string().min(1, { message: 'Work email or employee ID is required' }),
  password: z.string().min(1, { message: 'Password is required' }),
  rememberMe: z.boolean(),
});

/**
 * @description: Supported system user authorization roles for account registration
 */
export const ROLE_OPTIONS: Role[] = ['ADMIN', 'MANAGER', 'VIEWER'];

/**
 * @description: Zod validation schema for staff account registration
 */
export const registerSchema = z
  .object({
    name: z
      .string()
      .min(1, { message: 'Full name is required' })
      .refine((val) => val.trim().length > 0, { message: 'Name cannot be only whitespace' }),
    email: z
      .string()
      .min(1, { message: 'Email address is required' })
      .pipe(z.email({ message: 'Please enter a valid email address' })),
    password: registerPasswordSchema,
    confirmPassword: z.string().min(1, { message: 'Please confirm your password' }),
    role: z.enum(['ADMIN', 'MANAGER', 'VIEWER'], {
      message: 'Please select a valid role',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, { message: 'Email address is required' })
    .pipe(z.email({ message: 'Please enter a valid email address' })),
});

export const resetPasswordSchema = z
  .object({
    newPassword: registerPasswordSchema,
    confirmPassword: z.string().min(1, { message: 'Please confirm your new password' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { message: 'Current password is required' }),
    newPassword: registerPasswordSchema,
    confirmPassword: z.string().min(1, { message: 'Please confirm your new password' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from your current password',
    path: ['newPassword'],
  });

export type LoginFormData = z.infer<typeof loginSchema>;
export type EmployeeLoginFormData = z.infer<typeof employeeLoginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
