import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, CalendarDays, Check, Pencil, X } from 'lucide-react';
import { useThemeStore } from '@/store/useThemeStore';
import { SUPPORTED_DATE_FORMATS, formatDate, type SupportedDateFormat } from '@/utils/date';
import { DATE_FORMAT_TAB_PANEL_CONSTANTS } from '@/components/settings/constants/DateFormatTabPanel.constants';
import SettingsSectionHeader from '@/components/settings/SettingsSectionHeader';
import { extractApiErrorMessage } from '@/services/apiClient';
import { updateSettingsApi } from '@/services/settingsService';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

/**
 * @description: Tab panel for configuring application-wide date display format preferences
 * @returns {JSX.Element} Date format settings panel
 */
export const DateFormatTabPanel: React.FC = () => {
  const { t: translateSettings } = useTranslation(DATE_FORMAT_TAB_PANEL_CONSTANTS.I18N_NAMESPACE);
  const dateFormat = useThemeStore((state) => state.dateFormat);
  const setDateFormat = useThemeStore((state) => state.setDateFormat);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [draftDateFormat, setDraftDateFormat] = useState<SupportedDateFormat>(dateFormat);

  useEffect(() => {
    if (!isEditing) {
      setDraftDateFormat(dateFormat);
    }
  }, [dateFormat, isEditing]);

  const handleEdit = () => {
    setDraftDateFormat(dateFormat);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraftDateFormat(dateFormat);
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (draftDateFormat === dateFormat) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateSettingsApi({ dateFormat: draftDateFormat });
      setDateFormat(updated.dateFormat);
      setIsEditing(false);
      toast.success(
        translateSettings(DATE_FORMAT_TAB_PANEL_CONSTANTS.I18N.CHANGED_TOAST, {
          defaultValue: DATE_FORMAT_TAB_PANEL_CONSTANTS.DEFAULTS.CHANGED_TOAST,
        }),
      );
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to update date format setting.'));
    } finally {
      setIsSaving(false);
    }
  };

  const sampleDate = new Date();
  const formatList = Object.values(SUPPORTED_DATE_FORMATS);
  const activeFormat = isEditing ? draftDateFormat : dateFormat;

  /**
   * @description: Handle keyboard navigation (arrow keys) across date format option cards
   * @param {React.KeyboardEvent} event - Keyboard event
   * @param {number} currentIndex - Index of currently focused option
   * @returns {void}
   */
  const handleKeyDown = (event: React.KeyboardEvent, currentIndex: number) => {
    if (!isEditing) return;
    const { ARROW_RIGHT, ARROW_DOWN, ARROW_LEFT, ARROW_UP } =
      DATE_FORMAT_TAB_PANEL_CONSTANTS.KEYBOARD_KEYS;

    if (event.key === ARROW_RIGHT || event.key === ARROW_DOWN) {
      event.preventDefault();
      const nextIndex = (currentIndex + 1) % formatList.length;
      setDraftDateFormat(formatList[nextIndex].key);
      const nextButton = document.querySelector<HTMLButtonElement>(
        `[data-testid="${DATE_FORMAT_TAB_PANEL_CONSTANTS.TEST_IDS.OPTION(formatList[nextIndex].key)}"]`,
      );
      nextButton?.focus();
    } else if (event.key === ARROW_LEFT || event.key === ARROW_UP) {
      event.preventDefault();
      const previousIndex = (currentIndex - 1 + formatList.length) % formatList.length;
      setDraftDateFormat(formatList[previousIndex].key);
      const previousButton = document.querySelector<HTMLButtonElement>(
        `[data-testid="${DATE_FORMAT_TAB_PANEL_CONSTANTS.TEST_IDS.OPTION(formatList[previousIndex].key)}"]`,
      );
      previousButton?.focus();
    }
  };

  return (
    <div
      id={DATE_FORMAT_TAB_PANEL_CONSTANTS.PANEL_ID}
      role="tabpanel"
      aria-labelledby={DATE_FORMAT_TAB_PANEL_CONSTANTS.TAB_ID}
      className="animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      <div
        data-testid={DATE_FORMAT_TAB_PANEL_CONSTANTS.TEST_ID}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-4 w-full lg:min-h-[380px]"
      >
        <SettingsSectionHeader
          icon={Calendar}
          title={translateSettings(DATE_FORMAT_TAB_PANEL_CONSTANTS.I18N.TITLE, {
            defaultValue: DATE_FORMAT_TAB_PANEL_CONSTANTS.DEFAULTS.TITLE,
          })}
          description={translateSettings(DATE_FORMAT_TAB_PANEL_CONSTANTS.I18N.DESCRIPTION, {
            defaultValue: DATE_FORMAT_TAB_PANEL_CONSTANTS.DEFAULTS.DESCRIPTION,
          })}
          badge={
            <div className="flex items-center gap-2.5 flex-wrap shrink-0">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-primary/5 dark:bg-primary/10 border border-primary/20 shrink-0">
                <CalendarDays className="size-4 text-primary shrink-0" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-primary hidden sm:inline">
                  {translateSettings(DATE_FORMAT_TAB_PANEL_CONSTANTS.I18N.PREVIEW_TITLE, {
                    defaultValue: DATE_FORMAT_TAB_PANEL_CONSTANTS.DEFAULTS.PREVIEW_TITLE,
                  })}
                  :
                </span>
                <span
                  data-testid={DATE_FORMAT_TAB_PANEL_CONSTANTS.TEST_IDS.LIVE_PREVIEW}
                  className="font-mono text-xs sm:text-sm font-extrabold text-primary"
                >
                  {formatDate(sampleDate, DATE_FORMAT_TAB_PANEL_CONSTANTS.DELIMITER, activeFormat)}
                </span>
              </div>
              {!isEditing && (
                <button
                  type="button"
                  data-testid={DATE_FORMAT_TAB_PANEL_CONSTANTS.TEST_IDS.EDIT_BUTTON}
                  onClick={handleEdit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                >
                  <Pencil className="size-3.5" />
                  <span>
                    {translateSettings(DATE_FORMAT_TAB_PANEL_CONSTANTS.I18N.EDIT, {
                      defaultValue: DATE_FORMAT_TAB_PANEL_CONSTANTS.DEFAULTS.EDIT,
                    })}
                  </span>
                </button>
              )}
            </div>
          }
        />

        {/* Date Format Options Grid (4 columns on desktop so 7 options fit in 2 compact rows) */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
          role="radiogroup"
          aria-label={translateSettings(DATE_FORMAT_TAB_PANEL_CONSTANTS.I18N.TITLE, {
            defaultValue: DATE_FORMAT_TAB_PANEL_CONSTANTS.DEFAULTS.TITLE,
          })}
        >
          {formatList.map((option, index) => {
            const isSelected = activeFormat === option.key;
            const sampleFormatted = formatDate(
              sampleDate,
              DATE_FORMAT_TAB_PANEL_CONSTANTS.DELIMITER,
              option.key,
            );

            return (
              <button
                key={option.key}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={!isEditing}
                tabIndex={isSelected ? 0 : -1}
                data-testid={DATE_FORMAT_TAB_PANEL_CONSTANTS.TEST_IDS.OPTION(option.key)}
                onClick={() => isEditing && setDraftDateFormat(option.key)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={cn(
                  'flex flex-col items-start justify-between p-3 rounded-xl border text-left transition-all relative min-h-[72px] focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                  isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-70',
                  isSelected
                    ? 'border-primary bg-primary/5 dark:bg-primary/10 text-primary ring-1 ring-primary shadow-2xs'
                    : isEditing
                      ? 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/40 text-slate-700 dark:text-slate-200'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 text-slate-500 dark:text-slate-400',
                )}
              >
                <div className="flex items-center justify-between w-full gap-1.5">
                  <span className="font-mono text-xs font-bold tracking-tight truncate">
                    {option.label}
                  </span>
                  {isSelected && (
                    <div className="size-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                      <Check className="size-2.5 stroke-[3]" />
                    </div>
                  )}
                </div>

                <div className="mt-1.5 pt-1.5 border-t border-slate-200/60 dark:border-slate-700/50 w-full flex items-center justify-between gap-1">
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                    {sampleFormatted}
                  </span>
                  {isSelected && (
                    <span className="text-[9px] font-bold text-primary uppercase shrink-0">
                      {translateSettings(DATE_FORMAT_TAB_PANEL_CONSTANTS.I18N.ACTIVE_FORMAT, {
                        defaultValue: DATE_FORMAT_TAB_PANEL_CONSTANTS.DEFAULTS.ACTIVE_FORMAT,
                      })}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Save / Cancel Footer when Editing, or Read-only hint */}
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 min-h-[44px]">
          {isEditing ? (
            <>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                Select a date format above and save to apply across the app.
              </span>
              <div className="flex items-center gap-2.5 ml-auto shrink-0">
                <button
                  type="button"
                  disabled={isSaving}
                  data-testid={DATE_FORMAT_TAB_PANEL_CONSTANTS.TEST_IDS.CANCEL_BUTTON}
                  onClick={handleCancel}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <X className="size-3.5" />
                  <span>
                    {translateSettings(DATE_FORMAT_TAB_PANEL_CONSTANTS.I18N.CANCEL, {
                      defaultValue: DATE_FORMAT_TAB_PANEL_CONSTANTS.DEFAULTS.CANCEL,
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  data-testid={DATE_FORMAT_TAB_PANEL_CONSTANTS.TEST_IDS.SAVE_BUTTON}
                  onClick={() => void handleSave()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check className="size-3.5" />
                  <span>
                    {translateSettings(DATE_FORMAT_TAB_PANEL_CONSTANTS.I18N.SAVE, {
                      defaultValue: DATE_FORMAT_TAB_PANEL_CONSTANTS.DEFAULTS.SAVE,
                    })}
                  </span>
                </button>
              </div>
            </>
          ) : (
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Click{' '}
              <strong className="font-semibold text-slate-600 dark:text-slate-300">Edit</strong>{' '}
              above to change your preferred date format.
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default DateFormatTabPanel;
