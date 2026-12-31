import { Mail, Lock, Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/common/FormField';
import { useAuthStore } from '@/store/useAuthStore';
import { useLoginMutation } from '@/hooks/useAuthQueries';
import { loginSchema, type LoginFormData } from '@/schemas/auth.schema';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { LOGIN_PAGE_CONSTANTS } from '@/pages/constants/LoginPage.constants';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { PasswordInput } from '@/components/auth/PasswordInput';

/**
 * @description: Sign-in authentication page providing email and password credential submission
 * @returns {JSX.Element} Login page component
 */
function LoginPage() {
  const { t: translateAuth } = useTranslation(LOGIN_PAGE_CONSTANTS.I18N_KEYS.AUTH);
  const { isLoading: storeLoading, error: authError, clearError, isSessionExpired } = useAuthStore();
  const loginMutation = useLoginMutation();
  const isLoading = storeLoading || loginMutation.isPending;
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state as {
    from?: { pathname?: string };
    sessionExpired?: boolean;
    registeredEmail?: string;
  } | null;
  const wasSessionExpired = Boolean(isSessionExpired || locationState?.sessionExpired);

  // React Hook Form with Zod schema resolver
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: locationState?.registeredEmail ?? '',
      password: '',
      rememberMe: false,
    },
  });

  /**
   * @description: Submit login form credentials and redirect based on role
   * @param {LoginFormData} data - Form data with email, password, and rememberMe
   * @returns {Promise<void>}
   */
  const onSubmit = async (data: LoginFormData) => {
    clearError();
    const success = await loginMutation.mutateAsync(data);

    if (!success) {
      toast.error(
        translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.TOAST_INVALID_CREDENTIALS, {
          defaultValue: LOGIN_PAGE_CONSTANTS.TOAST.INVALID_CREDENTIALS,
        }),
      );
      if (data.rememberMe) {
        setValue(LOGIN_PAGE_CONSTANTS.FORM_FIELDS.PASSWORD, '', { shouldValidate: false });
      }
      return;
    }

    if (useAuthStore.getState().pendingOtp) {
      toast.success('Verification code sent to your email.');
      void navigate('/verify-otp', {
        state: { from: locationState?.from, portal: 'staff' },
      });
      return;
    }

    toast.success(
      translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.TOAST_LOGIN_SUCCESS, {
        defaultValue: LOGIN_PAGE_CONSTANTS.TOAST.LOGIN_SUCCESS,
      }),
    );

    // Determine safe destination based on authenticated user's role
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
    } else {
      // Non-employee roles (ADMIN, MANAGER, VIEWER) must never be redirected to Employee Portal views
      if (targetPath.startsWith(LOGIN_PAGE_CONSTANTS.NAVIGATION.EMPLOYEE_ROUTE_PREFIX)) {
        targetPath = LOGIN_PAGE_CONSTANTS.NAVIGATION.DEFAULT_REDIRECT_PATH;
      }
    }

    void navigate(targetPath, { replace: true });
  };

  return (
    <AuthLayout
      title={translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.TITLE, {
        defaultValue: LOGIN_PAGE_CONSTANTS.FORM.TITLE,
      })}
      subtitle={translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.SUBTITLE, {
        defaultValue: LOGIN_PAGE_CONSTANTS.FORM.SUBTITLE,
      })}
      error={authError || (wasSessionExpired ? LOGIN_PAGE_CONSTANTS.ERRORS.SESSION_EXPIRED : null)}
    >
      {/* React Hook Form with Icons */}
      <form
        className="space-y-3.5"
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
        noValidate
      >
        {/* Email Field with Icon */}
        <FormField
          name={LOGIN_PAGE_CONSTANTS.FORM_FIELDS.EMAIL}
          control={control}
          type="email"
          label={translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.EMAIL_LABEL, {
            defaultValue: LOGIN_PAGE_CONSTANTS.FORM.EMAIL_LABEL,
          })}
          labelClassName="text-gray-700 block"
          placeholder={translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.EMAIL_PLACEHOLDER, {
            defaultValue: LOGIN_PAGE_CONSTANTS.FORM.EMAIL_PLACEHOLDER,
          })}
          startIcon={<Mail className="size-4" />}
          inputClassName="h-9.5 bg-white text-gray-900 placeholder:text-gray-400 rounded-lg focus-visible:ring-2 border-gray-200 focus-visible:ring-[#155DFC]/20 focus-visible:border-[#155DFC]"
        />

        {/* Password Field with reusable component */}
        <PasswordInput
          label={translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.PASSWORD_LABEL, {
            defaultValue: LOGIN_PAGE_CONSTANTS.FORM.PASSWORD_LABEL,
          })}
          placeholder={translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.PASSWORD_PLACEHOLDER, {
            defaultValue: LOGIN_PAGE_CONSTANTS.FORM.PASSWORD_PLACEHOLDER,
          })}
          registration={register(LOGIN_PAGE_CONSTANTS.FORM_FIELDS.PASSWORD)}
          error={errors.password?.message}
          showPasswordAria={translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.SHOW_PASSWORD_ARIA, {
            defaultValue: LOGIN_PAGE_CONSTANTS.FORM.SHOW_PASSWORD_ARIA,
          })}
          hidePasswordAria={translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.HIDE_PASSWORD_ARIA, {
            defaultValue: LOGIN_PAGE_CONSTANTS.FORM.HIDE_PASSWORD_ARIA,
          })}
        />

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between text-xs pt-0.5">
          <label className="flex items-center gap-1.5 cursor-pointer text-gray-600">
            <input
              type="checkbox"
              {...register(LOGIN_PAGE_CONSTANTS.FORM_FIELDS.REMEMBER_ME)}
              className="size-3.5 rounded border-gray-300 text-[#155DFC] focus:ring-[#155DFC] accent-[#155DFC]"
            />
            <span className="text-gray-700 text-xs">
              {translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.REMEMBER_ME, {
                defaultValue: LOGIN_PAGE_CONSTANTS.FORM.REMEMBER_ME,
              })}
            </span>
          </label>
          <Link
            to="/forgot-password"
            className="text-[#155DFC] hover:text-[#0D4ECC] font-medium hover:underline text-xs"
          >
            {translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.FORGOT_PASSWORD, {
              defaultValue: LOGIN_PAGE_CONSTANTS.FORM.FORGOT_PASSWORD,
            })}
          </Link>
        </div>

        {/* Sign In Button with Icon & State */}
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-10 bg-[#155DFC] hover:bg-[#0D4ECC] text-white font-medium text-xs sm:text-sm rounded-lg shadow-md shadow-[#155DFC]/25 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>
                {translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.SUBMITTING_BUTTON, {
                  defaultValue: LOGIN_PAGE_CONSTANTS.FORM.SUBMITTING_BUTTON,
                })}
              </span>
            </>
          ) : (
            <>
              <Lock className="size-3.5" />
              <span>
                {translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.SUBMIT_BUTTON, {
                  defaultValue: LOGIN_PAGE_CONSTANTS.FORM.SUBMIT_BUTTON,
                })}
              </span>
            </>
          )}
        </Button>
      </form>

      {/* Navigation to Register and Employee Portal */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center justify-center p-2 rounded-lg bg-amber-50/90 border border-amber-200/80 text-xs">
          <span className="text-amber-800 font-medium">
            {LOGIN_PAGE_CONSTANTS.NAVIGATION.EMPLOYEE_PORTAL_PROMPT}{' '}
          </span>
          <Link
            to={LOGIN_PAGE_CONSTANTS.NAVIGATION.EMPLOYEE_LOGIN_PATH}
            className="text-amber-700 hover:text-amber-900 font-bold ml-1 underline transition-colors"
          >
            {LOGIN_PAGE_CONSTANTS.NAVIGATION.EMPLOYEE_LOGIN_LINK} &rarr;
          </Link>
        </div>

        <p className="text-center text-xs text-gray-500">
          {translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.NO_ACCOUNT, {
            defaultValue: LOGIN_PAGE_CONSTANTS.NAVIGATION.REGISTER_PROMPT,
          })}{' '}
          <Link
            to={LOGIN_PAGE_CONSTANTS.NAVIGATION.REGISTER_PATH}
            className="text-[#155DFC] hover:text-[#0D4ECC] font-semibold hover:underline transition-colors"
          >
            {translateAuth(LOGIN_PAGE_CONSTANTS.I18N_KEYS.CREATE_ONE, {
              defaultValue: LOGIN_PAGE_CONSTANTS.NAVIGATION.REGISTER_LINK,
            })}
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}

export default LoginPage;
