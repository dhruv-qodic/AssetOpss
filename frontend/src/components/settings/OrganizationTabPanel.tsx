import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Building,
  Sparkles,
  Coins,
  Calendar,
  Languages,
  Palette,
  Clock,
  Globe,
  CheckCircle2,
  Sun,
  Moon,
  Laptop,
} from 'lucide-react';
import { useThemeStore } from '@/store/useThemeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { SUPPORTED_CURRENCIES } from '@/utils/currency';
import { SUPPORTED_DATE_FORMATS, formatDate } from '@/utils/date';
import { THEME_COLORS } from '@/constant/theme';
import { LANGUAGE_OPTIONS } from '@/components/settings/constants/LanguageTabPanel.constants';
import { ORGANIZATION_TAB_PANEL_CONSTANTS } from '@/components/settings/constants/OrganizationTabPanel.constants';
import SettingsSectionHeader from '@/components/settings/SettingsSectionHeader';

/**
 * @description: Organization side panel displaying live workspace standards, organization defaults,
 * and real-time reflections of all active settings preferences.
 * @returns {JSX.Element} Organization settings panel
 */
export const OrganizationTabPanel: React.FC = () => {
  const { t: translateSettings } = useTranslation(ORGANIZATION_TAB_PANEL_CONSTANTS.I18N_NAMESPACE);
  const currency = useThemeStore((state) => state.currency);
  const dateFormat = useThemeStore((state) => state.dateFormat);
  const language = useThemeStore((state) => state.language);
  const theme = useThemeStore((state) => state.theme);
  const themeColor = useThemeStore((state) => state.themeColor);
  const sessionTimeoutDuration = useAuthStore((state) => state.sessionTimeoutDuration);

  const timeoutMinutes = Math.round(
    sessionTimeoutDuration / ORGANIZATION_TAB_PANEL_CONSTANTS.TIME_CONVERSION.MS_PER_MINUTE,
  );
  const activeColor = THEME_COLORS.find((color) => color.value === themeColor) || THEME_COLORS[1];
  const activeLangOption = LANGUAGE_OPTIONS.find((langOption) => langOption.code === language);
  const today = new Date();

  const ThemeIcon =
    theme === ORGANIZATION_TAB_PANEL_CONSTANTS.THEME_VALUES.DARK
      ? Moon
      : theme === ORGANIZATION_TAB_PANEL_CONSTANTS.THEME_VALUES.LIGHT
        ? Sun
        : Laptop;

  return (
    <div
      id={ORGANIZATION_TAB_PANEL_CONSTANTS.PANEL_ID}
      data-testid={ORGANIZATION_TAB_PANEL_CONSTANTS.TEST_IDS.SECTION}
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-xs space-y-6 w-full animate-in fade-in duration-200"
    >
      {/* Section Header with Live Sync Pill */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800/80">
        <SettingsSectionHeader
          icon={Building}
          title={translateSettings(ORGANIZATION_TAB_PANEL_CONSTANTS.I18N.TITLE)}
          description={translateSettings(ORGANIZATION_TAB_PANEL_CONSTANTS.I18N.DESCRIPTION)}
          className="border-b-0 pb-0"
          badge={
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/40 shrink-0">
              <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{ORGANIZATION_TAB_PANEL_CONSTANTS.BADGE.LIVE_SYNC}</span>
            </div>
          }
        />

        {/* Organization Enterprise Identity Pill */}
        <div className="px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
              <Building className="size-4" />
            </div>
            <div className="min-w-0 text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                  {ORGANIZATION_TAB_PANEL_CONSTANTS.WORKSPACE.TITLE}
                </span>
                <Sparkles className="size-3 text-primary shrink-0" />
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                {ORGANIZATION_TAB_PANEL_CONSTANTS.WORKSPACE.CODE}
              </p>
            </div>
          </div>
          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 font-bold border border-emerald-200/50 dark:border-emerald-800/40 shrink-0">
            {ORGANIZATION_TAB_PANEL_CONSTANTS.BADGE.VERIFIED}
          </span>
        </div>
      </div>

      {/* Live Preferences Grid (3 columns on desktop for balanced bottom layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-left">
        {/* Default Currency */}
        <div className="p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/50 space-y-2.5 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <span className="size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Coins className="size-3.5" />
              </span>
              <span>{translateSettings(ORGANIZATION_TAB_PANEL_CONSTANTS.I18N.CURRENCY_LABEL)}</span>
            </div>
            <span className="font-mono text-[11px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md">
              {SUPPORTED_CURRENCIES[currency].symbol}
            </span>
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {translateSettings(
                `organization.currency${currency.charAt(0).toUpperCase()}${currency.slice(1).toLowerCase()}`,
                {
                  defaultValue: `${currency} (${SUPPORTED_CURRENCIES[currency].symbol})`,
                },
              )}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
              {SUPPORTED_CURRENCIES[currency].flag}{' '}
              {ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.CURRENCY.VALUATION_STANDARD}
            </p>
          </div>
        </div>

        {/* Date Format */}
        <div className="p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/50 space-y-2.5 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <span className="size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Calendar className="size-3.5" />
              </span>
              <span>
                {translateSettings(ORGANIZATION_TAB_PANEL_CONSTANTS.I18N.DATE_FORMAT_LABEL)}
              </span>
            </div>
            <span className="font-mono text-[10px] font-semibold text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 px-2 py-0.5 rounded-md border border-slate-200/70 dark:border-slate-700/60">
              {ORGANIZATION_TAB_PANEL_CONSTANTS.BADGE.LIVE}
            </span>
          </div>
          <div className="space-y-0.5">
            <p
              data-testid={ORGANIZATION_TAB_PANEL_CONSTANTS.TEST_IDS.DATE_FORMAT_VALUE}
              className="text-sm font-bold text-slate-800 dark:text-slate-100"
            >
              {dateFormat} ({SUPPORTED_DATE_FORMATS[dateFormat].description})
            </p>
            <p className="text-[11px] text-primary font-mono font-medium truncate">
              {ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.DATE_FORMAT.SAMPLE_PREFIX}{' '}
              {formatDate(
                today,
                ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.DATE_FORMAT.DELIMITER,
                dateFormat,
              )}
            </p>
          </div>
        </div>

        {/* Display Language */}
        <div className="p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/50 space-y-2.5 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <span className="size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Languages className="size-3.5" />
              </span>
              <span>{ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.LANGUAGE.TITLE}</span>
            </div>
            <span className="font-mono text-[10px] font-bold text-slate-600 dark:text-slate-300 uppercase bg-slate-200/70 dark:bg-slate-700/60 px-2 py-0.5 rounded-md">
              {language}
            </span>
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {activeLangOption
                ? translateSettings(activeLangOption.labelKey, {
                    defaultValue: activeLangOption.defaultLabel,
                  })
                : language}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              {ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.LANGUAGE.SUBTITLE}
            </p>
          </div>
        </div>

        {/* Theme & Accent */}
        <div className="p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/50 space-y-2.5 transition-colors">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              <span className="size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Palette className="size-3.5" />
              </span>
              <span>{ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.THEME.TITLE}</span>
            </div>
            <span
              className="size-3.5 rounded-full shrink-0 border border-white dark:border-slate-900 shadow-xs"
              style={{ backgroundColor: activeColor.color }}
              title={activeColor.label}
            />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <ThemeIcon className="size-4 text-slate-500 dark:text-slate-400" />
              <p className="text-sm font-bold text-slate-800 dark:text-slate-100 capitalize">
                {theme} {ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.THEME.MODE_SUFFIX}
              </p>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              {ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.THEME.ACCENT_LABEL}{' '}
              <strong className="text-slate-600 dark:text-slate-300 font-semibold">
                {activeColor.label}
              </strong>
            </p>
          </div>
        </div>

        {/* System Timezone */}
        <div className="p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/50 space-y-2.5 transition-colors">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <span className="size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Globe className="size-3.5" />
            </span>
            <span>{translateSettings(ORGANIZATION_TAB_PANEL_CONSTANTS.I18N.TIMEZONE_LABEL)}</span>
          </div>
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {translateSettings(ORGANIZATION_TAB_PANEL_CONSTANTS.I18N.TIMEZONE_VALUE)}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
              {ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.TIMEZONE.SUBTITLE}
            </p>
          </div>
        </div>

        {/* Session Inactivity Timeout */}
        <div className="p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/50 space-y-2.5 transition-colors">
          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            <span className="size-6 rounded-md bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Clock className="size-3.5" />
            </span>
            <span>{ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.SESSION.TITLE}</span>
          </div>
          <div className="space-y-0.5">
            <p
              data-testid={ORGANIZATION_TAB_PANEL_CONSTANTS.TEST_IDS.SESSION_TIMEOUT_VALUE}
              className="text-sm font-bold text-slate-800 dark:text-slate-100"
            >
              {timeoutMinutes} {ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.SESSION.UNIT}
            </p>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              {ORGANIZATION_TAB_PANEL_CONSTANTS.PREFERENCES.SESSION.SUBTITLE}
            </p>
          </div>
        </div>
      </div>

      {/* Real-time synchronization notice */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
        <span className="flex items-center gap-1.5 text-left">
          <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
          <span className="text-[11px]">{ORGANIZATION_TAB_PANEL_CONSTANTS.FOOTER.NOTICE}</span>
        </span>
        <span className="font-mono text-[10px] text-slate-400 shrink-0 ml-2">
          {ORGANIZATION_TAB_PANEL_CONSTANTS.FOOTER.VERSION}
        </span>
      </div>
    </div>
  );
};

export default OrganizationTabPanel;
