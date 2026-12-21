import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  LogOut,
  Mail,
  Fingerprint,
  CheckCircle2,
  ChevronDown,
  Sparkles,
  Palette,
  Check,
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useThemeStore } from '@/store/useThemeStore';
import { THEME_COLORS } from '@/constant/theme';
import {
  USER_DROPDOWN_ROLES,
  USER_DROPDOWN_CONSTANTS,
} from '@/components/common/constants/UserDropdown.constants';

/**
 * @description: Renders user profile menu trigger with avatar, role badge, permissions summary, and sign out button
 * @returns {React.ReactElement | null} React user dropdown component or null if not authenticated
 */
export default function UserDropdown() {
  const { t: translateAuth } = useTranslation(USER_DROPDOWN_CONSTANTS.TRANSLATION_NAMESPACES.AUTH);
  const { t: translateSettings } = useTranslation(
    USER_DROPDOWN_CONSTANTS.TRANSLATION_NAMESPACES.SETTING,
  );
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const themeColor = useThemeStore((state) => state.themeColor);
  const setThemeColor = useThemeStore((state) => state.setThemeColor);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!user) return null;

  /**
   * @description: Clears authentication state and redirects user to login screen
   * @returns {void}
   */
  const handleLogout = () => {
    setIsOpen(false);
    void logout().then(() => {
      toast.success(translateAuth(USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.SIGNED_OUT));
      void navigate(USER_DROPDOWN_CONSTANTS.ROUTES.LOGIN);
    });
  };

  /**
   * @description: Returns role presentation styles, descriptions, and accessible feature modules
   * @returns {object} Role configuration object containing title, color classes, icon, and permissions list
   */
  const getRoleConfig = () => {
    const config = USER_DROPDOWN_ROLES[user.role];
    return {
      title: translateAuth(config.titleKey, { defaultValue: config.defaultTitle }),
      color: config.color,
      badgeGradient: config.badgeGradient,
      icon: config.icon,
      description: translateAuth(config.descKey, { defaultValue: config.defaultDesc }),
      modules: config.moduleKeys.map((key) => translateSettings(key)),
    };
  };

  const roleConfig = getRoleConfig();
  const RoleIcon = roleConfig.icon;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Avatar Trigger Button */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen((previousOpen) => !previousOpen)}
        className="flex items-center gap-3 p-1.5 rounded-xl hover:bg-muted/60 transition-all cursor-pointer group text-left focus:outline-hidden focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-controls="user-dropdown-menu"
        aria-label={USER_DROPDOWN_CONSTANTS.LABELS.MENU_ARIA}
      >
        <div className="text-right hidden sm:block">
          <div className="text-sm font-semibold leading-tight text-foreground group-hover:text-primary transition-colors">
            {user.name}
          </div>
          <div className="mt-0.5">
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.2 rounded-full border ${roleConfig.color}`}
            >
              <RoleIcon className="size-2.5" />
              {user.role}
            </span>
          </div>
        </div>

        <div className="relative">
          <div className="size-9 rounded-full bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center border border-border ring-2 ring-primary/15 group-hover:ring-primary transition-all shadow-xs shrink-0 select-none">
            {user.name
              ? user.name.trim().charAt(0).toUpperCase()
              : USER_DROPDOWN_CONSTANTS.LABELS.FALLBACK_INITIAL}
          </div>
          <span className="absolute bottom-0 right-0 size-2.5 bg-emerald-500 border-2 border-background rounded-full" />
        </div>

        <ChevronDown
          className={`size-3.5 text-muted-foreground group-hover:text-foreground transition-transform duration-200 hidden sm:block ${
            isOpen ? 'rotate-180 text-foreground' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          id="user-dropdown-menu"
          role="menu"
          aria-label={USER_DROPDOWN_CONSTANTS.LABELS.MENU_ARIA}
          className="absolute right-0 mt-2 w-80 sm:w-88 bg-background border border-border rounded-2xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-left"
        >
          {/* Header with Avatar & Details */}
          <div className="p-4 bg-muted/30 border-b border-border">
            <div className="flex items-start gap-3">
              <div className="relative shrink-0">
                <div className="size-12 rounded-xl bg-primary text-primary-foreground font-bold text-lg flex items-center justify-center border border-border shadow-sm select-none">
                  {user.name
                    ? user.name.trim().charAt(0).toUpperCase()
                    : USER_DROPDOWN_CONSTANTS.LABELS.FALLBACK_INITIAL}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 size-3 bg-emerald-500 border-2 border-background rounded-full" />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-foreground truncate">{user.name}</h3>
                <p className="text-xs text-muted-foreground truncate flex items-center gap-1 mt-0.5">
                  <Mail className="size-3 shrink-0" />
                  <span className="truncate">{user.email}</span>
                </p>
                <div className="mt-1.5">
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full border ${roleConfig.color}`}
                  >
                    <RoleIcon className="size-3" />
                    {roleConfig.title}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* User Details Section */}
          <div className="p-3.5 space-y-2.5 text-xs bg-background">
            <div className="flex items-center justify-between text-muted-foreground py-0.5">
              <span className="flex items-center gap-1.5">
                <Fingerprint className="size-3.5" /> {USER_DROPDOWN_CONSTANTS.LABELS.USER_ID}
              </span>
              <span className="font-mono text-foreground font-medium text-[11px] bg-muted/60 px-1.5 py-0.5 rounded">
                {user.id}
              </span>
            </div>

            <div className="flex items-center justify-between text-muted-foreground py-0.5">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="size-3.5 text-emerald-500" />{' '}
                {USER_DROPDOWN_CONSTANTS.LABELS.ACCOUNT_STATUS}
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                {USER_DROPDOWN_CONSTANTS.LABELS.ACTIVE}
              </span>
            </div>

            {/* Modules / Permissions */}
            <div className="pt-1">
              <span className="text-muted-foreground font-medium flex items-center gap-1 mb-1.5">
                <Sparkles className="size-3 text-amber-500" />{' '}
                {USER_DROPDOWN_CONSTANTS.LABELS.ROLE_PERMISSIONS} ({roleConfig.modules.length}):
              </span>
              <div className="flex flex-wrap gap-1">
                {roleConfig.modules.map((moduleName) => (
                  <span
                    key={moduleName}
                    className="px-2 py-0.5 bg-muted/60 text-foreground text-[10.5px] rounded-md font-medium border border-border/50"
                  >
                    {moduleName}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Theme Color Selector */}
          <div className="border-t border-border p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-foreground">
              <Palette className="size-4 text-primary" />
              <span>{translateAuth(USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.COLOR_THEME)}</span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {THEME_COLORS.map((option) => {
                const isSelected = themeColor === option.value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setThemeColor(option.value)}
                    title={option.label}
                    aria-label={USER_DROPDOWN_CONSTANTS.LABELS.THEME_COLOR_ARIA(option.label)}
                    aria-pressed={isSelected}
                    className="flex flex-col items-center gap-1.5 rounded-lg p-2
            transition-colors hover:bg-muted cursor-pointer
            focus-visible:outline-none focus-visible:ring-2
            focus-visible:ring-ring"
                  >
                    <span
                      className="flex size-8 items-center justify-center rounded-full
              border border-border/60 shadow-sm"
                      style={{ backgroundColor: option.color }}
                    >
                      {isSelected && <Check className="size-4 text-white" />}
                    </span>

                    <span className="text-[10px] font-medium text-muted-foreground">
                      {option.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions: Login & Logout Buttons */}
          <div className="p-2 bg-muted/20 border-t border-border space-y-1">
            {user.role === USER_DROPDOWN_CONSTANTS.ROLES.EMPLOYEE && (
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  void navigate(USER_DROPDOWN_CONSTANTS.ROUTES.EMPLOYEE_PROFILE);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-foreground hover:bg-muted rounded-lg transition-colors cursor-pointer text-left focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
              >
                <RoleIcon className="size-4 text-primary" />
                <span>{USER_DROPDOWN_CONSTANTS.LABELS.MY_PROFILE}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 rounded-lg transition-colors cursor-pointer text-left focus-visible:ring-2 focus-visible:ring-destructive focus-visible:outline-none"
            >
              <LogOut className="size-4" />
              <span>{translateAuth(USER_DROPDOWN_CONSTANTS.TRANSLATION_KEYS.SIGN_OUT)}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
