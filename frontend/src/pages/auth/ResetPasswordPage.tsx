import { useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { resetPasswordSchema, type ResetPasswordFormData } from '@/schemas/auth.schema';
import { resetPasswordApi } from '@/services/authService';
import { extractApiErrorMessage } from '@/services/apiClient';

/**
 * @description: Reset password page opened from the email reset link to set a new password
 * @returns {JSX.Element} Reset password page component
 */
export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token')?.trim() ?? '';

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetPasswordFormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  const newPasswordValue = watch('newPassword') || '';

  const onSubmit = async (data: ResetPasswordFormData) => {
    if (!token) {
      setErrorMessage('Password reset token is missing. Please request a new reset link.');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const response = await resetPasswordApi({
        token,
        newPassword: data.newPassword,
      });
      setIsSuccess(true);
      toast.success(response.message || 'Password reset successfully!');
    } catch (error) {
      const msg = extractApiErrorMessage(error, 'Failed to reset password. The link may be expired.');
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token && !isSuccess) {
    return (
      <AuthLayout
        title="Invalid Reset Link"
        subtitle="Your password reset link is missing or malformed"
      >
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 space-y-2 text-left">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <AlertCircle className="size-4 text-rose-600 shrink-0" />
              <span>Missing Reset Token</span>
            </div>
            <p className="text-xs text-rose-800 leading-relaxed">
              Please use the full link from your password reset email, or request a new reset link.
            </p>
          </div>
          <Button
            type="button"
            onClick={() => void navigate('/forgot-password')}
            className="w-full h-10 bg-[#155DFC] hover:bg-[#0D4ECC] text-white font-medium text-xs sm:text-sm rounded-lg cursor-pointer"
          >
            Request New Reset Link
          </Button>
          <div className="text-center">
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-1.5 text-xs text-[#155DFC] hover:text-[#0D4ECC] font-semibold hover:underline"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Reset Password"
      subtitle="Create a strong new password for your AssetOps account"
      error={errorMessage}
    >
      {isSuccess ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2 text-left">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
              <span>Password Updated</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed">
              Your password has been reset successfully. You can now sign in using your new
              password.
            </p>
          </div>
          <Button
            type="button"
            onClick={() => void navigate('/login', { replace: true })}
            className="w-full h-10 bg-[#155DFC] hover:bg-[#0D4ECC] text-white font-medium text-xs sm:text-sm rounded-lg shadow-md shadow-[#155DFC]/25 cursor-pointer"
          >
            Go to Sign In
          </Button>
        </div>
      ) : (
        <form
          className="space-y-3.5"
          onSubmit={(event) => {
            void handleSubmit(onSubmit)(event);
          }}
          noValidate
        >
          <PasswordInput
            label="New Password"
            placeholder="Enter a strong new password"
            registration={register('newPassword')}
            error={errors.newPassword?.message}
            showRequirementsPopover={true}
            value={newPasswordValue}
          />

          <PasswordInput
            label="Confirm New Password"
            placeholder="Re-enter your new password"
            registration={register('confirmPassword')}
            error={errors.confirmPassword?.message}
          />

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 bg-[#155DFC] hover:bg-[#0D4ECC] text-white font-medium text-xs sm:text-sm rounded-lg shadow-md shadow-[#155DFC]/25 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Resetting Password...</span>
              </>
            ) : (
              <>
                <KeyRound className="size-3.5" />
                <span>Reset Password</span>
              </>
            )}
          </Button>

          <div className="pt-1 text-center">
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-1.5 text-xs text-[#155DFC] hover:text-[#0D4ECC] font-semibold hover:underline"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
}

export default ResetPasswordPage;
