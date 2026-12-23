import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Languages, Check, Pencil, X } from 'lucide-react';
import { useThemeStore, type SupportedLanguage } from '@/store/useThemeStore';
import {
  LANGUAGE_OPTIONS,
  LANGUAGE_TAB_PANEL_CONSTANTS,
} from '@/components/settings/constants/LanguageTabPanel.constants';
import SettingsSectionHeader from '@/components/settings/SettingsSectionHeader';
import { extractApiErrorMessage } from '@/services/apiClient';
import { updateSettingsApi } from '@/services/settingsService';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

/**
 * @description: Tab panel for configuring application display language
 * @returns {JSX.Element} Language settings panel
 */
export const LanguageTabPanel: React.FC = () => {
  const { t: translateSettings } = useTranslation(LANGUAGE_TAB_PANEL_CONSTANTS.I18N_NAMESPACE);
  const language = useThemeStore((state) => state.language);
  const setLanguage = useThemeStore((state) => state.setLanguage);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [draftLanguage, setDraftLanguage] = useState<SupportedLanguage>(language);

  useEffect(() => {
    if (!isEditing) {
      setDraftLanguage(language);
    }
  }, [language, isEditing]);

  /**
   * @description: Enter edit mode and initialize draft language with the current persisted value
   * @returns {void}
   */
  const handleEdit = () => {
    setDraftLanguage(language);
    setIsEditing(true);
  };

  /**
   * @description: Discard unsaved language changes and exit edit mode
   * @returns {void}
   */
  const handleCancel = () => {
    setDraftLanguage(language);
    setIsEditing(false);
  };

  /**
   * @description: Persist the selected draft language if changed, notify the user, and exit edit mode
   * @returns {void}
   */
  const handleSave = async () => {
    const hasChanged = draftLanguage !== language;
    if (!hasChanged) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateSettingsApi({ language: draftLanguage });
      setLanguage(updated.language);
      setIsEditing(false);
      toast.success(translateSettings(LANGUAGE_TAB_PANEL_CONSTANTS.I18N.CHANGED_TOAST));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to update language setting.'));
    } finally {
      setIsSaving(false);
    }
  };

  const activeLanguage = isEditing ? draftLanguage : language;

  return (
    <div
      id={LANGUAGE_TAB_PANEL_CONSTANTS.PANEL_ID}
      role="tabpanel"
      aria-labelledby={LANGUAGE_TAB_PANEL_CONSTANTS.TAB_ID}
      className="animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      <div
        data-testid={LANGUAGE_TAB_PANEL_CONSTANTS.TEST_ID}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-5 w-full lg:min-h-[380px]"
      >
        <SettingsSectionHeader
          icon={Languages}
          title={translateSettings(LANGUAGE_TAB_PANEL_CONSTANTS.I18N.TITLE)}
          description={translateSettings(LANGUAGE_TAB_PANEL_CONSTANTS.I18N.DESCRIPTION)}
          badge={
            !isEditing ? (
              <button
                type="button"
                data-testid={LANGUAGE_TAB_PANEL_CONSTANTS.TEST_IDS.EDIT_BUTTON}
                onClick={handleEdit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
              >
                <Pencil className="size-3.5" />
                <span>
                  {translateSettings(LANGUAGE_TAB_PANEL_CONSTANTS.I18N.EDIT, {
                    defaultValue: LANGUAGE_TAB_PANEL_CONSTANTS.DEFAULTS.EDIT,
                  })}
                </span>
              </button>
            ) : null
          }
        />

        {/* Language Selection Radio Buttons */}
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-3.5"
          role="radiogroup"
          aria-label={translateSettings(LANGUAGE_TAB_PANEL_CONSTANTS.I18N.TITLE)}
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = activeLanguage === option.code;
            const optionLabel = translateSettings(option.labelKey, {
              defaultValue: option.defaultLabel,
            });
            return (
              <label
                key={option.code}
                className={cn(
                  'flex flex-col items-start justify-between p-4.5 rounded-xl border text-left transition-all relative min-h-[100px] focus-within:ring-2 focus-within:ring-primary',
                  isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-70',
                  isSelected
                    ? 'border-primary bg-primary/5 dark:bg-primary/10 text-primary ring-1 ring-primary'
                    : isEditing
                      ? 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400',
                )}
              >
                <div className="flex items-center justify-between w-full gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="radio"
                      name="display-language"
                      value={option.code}
                      checked={isSelected}
                      disabled={!isEditing}
                      aria-label={optionLabel}
                      data-testid={LANGUAGE_TAB_PANEL_CONSTANTS.TEST_IDS.OPTION(option.code)}
                      onChange={() => setDraftLanguage(option.code)}
                      className="size-4 accent-primary shrink-0 cursor-pointer disabled:cursor-not-allowed"
                    />
                    <span className="text-sm font-bold tracking-tight truncate">{optionLabel}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between w-full mt-auto pt-2">
                  <span className="text-[11px] text-slate-400 dark:text-slate-500 font-mono uppercase font-semibold">
                    {option.code}
                  </span>
                  {isSelected && (
                    <span className="text-[11px] font-medium text-primary">
                      {translateSettings(LANGUAGE_TAB_PANEL_CONSTANTS.I18N.ACTIVE_LANGUAGE, {
                        defaultValue: LANGUAGE_TAB_PANEL_CONSTANTS.DEFAULTS.ACTIVE_LANGUAGE,
                      })}
                    </span>
                  )}
                </div>
              </label>
            );
          })}
        </div>

        {/* Save / Cancel Footer when Editing, or Read-only hint */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 min-h-[48px]">
          {isEditing ? (
            <>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                Select a language option above and save to apply across the interface.
              </span>
              <div className="flex items-center gap-2.5 ml-auto shrink-0">
                <button
                  type="button"
                  disabled={isSaving}
                  data-testid={LANGUAGE_TAB_PANEL_CONSTANTS.TEST_IDS.CANCEL_BUTTON}
                  onClick={handleCancel}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <X className="size-3.5" />
                  <span>
                    {translateSettings(LANGUAGE_TAB_PANEL_CONSTANTS.I18N.CANCEL, {
                      defaultValue: LANGUAGE_TAB_PANEL_CONSTANTS.DEFAULTS.CANCEL,
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  data-testid={LANGUAGE_TAB_PANEL_CONSTANTS.TEST_IDS.SAVE_BUTTON}
                  onClick={() => void handleSave()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check className="size-3.5" />
                  <span>
                    {translateSettings(LANGUAGE_TAB_PANEL_CONSTANTS.I18N.SAVE, {
                      defaultValue: LANGUAGE_TAB_PANEL_CONSTANTS.DEFAULTS.SAVE,
                    })}
                  </span>
                </button>
              </div>
            </>
          ) : (
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Click{' '}
              <strong className="font-semibold text-slate-600 dark:text-slate-300">Edit</strong>{' '}
              above to change the active display language.
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default LanguageTabPanel;
