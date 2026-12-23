import React from 'react';
import {
  Mail,
  Lock,
  UserCheck,
  Loader2,
  KeyRound,
  ArrowRight,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/common/FormField';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { useAuthStore } from '@/store/useAuthStore';
import { employeeLoginSchema, type EmployeeLoginFormData } from '@/schemas/auth.schema';
import { EMPLOYEE_LOGIN_PAGE_CONSTANTS } from '@/pages/constants/EmployeeLoginPage.constants';

/**
 * @description: Dedicated Employee Portal Login page authenticating employees against the backend API
 *               using work email or employee code and password.
 * @returns {JSX.Element} The rendered employee login page
 */
export const EmployeeLoginPage: React.FC = () => {
  const { t: translateAuth } = useTranslation('auth');
  const {
    loginAsEmployee,
    isLoading,
    error: authError,
    clearError,
    isSessionExpired,
  } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const locationState = location.state as {
    from?: { pathname?: string };
    sessionExpired?: boolean;
  } | null;
  const wasSessionExpired = Boolean(isSessionExpired || locationState?.sessionExpired);

  // React Hook Form
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EmployeeLoginFormData>({
    resolver: zodResolver(employeeLoginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  /**
   * @description: Submit employee login credentials and redirect on success
   * @param {EmployeeLoginFormData} data - Form data with email and password
   * @returns {Promise<void>}
   */
  const onSubmit = async (data: EmployeeLoginFormData) => {
    clearError();
    const result = await loginAsEmployee({
      email: data.email,
      password: data.password,
      rememberMe: data.rememberMe,
    });

    if (!result.success) {
      toast.error(result.error || EMPLOYEE_LOGIN_PAGE_CONSTANTS.TOAST.LOGIN_FAILED);
      return;
    }

    if (result.otpRequired) {
      toast.success('Verification code sent to your email.');
      void navigate('/verify-otp', {
        state: { from: locationState?.from, portal: 'employee' },
      });
      return;
    }

    toast.success(
      translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.TOAST_LOGIN_SUCCESS, {
        defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.TOAST.LOGIN_SUCCESS,
      }),
    );
    // Only preserve from destination if it is a valid employee path; otherwise default to employee dashboard
    const requestedPath = locationState?.from?.pathname;
    const targetPath =
      requestedPath &&
      requestedPath.startsWith(EMPLOYEE_LOGIN_PAGE_CONSTANTS.NAVIGATION.EMPLOYEE_ROUTE_PREFIX)
        ? requestedPath
        : EMPLOYEE_LOGIN_PAGE_CONSTANTS.NAVIGATION.DEFAULT_REDIRECT_PATH;

    void navigate(targetPath, { replace: true });
  };

  return (
    <AuthLayout
      title={translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.TITLE, {
        defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.HEADER.TITLE,
      })}
      subtitle={translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.SUBTITLE, {
        defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.HEADER.SUBTITLE,
      })}
      error={
        authError ||
        (wasSessionExpired ? EMPLOYEE_LOGIN_PAGE_CONSTANTS.ERRORS.SESSION_EXPIRED : null)
      }
    >
      {/* Portal Identification Pill */}
      <div className="flex items-center justify-center">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-[11px] font-semibold text-amber-700">
          <UserCheck className="size-3.5 text-amber-600" />
          <span>
            {translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.PORTAL_BADGE, {
              defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.HEADER.PORTAL_BADGE,
            })}
          </span>
        </div>
      </div>

      {/* Form */}
      <form
        className="space-y-3.5"
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
        noValidate
      >
        {/* Email or Employee ID */}
        <FormField
          name={EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM_FIELDS.EMAIL}
          control={control}
          type="text"
          label={translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.EMAIL_LABEL, {
            defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM.EMAIL_LABEL,
          })}
          labelClassName="text-gray-700 block"
          placeholder={translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.EMAIL_PLACEHOLDER, {
            defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM.EMAIL_PLACEHOLDER,
          })}
          startIcon={<Mail className="size-4" />}
          inputClassName="h-9.5 bg-white text-gray-900 placeholder:text-gray-400 rounded-lg focus-visible:ring-2 border-gray-200 focus-visible:ring-[#155DFC]/20 focus-visible:border-[#155DFC]"
        />

        {/* Password */}
        <div className="space-y-1">
          <PasswordInput
            label={translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.PASSWORD_LABEL, {
              defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM.PASSWORD_LABEL,
            })}
            placeholder={translateAuth(
              EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.PASSWORD_PLACEHOLDER,
              {
                defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM.PASSWORD_PLACEHOLDER,
              },
            )}
            registration={register(EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM_FIELDS.PASSWORD)}
            error={errors.password?.message}
            showPasswordAria={EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM.SHOW_PASSWORD_ARIA}
            hidePasswordAria={EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM.HIDE_PASSWORD_ARIA}
          />

          {/* Default Password Callout Hint */}
          <div className="flex items-center gap-1.5 text-[11px] text-amber-700 bg-amber-50/70 px-2.5 py-1 rounded-md border border-amber-200/50">
            <KeyRound className="size-3 shrink-0" />
            <span>
              {translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.PASSWORD_HINT, {
                defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM.PASSWORD_HINT,
              })}
            </span>
          </div>
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between text-xs pt-0.5">
          <label className="flex items-center gap-1.5 cursor-pointer text-gray-600">
            <input
              type="checkbox"
              {...register(EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM_FIELDS.REMEMBER_ME)}
              className="size-3.5 rounded border-gray-300 text-[#155DFC] focus:ring-[#155DFC] accent-[#155DFC]"
            />
            <span className="text-gray-700 text-xs">
              {EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM.REMEMBER_ME}
            </span>
          </label>
          <Link
            to="/forgot-password"
            className="text-[#155DFC] hover:text-[#0D4ECC] font-medium hover:underline text-xs"
          >
            Forgot password?
          </Link>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-10 bg-[#155DFC] hover:bg-[#0D4ECC] text-white font-medium text-xs sm:text-sm rounded-lg shadow-md shadow-[#155DFC]/25 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>
                {translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.SUBMITTING_BUTTON, {
                  defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM.SUBMITTING_BUTTON,
                })}
              </span>
            </>
          ) : (
            <>
              <Lock className="size-3.5" />
              <span>
                {translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.SUBMIT_BUTTON, {
                  defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.FORM.SUBMIT_BUTTON,
                })}
              </span>
            </>
          )}
        </Button>
      </form>

      {/* Switch to Admin / Manager Staff Sign In */}
      <div className="pt-1 text-center space-y-1.5">
        <p className="text-xs text-gray-500">
          {translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.STAFF_LOGIN_PROMPT, {
            defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.NAVIGATION.STAFF_LOGIN_PROMPT,
          })}{' '}
          <Link
            to={EMPLOYEE_LOGIN_PAGE_CONSTANTS.NAVIGATION.STAFF_LOGIN_PATH}
            className="text-[#155DFC] hover:text-[#0D4ECC] font-semibold hover:underline transition-colors inline-flex items-center gap-1"
          >
            <span>
              {translateAuth(EMPLOYEE_LOGIN_PAGE_CONSTANTS.I18N_KEYS.STAFF_LOGIN_LINK, {
                defaultValue: EMPLOYEE_LOGIN_PAGE_CONSTANTS.NAVIGATION.STAFF_LOGIN_LINK,
              })}
            </span>
            <ArrowRight className="size-3" />
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default EmployeeLoginPage;
