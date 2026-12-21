import { useState } from 'react';
import {
  Loader2,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
  Eye,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/common/FormField';
import { useAuthStore } from '@/store/useAuthStore';
import { useRegisterMutation } from '@/hooks/useAuthQueries';
import { registerSchema, type RegisterFormData, ROLE_OPTIONS } from '@/schemas/auth.schema';
import type { Role } from '@/types/auth';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { REGISTER_PAGE_CONSTANTS } from '@/pages/constants/RegisterPage.constants';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { PasswordInput } from '@/components/auth/PasswordInput';

interface RoleDisplayItem {
  label: string;
  icon: React.ReactNode;
  color: string;
  description: string;
}

// Role display metadata
const ROLE_DISPLAY: Partial<Record<Role, RoleDisplayItem>> = {
  [REGISTER_PAGE_CONSTANTS.ROLE_KEYS.ADMIN]: {
    label: REGISTER_PAGE_CONSTANTS.ROLES.ADMIN,
    icon: <ShieldCheck className="size-3.5 text-purple-500" />,
    color: 'text-purple-600',
    description: REGISTER_PAGE_CONSTANTS.ROLE_DESCRIPTIONS.ADMIN,
  },
  [REGISTER_PAGE_CONSTANTS.ROLE_KEYS.MANAGER]: {
    label: REGISTER_PAGE_CONSTANTS.ROLES.MANAGER,
    icon: <UserPlus className="size-3.5 text-blue-500" />,
    color: 'text-blue-600',
    description: REGISTER_PAGE_CONSTANTS.ROLE_DESCRIPTIONS.MANAGER,
  },
  [REGISTER_PAGE_CONSTANTS.ROLE_KEYS.VIEWER]: {
    label: REGISTER_PAGE_CONSTANTS.ROLES.VIEWER,
    icon: <Eye className="size-3.5 text-emerald-500" />,
    color: 'text-emerald-600',
    description: REGISTER_PAGE_CONSTANTS.ROLE_DESCRIPTIONS.VIEWER,
  },
};

/**
 * @description: Registration page enabling new users to create an account with selected role permissions
 * @returns {JSX.Element} Register page component
 */
function RegisterPage() {
  const { t: translateAuth } = useTranslation(REGISTER_PAGE_CONSTANTS.I18N_KEYS.AUTH);
  const [roleOpen, setRoleOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { isLoading: storeLoading, clearError } = useAuthStore();
  const registerMutation = useRegisterMutation();
  const isLoading = storeLoading || registerMutation.isPending;
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: undefined,
    },
  });

  const passwordValue = watch(REGISTER_PAGE_CONSTANTS.FORM_FIELDS.PASSWORD) || '';

  /**
   * @description: Submit user registration form data and navigate to login upon success
   * @param {RegisterFormData} data - Form data with name, email, password, and role
   * @returns {Promise<void>}
   */
  const onSubmit = async (data: RegisterFormData) => {
    clearError();
    setFormError(null);

    const result = await registerMutation.mutateAsync(data);

    if (!result.success) {
      const errMsg =
        result.error ??
        translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.TOAST_GENERIC_ERROR, {
          defaultValue: REGISTER_PAGE_CONSTANTS.TOAST.GENERIC_ERROR,
        });
      setFormError(errMsg);
      toast.error(errMsg);
      return;
    }

    toast.success(
      translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.TOAST_REGISTER_SUCCESS, {
        name: data.name.trim(),
        defaultValue: REGISTER_PAGE_CONSTANTS.TOAST.SUCCESS(data.name.trim()),
      }),
    );
    void navigate(REGISTER_PAGE_CONSTANTS.NAVIGATION.LOGIN_PATH, {
      replace: true,
      state: { registeredEmail: data.email.trim().toLowerCase() },
    });
  };

  /**
   * @description: Resolve translated human-readable label for a system role
   * @param {Role} roleKey - Role identifier (ADMIN, MANAGER, VIEWER)
   * @returns {string} Translated role display name
   */
  const getRoleLabel = (roleKey: Role): string => {
    switch (roleKey) {
      case REGISTER_PAGE_CONSTANTS.ROLE_KEYS.ADMIN:
        return translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.ROLE_ADMIN, {
          defaultValue: REGISTER_PAGE_CONSTANTS.ROLES.ADMIN,
        });
      case REGISTER_PAGE_CONSTANTS.ROLE_KEYS.MANAGER:
        return translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.ROLE_MANAGER, {
          defaultValue: REGISTER_PAGE_CONSTANTS.ROLES.MANAGER,
        });
      case REGISTER_PAGE_CONSTANTS.ROLE_KEYS.VIEWER:
        return translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.ROLE_VIEWER, {
          defaultValue: REGISTER_PAGE_CONSTANTS.ROLES.VIEWER,
        });
      default:
        return roleKey;
    }
  };

  return (
    <AuthLayout
      title={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.TITLE, {
        defaultValue: REGISTER_PAGE_CONSTANTS.FORM.TITLE,
      })}
      subtitle={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.SUBTITLE, {
        defaultValue: REGISTER_PAGE_CONSTANTS.FORM.SUBTITLE,
      })}
      error={formError}
    >
      <form
        className="space-y-3"
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
        noValidate
      >
        {/* Full Name */}
        <FormField
          name={REGISTER_PAGE_CONSTANTS.FORM_FIELDS.NAME}
          control={control}
          type="text"
          label={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.NAME_LABEL, {
            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.NAME_LABEL,
          })}
          labelClassName="text-gray-700 block"
          placeholder={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.NAME_PLACEHOLDER, {
            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.NAME_PLACEHOLDER,
          })}
          startIcon={<User className="size-4" />}
          inputClassName="h-9.5 bg-white text-gray-900 placeholder:text-gray-400 rounded-lg focus-visible:ring-2 border-gray-200 focus-visible:ring-[#155DFC]/20 focus-visible:border-[#155DFC]"
        />

        {/* Email */}
        <FormField
          name={REGISTER_PAGE_CONSTANTS.FORM_FIELDS.EMAIL}
          control={control}
          type="email"
          label={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.EMAIL_LABEL, {
            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.EMAIL_LABEL,
          })}
          labelClassName="text-gray-700 block"
          placeholder={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.EMAIL_PLACEHOLDER, {
            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.EMAIL_PLACEHOLDER,
          })}
          startIcon={<Mail className="size-4" />}
          inputClassName="h-9.5 bg-white text-gray-900 placeholder:text-gray-400 rounded-lg focus-visible:ring-2 border-gray-200 focus-visible:ring-[#155DFC]/20 focus-visible:border-[#155DFC]"
        />

        {/* Role Dropdown */}
        <div className="space-y-1 text-left">
          <label className="text-xs font-semibold text-gray-700 block">
            {translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.ROLE_LABEL, {
              defaultValue: REGISTER_PAGE_CONSTANTS.FORM.ROLE_LABEL,
            })}
          </label>
          <Controller
            name={REGISTER_PAGE_CONSTANTS.FORM_FIELDS.ROLE}
            control={control}
            render={({ field }) => {
              const roleInfo = ROLE_DISPLAY[field.value];
              const translatedRoleLabel = getRoleLabel(field.value);
              return (
                <div className="relative">
                  <button
                    type="button"
                    id={REGISTER_PAGE_CONSTANTS.FORM.ROLE_DROPDOWN_ID}
                    aria-haspopup="listbox"
                    aria-expanded={roleOpen}
                    onClick={() => setRoleOpen((isOpen) => !isOpen)}
                    className={`flex h-9.5 w-full items-center justify-between rounded-lg border px-3 py-1.5 text-xs sm:text-sm transition-all focus:outline-none focus:ring-2 cursor-pointer ${
                      errors.role
                        ? 'border-red-400 focus:ring-red-400/20'
                        : roleOpen
                          ? 'border-[#155DFC] ring-2 ring-[#155DFC]/20 focus:ring-[#155DFC]/20'
                          : 'border-gray-200 focus:ring-[#155DFC]/20 focus:border-[#155DFC] hover:border-gray-300'
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      {roleInfo ? (
                        <>
                          {roleInfo.icon}
                          <span className={`truncate font-medium ${roleInfo.color}`}>
                            {translatedRoleLabel || roleInfo.label}
                          </span>
                          <span className="text-gray-400 text-[10.5px] truncate hidden sm:inline">
                            — {roleInfo.description}
                          </span>
                        </>
                      ) : (
                        <span className="text-gray-400">
                          {translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.ROLE_PLACEHOLDER, {
                            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.ROLE_PLACEHOLDER,
                          })}
                        </span>
                      )}
                    </span>
                    <ChevronDown
                      className={`size-4 text-gray-400 shrink-0 ml-1.5 transition-transform duration-200 ${
                        roleOpen ? 'rotate-180 text-[#155DFC]' : ''
                      }`}
                    />
                  </button>

                  {roleOpen && (
                    <div
                      role="listbox"
                      aria-label={REGISTER_PAGE_CONSTANTS.FORM.ROLE_OPTIONS_ARIA}
                      className="absolute left-0 top-full mt-1.5 w-full bg-white border border-slate-200/90 rounded-xl shadow-xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 space-y-0.5"
                    >
                      {ROLE_OPTIONS.map((roleKey) => {
                        const info = ROLE_DISPLAY[roleKey];
                        const isSelected = field.value === roleKey;
                        const itemRoleLabel = getRoleLabel(roleKey);
                        return (
                          <button
                            key={roleKey}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            onClick={() => {
                              field.onChange(roleKey);
                              setRoleOpen(false);
                            }}
                            className={`w-full px-3 py-2 rounded-lg text-xs sm:text-sm flex items-center justify-between text-left transition-colors cursor-pointer ${
                              isSelected
                                ? 'font-semibold bg-blue-50 text-[#155DFC]'
                                : 'text-slate-700 hover:bg-slate-50'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              {info?.icon}
                              <div>
                                <span
                                  className={`font-medium ${
                                    isSelected ? 'text-[#155DFC]' : info?.color
                                  }`}
                                >
                                  {itemRoleLabel || info?.label}
                                </span>
                                <p className="text-[10.5px] text-gray-400 mt-0.5">
                                  {info?.description}
                                </p>
                              </div>
                            </div>
                            {isSelected && (
                              <div className="size-4 rounded-full bg-[#155DFC] flex items-center justify-center shrink-0">
                                <CheckCircle2 className="size-2.5 text-white" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }}
          />
          {errors.role && (
            <p className="text-[11px] text-red-600 font-medium">{errors.role.message}</p>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          label={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.PASSWORD_LABEL, {
            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.PASSWORD_LABEL,
          })}
          placeholder={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.PASSWORD_PLACEHOLDER, {
            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.PASSWORD_PLACEHOLDER,
          })}
          registration={register(REGISTER_PAGE_CONSTANTS.FORM_FIELDS.PASSWORD)}
          error={errors.password?.message}
          showPasswordAria={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.SHOW_PASSWORD_ARIA, {
            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.SHOW_PASSWORD_ARIA,
          })}
          hidePasswordAria={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.HIDE_PASSWORD_ARIA, {
            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.HIDE_PASSWORD_ARIA,
          })}
          showRequirementsPopover
          value={passwordValue}
        />

        {/* Confirm Password */}
        <PasswordInput
          label={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.CONFIRM_PASSWORD_LABEL, {
            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.CONFIRM_PASSWORD_LABEL,
          })}
          placeholder={translateAuth(
            REGISTER_PAGE_CONSTANTS.I18N_KEYS.CONFIRM_PASSWORD_PLACEHOLDER,
            {
              defaultValue: REGISTER_PAGE_CONSTANTS.FORM.CONFIRM_PASSWORD_PLACEHOLDER,
            },
          )}
          registration={register(REGISTER_PAGE_CONSTANTS.FORM_FIELDS.CONFIRM_PASSWORD)}
          error={errors.confirmPassword?.message}
          showPasswordAria={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.SHOW_CONFIRM_ARIA, {
            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.SHOW_CONFIRM_ARIA,
          })}
          hidePasswordAria={translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.HIDE_CONFIRM_ARIA, {
            defaultValue: REGISTER_PAGE_CONSTANTS.FORM.HIDE_CONFIRM_ARIA,
          })}
        />

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-10 bg-[#155DFC] hover:bg-[#0D4ECC] text-white font-medium text-xs sm:text-sm rounded-lg shadow-md shadow-[#155DFC]/25 transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer mt-1"
        >
          {isLoading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>
                {translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.SUBMITTING_BUTTON, {
                  defaultValue: REGISTER_PAGE_CONSTANTS.FORM.SUBMITTING_BUTTON,
                })}
              </span>
            </>
          ) : (
            <>
              <UserPlus className="size-3.5" />
              <span>
                {translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.SUBMIT_BUTTON, {
                  defaultValue: REGISTER_PAGE_CONSTANTS.FORM.SUBMIT_BUTTON,
                })}
              </span>
            </>
          )}
        </Button>
      </form>

      {/* Navigation to Login */}
      <p className="text-center text-xs text-gray-500">
        {translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.HAVE_ACCOUNT, {
          defaultValue: REGISTER_PAGE_CONSTANTS.NAVIGATION.LOGIN_PROMPT,
        })}{' '}
        <Link
          to={REGISTER_PAGE_CONSTANTS.NAVIGATION.LOGIN_PATH}
          className="text-[#155DFC] hover:text-[#0D4ECC] font-semibold hover:underline transition-colors"
        >
          {translateAuth(REGISTER_PAGE_CONSTANTS.I18N_KEYS.SIGN_IN_LINK, {
            defaultValue: REGISTER_PAGE_CONSTANTS.NAVIGATION.LOGIN_LINK,
          })}
        </Link>
      </p>
    </AuthLayout>
  );
}

export default RegisterPage;
