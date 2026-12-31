import { useState, useEffect, lazy, Suspense, useTransition } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Settings, Globe, Calendar } from 'lucide-react';
import { useThemeStore } from '@/store/useThemeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { getSettingsApi } from '@/services/settingsService';
import { SUPPORTED_CURRENCIES } from '@/utils/currency';
import type { SettingsTab } from '@/types/settings';
import SettingsTabSkeleton from '@/components/settings/SettingsTabSkeleton';
import OrganizationTabPanel from '@/components/settings/OrganizationTabPanel';
import {
  VALID_SETTINGS_TABS,
  DEFAULT_SETTINGS_TAB,
  SETTINGS_PAGE_CONSTANTS,
  SETTINGS_TABS,
} from './constants/SettingsPage.constants';
import { cn } from '@/lib/utils';

export type { SettingsTab };

// Code-split tab panel components loaded on demand
const AppearanceTabPanel = lazy(() => import('@/components/settings/AppearanceTabPanel'));
const LanguageTabPanel = lazy(() => import('@/components/settings/LanguageTabPanel'));
const CurrencyTabPanel = lazy(() => import('@/components/settings/CurrencyTabPanel'));
const DateFormatTabPanel = lazy(() => import('@/components/settings/DateFormatTabPanel'));
const SecurityTabPanel = lazy(() => import('@/components/settings/SecurityTabPanel'));
const ChangePasswordCard = lazy(() => import('@/components/settings/ChangePasswordCard'));

/**
 * @description: Main Settings management page for AssetOps application
 * Provides segmented tab navigation for Appearance, Language, Currency, Date Format, and Security,
 * with a persistent live Organization overview section displayed on the side.
 * @returns {JSX.Element} Settings page component
 */
export function SettingsPage() {
  const { t: translateSettings } = useTranslation(SETTINGS_PAGE_CONSTANTS.I18N_NAMESPACE);
  const [searchParams, setSearchParams] = useSearchParams();

  const paramTab = searchParams.get(SETTINGS_PAGE_CONSTANTS.SEARCH_PARAM_KEY) as SettingsTab | null;

  const [activeTab, setActiveTab] = useState<SettingsTab>(() => {
    if (paramTab && VALID_SETTINGS_TABS.includes(paramTab)) {
      return paramTab;
    }
    return DEFAULT_SETTINGS_TAB;
  });

  useEffect(() => {
    if (paramTab && VALID_SETTINGS_TABS.includes(paramTab)) {
      setActiveTab(paramTab);
    } else if (paramTab === SETTINGS_PAGE_CONSTANTS.LEGACY_ORGANIZATION_TAB) {
      // If legacy tab is requested, default main panel to appearance while organization is live on the side
      setActiveTab(DEFAULT_SETTINGS_TAB);
    } else {
      setActiveTab(DEFAULT_SETTINGS_TAB);
    }
  }, [paramTab]);

  const language = useThemeStore((state) => state.language);
  const currency = useThemeStore((state) => state.currency);
  const dateFormat = useThemeStore((state) => state.dateFormat);
  const hydratePreferences = useThemeStore((state) => state.hydratePreferences);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);
  const setSessionTimeoutDuration = useAuthStore((state) => state.setSessionTimeoutDuration);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!isAuthenticated || !accessToken) return;
    let active = true;
    void getSettingsApi()
      .then((settings) => {
        if (!active) return;
        hydratePreferences(settings);
        setSessionTimeoutDuration(settings.sessionTimeoutMinutes * 60 * 1000);
      })
      .catch(() => {
        // Keep current in-memory preferences if background sync fails
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated, accessToken, hydratePreferences, setSessionTimeoutDuration]);

  /**
   * @description: Change active settings tab and sync current tab selection with URL search parameters
   * @param {SettingsTab} newTab - Target settings tab
   * @returns {void}
   */
  const handleTabChange = (newTab: SettingsTab) => {
    startTransition(() => {
      setActiveTab(newTab);
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set(SETTINGS_PAGE_CONSTANTS.SEARCH_PARAM_KEY, newTab);
      setSearchParams(nextParams, { replace: true, preventScrollReset: true });
    });
  };

  return (
    <div className="flex-1 p-5 sm:p-7 space-y-6 max-w-[1400px] w-full mx-auto animate-in fade-in duration-200 text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200/80 dark:border-slate-800">
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2.5 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary shadow-xs shrink-0 mt-0.5 sm:mt-0">
            <Settings className="size-6 sm:size-7" />
          </div>
          <div className="space-y-0.5 text-left">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {translateSettings(SETTINGS_PAGE_CONSTANTS.I18N.TITLE)}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              {translateSettings(SETTINGS_PAGE_CONSTANTS.I18N.DESCRIPTION)}
            </p>
          </div>
        </div>

        {/* Quick Active Preferences Pill */}
        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
            <Globe className="size-3.5 text-primary" />
            <span className="uppercase font-mono">{language}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
            <span className="font-mono font-bold">{SUPPORTED_CURRENCIES[currency].symbol}</span>
            <span>{currency}</span>
          </span>
          <span
            data-testid={SETTINGS_PAGE_CONSTANTS.TEST_IDS.DATE_FORMAT_QUICK_PILL}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60"
          >
            <Calendar className="size-3.5 text-primary" />
            <span className="font-mono text-xs">{dateFormat}</span>
          </span>
        </div>
      </div>

      {/* Main Settings Layout: Left Sidebar Navigation + Right Active Section Panel */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Sidebar: Section Navigation Tabs */}
        <aside className="w-full lg:w-64 xl:w-72 shrink-0 lg:sticky lg:top-6">
          <div
            role="tablist"
            aria-label={translateSettings(SETTINGS_PAGE_CONSTANTS.I18N.TITLE)}
            className="flex flex-row lg:flex-col gap-1 p-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-x-auto lg:overflow-visible scrollbar-none"
          >
            {SETTINGS_TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  id={SETTINGS_PAGE_CONSTANTS.TEST_IDS.TAB_ELEMENT(tab.id)}
                  aria-controls={SETTINGS_PAGE_CONSTANTS.TEST_IDS.PANEL_ELEMENT(tab.id)}
                  aria-selected={isSelected}
                  data-testid={SETTINGS_PAGE_CONSTANTS.TEST_IDS.TAB(tab.id)}
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    'relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-150 cursor-pointer select-none shrink-0 lg:w-full text-left',
                    isSelected
                      ? 'bg-primary/10 dark:bg-primary/20 text-primary font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60',
                  )}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:block absolute left-1.5 top-2 bottom-2 w-1 rounded-full bg-primary"
                    />
                  )}
                  <Icon
                    className={cn(
                      'size-4 shrink-0 transition-colors lg:ml-1',
                      isSelected ? 'text-primary' : 'text-slate-400 dark:text-slate-500',
                    )}
                  />
                  <span className="truncate">
                    {translateSettings(tab.labelKey, { defaultValue: tab.defaultLabel })}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Panel: Active Tab Content */}
        <div className="flex-1 min-w-0 w-full">
          <div className={cn('w-full transition-opacity duration-150', isPending && 'opacity-65')}>
            <Suspense fallback={<SettingsTabSkeleton />}>
              {activeTab === 'appearance' && <AppearanceTabPanel />}
              {activeTab === 'language' && <LanguageTabPanel />}
              {activeTab === 'currency' && <CurrencyTabPanel />}
              {activeTab === 'dateFormat' && <DateFormatTabPanel />}
              {activeTab === 'security' && <SecurityTabPanel />}
              {activeTab === 'changePassword' && <ChangePasswordCard />}
            </Suspense>
          </div>
        </div>
      </div>

      {/* Bottom Section: Organization Preferences */}
      <div className="w-full pt-2">
        <OrganizationTabPanel />
      </div>
    </div>
  );
}

export default SettingsPage;
