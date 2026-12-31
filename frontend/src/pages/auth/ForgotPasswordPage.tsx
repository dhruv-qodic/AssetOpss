import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/common/FormField';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { forgotPasswordSchema, type ForgotPasswordFormData } from '@/schemas/auth.schema';
import { forgotPasswordApi } from '@/services/authService';
import { extractApiErrorMessage } from '@/services/apiClient';

/**
 * @description: Forgot password page allowing users to request a password reset link via email
 * @returns {JSX.Element} Forgot password page component
 */
export function ForgotPasswordPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors: _errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: '',
    },
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const normalizedEmail = data.email.trim().toLowerCase();
      const response = await forgotPasswordApi(normalizedEmail);
      setSubmittedEmail(normalizedEmail);
      toast.success(response.message || 'Password reset link sent if account exists.');
    } catch (error) {
      const msg = extractApiErrorMessage(error, 'Failed to send password reset email.');
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your registered email address and we'll send you a reset link"
      error={errorMessage}
    >
      {submittedEmail ? (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-2 text-left">
            <div className="flex items-center gap-2 font-semibold text-sm">
              <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
              <span>Check your inbox</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed">
              If an account exists for <strong className="font-semibold">{submittedEmail}</strong>,
              we have sent a password reset link. The link will expire in 15 minutes.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSubmittedEmail(null);
                setErrorMessage(null);
              }}
              className="w-full h-9.5 text-xs sm:text-sm rounded-lg cursor-pointer"
            >
              Try another email address
            </Button>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-1.5 text-xs text-[#155DFC] hover:text-[#0D4ECC] font-semibold hover:underline py-1.5"
            >
              <ArrowLeft className="size-3.5" />
              <span>Back to Sign In</span>
            </Link>
          </div>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            void handleSubmit(onSubmit)(event);
          }}
          noValidate
        >
          <FormField
            name="email"
            control={control}
            type="email"
            label="Email Address"
            labelClassName="text-gray-700 block"
            placeholder="Enter your registered email"
            startIcon={<Mail className="size-4" />}
            inputClassName="h-9.5 bg-white text-gray-900 placeholder:text-gray-400 rounded-lg focus-visible:ring-2 border-gray-200 focus-visible:ring-[#155DFC]/20 focus-visible:border-[#155DFC]"
          />

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-10 bg-[#155DFC] hover:bg-[#0D4ECC] text-white font-medium text-xs sm:text-sm rounded-lg shadow-md shadow-[#155DFC]/25 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Sending Reset Link...</span>
              </>
            ) : (
              <>
                <Send className="size-3.5" />
                <span>Send Reset Link</span>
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

export default ForgotPasswordPage;
