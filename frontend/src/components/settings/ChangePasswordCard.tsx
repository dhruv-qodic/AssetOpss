import React, { useState } from 'react';
import { KeyRound, Loader2, Check, Mail, Send, CheckCircle2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';

import SettingsSectionHeader from '@/components/settings/SettingsSectionHeader';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { changePasswordSchema, type ChangePasswordFormData } from '@/schemas/auth.schema';
import { changePasswordApi, forgotPasswordApi } from '@/services/authService';
import { extractApiErrorMessage } from '@/services/apiClient';
import { useAuthStore } from '@/store/useAuthStore';

/**
 * @description: Settings tab panel allowing an authenticated user to change their password
 * or request a password reset link to their registered email if they forgot their current password.
 * @returns {JSX.Element} Change password settings tab panel
 */
export const ChangePasswordCard: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const newPasswordValue = watch('newPassword') || '';

  const onSubmit = async (data: ChangePasswordFormData) => {
    setIsSubmitting(true);
    try {
      const response = await changePasswordApi({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success(response.message || 'Password changed successfully.');
      reset();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to change password.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    const email = user?.email?.trim();
    if (!email) {
      toast.error('No registered email found for your account.');
      return;
    }

    setIsSendingReset(true);
    try {
      const response = await forgotPasswordApi(email);
      setResetSent(true);
      toast.success(response.message || `Password reset link sent to ${email}.`);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to send password reset email.'));
    } finally {
      setIsSendingReset(false);
    }
  };

  return (
    <div
      id="panel-changePassword"
      role="tabpanel"
      aria-labelledby="tab-changePassword"
      className="animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      <div
        data-testid="change-password-section"
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-xs flex flex-col gap-5 w-full"
      >
        <SettingsSectionHeader
          icon={KeyRound}
          title="Change Password"
          description="Update your account password or send a reset link to your registered email if you forgot your current password."
        />

        <form
          onSubmit={(event) => {
            void handleSubmit(onSubmit)(event);
          }}
          noValidate
          className="space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <PasswordInput
              label="Current Password"
              placeholder="Enter current password"
              registration={register('currentPassword')}
              error={errors.currentPassword?.message}
            />

            <PasswordInput
              label="New Password"
              placeholder="Enter new password"
              registration={register('newPassword')}
              error={errors.newPassword?.message}
              showRequirementsPopover={true}
              value={newPasswordValue}
            />

            <PasswordInput
              label="Confirm New Password"
              placeholder="Re-enter new password"
              registration={register('confirmPassword')}
              error={errors.confirmPassword?.message}
            />
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Password must be at least 8 characters and include uppercase, lowercase, number, and
              special character.
            </span>
            <button
              type="submit"
              disabled={isSubmitting}
              data-testid="btn-change-password"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <Check className="size-3.5" />
                  <span>Update Password</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Forgot Current Password Section */}
        <div className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 text-left">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
              <Mail className="size-4 text-primary shrink-0" />
              <span>Forgot your current password?</span>
            </div>
            {resetSent ? (
              <p className="text-xs text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span>
                  Reset link sent to <strong>{user?.email}</strong>. Check your inbox (valid for 15
                  minutes).
                </span>
              </p>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                We can send a password reset link directly to your registered email (
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  {user?.email}
                </span>
                ).
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={isSendingReset || !user?.email}
            onClick={() => void handleForgotPassword()}
            data-testid="btn-settings-forgot-password"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            {isSendingReset ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                <span>Sending Link...</span>
              </>
            ) : (
              <>
                <Send className="size-3.5" />
                <span>{resetSent ? 'Resend Reset Link' : 'Send Reset Link'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordCard;
