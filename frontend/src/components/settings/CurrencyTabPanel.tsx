import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Coins, Check, DollarSign, Pencil, X } from 'lucide-react';
import { SupportedCurrency, useThemeStore } from '@/store/useThemeStore';
import {
  CURRENCY_OPTIONS,
  CURRENCY_TAB_PANEL_CONSTANTS,
} from '@/components/settings/constants/CurrencyTabPanel.constants';
import SettingsSectionHeader from '@/components/settings/SettingsSectionHeader';
import SettingsInfoCallout from '@/components/settings/SettingsInfoCallout';
import { extractApiErrorMessage } from '@/services/apiClient';
import { updateSettingsApi } from '@/services/settingsService';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

/**
 * @description: Tab panel for configuring application-wide display currency and dynamic valuation
 * @returns {JSX.Element} Currency settings panel
 */
export const CurrencyTabPanel: React.FC = () => {
  const { t: translateSettings } = useTranslation(CURRENCY_TAB_PANEL_CONSTANTS.I18N_NAMESPACE);
  const currency = useThemeStore((state) => state.currency);
  const setCurrency = useThemeStore((state) => state.setCurrency);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [draftCurrency, setDraftCurrency] = useState<SupportedCurrency>(currency);

  useEffect(() => {
    if (!isEditing) {
      setDraftCurrency(currency);
    }
  }, [currency, isEditing]);

  /**
   * @description: Enter edit mode and initialize draft currency with the current persisted value
   * @returns {void}
   */
  const handleEdit = () => {
    setDraftCurrency(currency);
    setIsEditing(true);
  };

  /**
   * @description: Discard unsaved currency changes and exit edit mode
   * @returns {void}
   */
  const handleCancel = () => {
    setDraftCurrency(currency);
    setIsEditing(false);
  };

  /**
   * @description: Persist the selected draft currency if changed, notify the user, and exit edit mode
   * @returns {void}
   */
  const handleSave = async () => {
    if (draftCurrency === currency) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateSettingsApi({ currency: draftCurrency });
      setCurrency(updated.currency);
      setIsEditing(false);
      toast.success(
        translateSettings(CURRENCY_TAB_PANEL_CONSTANTS.I18N.CHANGED_TOAST, {
          defaultValue: CURRENCY_TAB_PANEL_CONSTANTS.DEFAULTS.CHANGED_TOAST,
        }),
      );
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to update currency setting.'));
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * @description: Handle keyboard navigation (arrow keys) across currency selection buttons
   * @param {React.KeyboardEvent} event - Keyboard navigation event
   * @param {number} currentIndex - Current focused button index
   * @returns {void}
   */
  const handleKeyDown = (event: React.KeyboardEvent, currentIndex: number) => {
    if (!isEditing) return;
    const { ARROW_RIGHT, ARROW_DOWN, ARROW_LEFT, ARROW_UP } =
      CURRENCY_TAB_PANEL_CONSTANTS.KEYBOARD_KEYS;

    if (event.key === ARROW_RIGHT || event.key === ARROW_DOWN) {
      event.preventDefault();
      const nextIndex = (currentIndex + 1) % CURRENCY_OPTIONS.length;
      setDraftCurrency(CURRENCY_OPTIONS[nextIndex].code);
      const nextButton = document.querySelector<HTMLButtonElement>(
        `[data-testid="${CURRENCY_TAB_PANEL_CONSTANTS.TEST_IDS.OPTION(CURRENCY_OPTIONS[nextIndex].code)}"]`,
      );
      nextButton?.focus();
    } else if (event.key === ARROW_LEFT || event.key === ARROW_UP) {
      event.preventDefault();
      const previousIndex = (currentIndex - 1 + CURRENCY_OPTIONS.length) % CURRENCY_OPTIONS.length;
      setDraftCurrency(CURRENCY_OPTIONS[previousIndex].code);
      const previousButton = document.querySelector<HTMLButtonElement>(
        `[data-testid="${CURRENCY_TAB_PANEL_CONSTANTS.TEST_IDS.OPTION(CURRENCY_OPTIONS[previousIndex].code)}"]`,
      );
      previousButton?.focus();
    }
  };

  const activeCurrency = isEditing ? draftCurrency : currency;

  return (
    <div
      id={CURRENCY_TAB_PANEL_CONSTANTS.PANEL_ID}
      role="tabpanel"
      aria-labelledby={CURRENCY_TAB_PANEL_CONSTANTS.TAB_ID}
      className="animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      <div
        data-testid={CURRENCY_TAB_PANEL_CONSTANTS.TEST_ID}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-5 w-full lg:min-h-[380px]"
      >
        <SettingsSectionHeader
          icon={Coins}
          title={translateSettings(CURRENCY_TAB_PANEL_CONSTANTS.I18N.TITLE, {
            defaultValue: CURRENCY_TAB_PANEL_CONSTANTS.DEFAULTS.TITLE,
          })}
          description={translateSettings(CURRENCY_TAB_PANEL_CONSTANTS.I18N.DESCRIPTION, {
            defaultValue: CURRENCY_TAB_PANEL_CONSTANTS.DEFAULTS.DESCRIPTION,
          })}
          badge={
            !isEditing ? (
              <button
                type="button"
                data-testid={CURRENCY_TAB_PANEL_CONSTANTS.TEST_IDS.EDIT_BUTTON}
                onClick={handleEdit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
              >
                <Pencil className="size-3.5" />
                <span>
                  {translateSettings(CURRENCY_TAB_PANEL_CONSTANTS.I18N.EDIT, {
                    defaultValue: CURRENCY_TAB_PANEL_CONSTANTS.DEFAULTS.EDIT,
                  })}
                </span>
              </button>
            ) : null
          }
        />

        {/* Currency Selection Grid */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
          role="radiogroup"
          aria-label={translateSettings(CURRENCY_TAB_PANEL_CONSTANTS.I18N.TITLE, {
            defaultValue: CURRENCY_TAB_PANEL_CONSTANTS.DEFAULTS.TITLE,
          })}
        >
          {CURRENCY_OPTIONS.map((option, index) => {
            const isSelected = activeCurrency === option.code;
            return (
              <button
                key={option.code}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={!isEditing}
                tabIndex={isSelected ? 0 : -1}
                data-testid={CURRENCY_TAB_PANEL_CONSTANTS.TEST_IDS.OPTION(option.code)}
                onClick={() => isEditing && setDraftCurrency(option.code)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={cn(
                  'flex flex-col items-start justify-between p-4.5 rounded-xl border text-left transition-all relative min-h-[105px] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                  isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-70',
                  isSelected
                    ? 'border-primary bg-primary/5 dark:bg-primary/10 text-primary ring-1 ring-primary'
                    : isEditing
                      ? 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400',
                )}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold font-mono">{option.symbol}</span>
                    <span className="text-sm font-bold tracking-tight">
                      {translateSettings(option.labelKey, {
                        defaultValue: option.defaultLabel,
                      })}
                    </span>
                  </div>
                  {isSelected && (
                    <div className="size-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                      <Check className="size-3 stroke-[3]" />
                    </div>
                  )}
                </div>
                <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono uppercase font-semibold">
                  {option.code}
                </span>
              </button>
            );
          })}
        </div>

        {/* Save / Cancel Footer when Editing, or Information Note */}
        {isEditing ? (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 min-h-[56px]">
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Select a currency above and save to update all valuations.
            </span>
            <div className="flex items-center gap-2.5 ml-auto shrink-0">
              <button
                type="button"
                disabled={isSaving}
                data-testid={CURRENCY_TAB_PANEL_CONSTANTS.TEST_IDS.CANCEL_BUTTON}
                onClick={handleCancel}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="size-3.5" />
                <span>
                  {translateSettings(CURRENCY_TAB_PANEL_CONSTANTS.I18N.CANCEL, {
                    defaultValue: CURRENCY_TAB_PANEL_CONSTANTS.DEFAULTS.CANCEL,
                  })}
                </span>
              </button>
              <button
                type="button"
                disabled={isSaving}
                data-testid={CURRENCY_TAB_PANEL_CONSTANTS.TEST_IDS.SAVE_BUTTON}
                onClick={() => void handleSave()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check className="size-3.5" />
                <span>
                  {translateSettings(CURRENCY_TAB_PANEL_CONSTANTS.I18N.SAVE, {
                    defaultValue: CURRENCY_TAB_PANEL_CONSTANTS.DEFAULTS.SAVE,
                  })}
                </span>
              </button>
            </div>
          </div>
        ) : (
          <SettingsInfoCallout icon={DollarSign} title={CURRENCY_TAB_PANEL_CONSTANTS.CALLOUT.TITLE}>
            <p>{CURRENCY_TAB_PANEL_CONSTANTS.CALLOUT.DESCRIPTION}</p>
          </SettingsInfoCallout>
        )}
      </div>
    </div>
  );
};

export default CurrencyTabPanel;
