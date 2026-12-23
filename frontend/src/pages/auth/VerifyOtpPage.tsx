import { useEffect, useState } from 'react';
import { ArrowLeft, Loader2, MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/ui/button';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '@/components/ui/input-otp';
import { LOGIN_PAGE_CONSTANTS } from '@/pages/constants/LoginPage.constants';
import { useResendOtpMutation, useVerifyOtpMutation } from '@/hooks/useAuthQueries';
import { useAuthStore } from '@/store/useAuthStore';

const RESEND_COOLDOWN_SECONDS = 30;

function VerifyOtpPage() {
  const { pendingOtp, isLoading: storeLoading, error: authError, clearError, clearPendingOtp } =
    useAuthStore();
  const verifyOtpMutation = useVerifyOtpMutation();
  const resendOtpMutation = useResendOtpMutation();
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state as {
    from?: { pathname?: string };
    portal?: 'staff' | 'employee';
  } | null;

  const [otp, setOtp] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(RESEND_COOLDOWN_SECONDS);

  const isLoading = storeLoading || verifyOtpMutation.isPending;
  const isResending = resendOtpMutation.isPending;

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  if (!pendingOtp) {
    const fallbackLogin =
      locationState?.portal === 'employee'
        ? LOGIN_PAGE_CONSTANTS.NAVIGATION.EMPLOYEE_LOGIN_PATH
        : '/login';
    return <Navigate to={fallbackLogin} replace />;
  }

  const handleOtpChange = (value: string) => {
    if (authError) {
      clearError();
    }
    setOtp(value);
  };

  const handleSubmit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    if (otp.length !== 6 || isLoading) return;

    clearError();
    const result = await verifyOtpMutation.mutateAsync(otp);

    if (!result.success) {
      toast.error(result.error || 'Invalid OTP code. Please try again.');
      return;
    }

    toast.success('Signed in successfully!');

    const currentUser = useAuthStore.getState().user;
    let targetPath =
      locationState?.from?.pathname || LOGIN_PAGE_CONSTANTS.NAVIGATION.DEFAULT_REDIRECT_PATH;

    if (currentUser?.role === LOGIN_PAGE_CONSTANTS.NAVIGATION.EMPLOYEE_ROLE) {
      if (
        !targetPath ||
        targetPath === LOGIN_PAGE_CONSTANTS.NAVIGATION.DEFAULT_REDIRECT_PATH ||
        !targetPath.startsWith(LOGIN_PAGE_CONSTANTS.NAVIGATION.EMPLOYEE_ROUTE_PREFIX)
      ) {
        targetPath = LOGIN_PAGE_CONSTANTS.NAVIGATION.EMPLOYEE_DASHBOARD_PATH;
      }
    } else if (targetPath.startsWith(LOGIN_PAGE_CONSTANTS.NAVIGATION.EMPLOYEE_ROUTE_PREFIX)) {
      targetPath = LOGIN_PAGE_CONSTANTS.NAVIGATION.DEFAULT_REDIRECT_PATH;
    }

    void navigate(targetPath, { replace: true });
  };

  const handleResend = async () => {
    if (cooldownSeconds > 0 || isResending || isLoading) return;
    clearError();
    const result = await resendOtpMutation.mutateAsync();
    if (!result.success) {
      toast.error(result.error || 'Unable to resend OTP. Please try again.');
      return;
    }
    setOtp('');
    setCooldownSeconds(RESEND_COOLDOWN_SECONDS);
    toast.success('A new verification code has been sent to your email.');
  };

  const handleBackToLogin = () => {
    const backPath =
      pendingOtp.portal === 'employee'
        ? LOGIN_PAGE_CONSTANTS.NAVIGATION.EMPLOYEE_LOGIN_PATH
        : '/login';
    clearPendingOtp();
    void navigate(backPath, { replace: true });
  };

  return (
    <AuthLayout
      title="Verify Your Identity"
      subtitle={`Enter the 6-digit code sent to ${pendingOtp.email}`}
      error={authError}
    >
      <div className="flex items-center justify-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-200/80 bg-blue-50 px-3 py-1 text-[11px] font-medium text-blue-700">
          <MailCheck className="size-3.5 text-blue-600" />
          <span>Code valid for {Math.ceil(pendingOtp.expiresInSeconds / 60)} minutes</span>
        </div>
      </div>

      <form
        className="space-y-5"
        onSubmit={(event) => {
          void handleSubmit(event);
        }}
        noValidate
      >
        <div className="flex flex-col items-center space-y-2">
          <InputOTP
            maxLength={6}
            value={otp}
            onChange={handleOtpChange}
            disabled={isLoading}
            autoFocus
            aria-label="One-time verification code"
            aria-invalid={Boolean(authError)}
          >
            <InputOTPGroup>
              <InputOTPSlot index={0} />
              <InputOTPSlot index={1} />
              <InputOTPSlot index={2} />
            </InputOTPGroup>
            <InputOTPSeparator />
            <InputOTPGroup>
              <InputOTPSlot index={3} />
              <InputOTPSlot index={4} />
              <InputOTPSlot index={5} />
            </InputOTPGroup>
          </InputOTP>
          <p className="text-center text-[11px] text-gray-500">
            Check your inbox (or backend console in dev mode) for the 6-digit OTP.
          </p>
        </div>

        <Button
          type="submit"
          disabled={otp.length !== 6 || isLoading}
          className="w-full h-10 bg-[#155DFC] hover:bg-[#0D4ECC] text-white font-medium text-xs sm:text-sm rounded-lg shadow-md shadow-[#155DFC]/25 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Verifying Code...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="size-4" />
              <span>Verify & Sign In</span>
            </>
          )}
        </Button>
      </form>

      <div className="flex items-center justify-between pt-1 text-xs">
        <button
          type="button"
          onClick={handleBackToLogin}
          disabled={isLoading}
          className="inline-flex items-center gap-1 font-medium text-gray-500 hover:text-gray-800 transition-colors cursor-pointer disabled:opacity-50"
        >
          <ArrowLeft className="size-3.5" />
          <span>Back to Sign In</span>
        </button>

        <button
          type="button"
          onClick={() => {
            void handleResend();
          }}
          disabled={cooldownSeconds > 0 || isResending || isLoading}
          className="inline-flex items-center gap-1 font-semibold text-[#155DFC] hover:text-[#0D4ECC] transition-colors cursor-pointer disabled:cursor-not-allowed disabled:text-gray-400"
        >
          <RefreshCw className={`size-3 ${isResending ? 'animate-spin' : ''}`} />
          <span>
            {cooldownSeconds > 0 ? `Resend in ${cooldownSeconds}s` : 'Resend OTP'}
          </span>
        </button>
      </div>
    </AuthLayout>
  );
}

export default VerifyOtpPage;
