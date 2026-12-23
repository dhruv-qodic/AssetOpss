import React, { useState, useEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { ShieldCheck, Clock, Check, AlertTriangle, Pencil, X } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { SESSION_TIMEOUT_OPTIONS, SESSION_MESSAGES } from '@/constant/session.constants';
import { useSessionTimeout } from '@/hooks/useSessionTimeout';
import { SECURITY_TAB_PANEL_CONSTANTS } from '@/components/settings/constants/SecurityTabPanel.constants';
import SettingsSectionHeader from '@/components/settings/SettingsSectionHeader';
import { extractApiErrorMessage } from '@/services/apiClient';
import { updateSettingsApi } from '@/services/settingsService';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

/**
 * @description: Tab panel allowing users to configure client-side automatic session timeout duration,
 * monitor real-time inactivity, and test the automatic logout and redirect behavior.
 * @returns {JSX.Element} Security settings panel
 */
export const SecurityTabPanel: React.FC = () => {
  const { t: translateSettings } = useTranslation(SECURITY_TAB_PANEL_CONSTANTS.I18N_NAMESPACE);
  const sessionTimeoutDuration = useAuthStore((state) => state.sessionTimeoutDuration);
  const setSessionTimeoutDuration = useAuthStore((state) => state.setSessionTimeoutDuration);
  const expireSession = useAuthStore((state) => state.expireSession);
  const user = useAuthStore((state) => state.user);

  const { formattedRemaining } = useSessionTimeout();

  const currentMinutes = Math.round(
    sessionTimeoutDuration / SECURITY_TAB_PANEL_CONSTANTS.MS_PER_MINUTE,
  );
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [draftMinutes, setDraftMinutes] = useState<number>(currentMinutes);
  const [customMinutesInput, setCustomMinutesInput] = useState<string>('');
  const [inputError, setInputError] = useState<string | null>(null);

  useEffect(() => {
    if (!isEditing) {
      setDraftMinutes(currentMinutes);
      setCustomMinutesInput('');
      setInputError(null);
    }
  }, [currentMinutes, isEditing]);

  const handleEdit = () => {
    setDraftMinutes(currentMinutes);
    setCustomMinutesInput('');
    setInputError(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setDraftMinutes(currentMinutes);
    setCustomMinutesInput('');
    setInputError(null);
    setIsEditing(false);
  };

  /**
   * @description: Select predefined session timeout duration preset in draft state
   * @param {number} minutes - Preset timeout duration in minutes
   * @returns {void}
   */
  const handleSelectPreset = (minutes: number) => {
    if (!isEditing) return;
    setDraftMinutes(minutes);
    setInputError(null);
    setCustomMinutesInput('');
  };

  /**
   * @description: Validate custom session timeout minutes into draft state
   * @param {React.SyntheticEvent} event - Form submission event
   * @returns {void}
   */
  const handleApplyCustomMinutes = (event: React.SyntheticEvent) => {
    event.preventDefault();
    if (!isEditing) return;
    const parsed = parseInt(customMinutesInput.trim(), 10);
    if (
      Number.isNaN(parsed) ||
      parsed < SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.MIN_MINUTES ||
      parsed > SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.MAX_MINUTES
    ) {
      setInputError(
        translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.ERROR_INVALID_RANGE, {
          defaultValue: SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.ERROR_INVALID_RANGE,
        }),
      );
      return;
    }

    setDraftMinutes(parsed);
    setInputError(null);
  };

  const handleSave = async () => {
    let targetMinutes = draftMinutes;

    if (customMinutesInput.trim() !== '') {
      const parsed = parseInt(customMinutesInput.trim(), 10);
      if (
        Number.isNaN(parsed) ||
        parsed < SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.MIN_MINUTES ||
        parsed > SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.MAX_MINUTES
      ) {
        setInputError(
          translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.ERROR_INVALID_RANGE, {
            defaultValue: SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.ERROR_INVALID_RANGE,
          }),
        );
        return;
      }
      targetMinutes = parsed;
    }

    if (targetMinutes === currentMinutes) {
      setInputError(null);
      setCustomMinutesInput('');
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateSettingsApi({ sessionTimeoutMinutes: targetMinutes });
      setSessionTimeoutDuration(
        updated.sessionTimeoutMinutes * SECURITY_TAB_PANEL_CONSTANTS.MS_PER_MINUTE,
      );
      toast.success(
        translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.TIMEOUT_UPDATED_TOAST, {
          minutes: updated.sessionTimeoutMinutes,
          defaultValue: SESSION_MESSAGES.TIMEOUT_UPDATED(updated.sessionTimeoutMinutes),
        }),
      );
      setInputError(null);
      setCustomMinutesInput('');
      setIsEditing(false);
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to update session timeout setting.'));
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * @description: Manually trigger session expiration for testing automated timeout
   * @returns {void}
   */
  const handleTestTimeout = () => {
    expireSession({
      showToast: true,
      reason: translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.EXPIRED_INACTIVITY, {
        defaultValue: SESSION_MESSAGES.EXPIRED_INACTIVITY,
      }),
    });
  };

  const activeMinutes = isEditing ? draftMinutes : currentMinutes;

  return (
    <div
      id={SECURITY_TAB_PANEL_CONSTANTS.PANEL_ID}
      role="tabpanel"
      aria-labelledby={SECURITY_TAB_PANEL_CONSTANTS.TAB_ID}
      className="animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      <div
        data-testid={SECURITY_TAB_PANEL_CONSTANTS.TEST_IDS.SECTION}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-4 w-full lg:min-h-[380px]"
      >
        <SettingsSectionHeader
          icon={ShieldCheck}
          title={translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.TITLE, {
            defaultValue: SECURITY_TAB_PANEL_CONSTANTS.HEADER.TITLE,
          })}
          description={translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.DESCRIPTION, {
            defaultValue: SECURITY_TAB_PANEL_CONSTANTS.HEADER.DESCRIPTION,
          })}
          badge={
            <div className="flex items-center gap-2.5 flex-wrap shrink-0">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {user?.name} ·
                </span>
                <span
                  data-testid={SECURITY_TAB_PANEL_CONSTANTS.TEST_IDS.TIME_REMAINING}
                  className="font-mono text-xs sm:text-sm font-bold text-primary"
                >
                  {formattedRemaining}
                </span>
              </div>
              <button
                type="button"
                data-testid={SECURITY_TAB_PANEL_CONSTANTS.TEST_IDS.BTN_TEST_TIMEOUT}
                onClick={handleTestTimeout}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                title={translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.SIMULATE_TITLE, {
                  defaultValue: SECURITY_TAB_PANEL_CONSTANTS.ACTIVE_SESSION.SIMULATE_TITLE,
                })}
              >
                <AlertTriangle className="size-3.5" />
                <span>
                  {translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.SIMULATE_BUTTON, {
                    defaultValue: SECURITY_TAB_PANEL_CONSTANTS.ACTIVE_SESSION.SIMULATE_BUTTON,
                  })}
                </span>
              </button>
              {!isEditing && (
                <button
                  type="button"
                  data-testid={SECURITY_TAB_PANEL_CONSTANTS.TEST_IDS.EDIT_BUTTON}
                  onClick={handleEdit}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
                >
                  <Pencil className="size-3.5" />
                  <span>
                    {translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.EDIT, {
                      defaultValue: SECURITY_TAB_PANEL_CONSTANTS.DEFAULTS.EDIT,
                    })}
                  </span>
                </button>
              )}
            </div>
          }
        />

        {/* Configurable Timeout Presets Section (Single Row on Desktop) */}
        <div className="space-y-2 text-left">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Clock className="size-4 text-primary" />
              <span>
                {translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.PRESETS_TITLE, {
                  defaultValue: SECURITY_TAB_PANEL_CONSTANTS.PRESETS.TITLE,
                })}
              </span>
            </label>
            <span className="text-[11px] font-mono font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-md border border-slate-200/70 dark:border-slate-700">
              {translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.ACTIVE_LABEL, {
                minutes: activeMinutes,
                defaultValue:
                  SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.ACTIVE_LABEL(activeMinutes),
              })}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
            {SESSION_TIMEOUT_OPTIONS.map((option) => {
              const isSelected = activeMinutes === option.minutes;
              return (
                <button
                  key={option.minutes}
                  type="button"
                  disabled={!isEditing}
                  data-testid={SECURITY_TAB_PANEL_CONSTANTS.TEST_IDS.OPTION(option.minutes)}
                  onClick={() => handleSelectPreset(option.minutes)}
                  className={cn(
                    'p-3 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between gap-1.5 min-h-[76px] select-none group',
                    isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-70',
                    isSelected
                      ? 'bg-primary/5 dark:bg-primary/10 border-primary shadow-xs ring-1 ring-primary/30'
                      : isEditing
                        ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-800/40'
                        : 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-200 dark:border-slate-800',
                  )}
                >
                  <div className="flex items-center justify-between w-full gap-2">
                    <span
                      className={cn(
                        'text-sm font-bold',
                        isSelected
                          ? 'text-primary'
                          : 'text-slate-800 dark:text-slate-200 group-hover:text-slate-900 dark:group-hover:text-white',
                      )}
                    >
                      {translateSettings(option.labelKey, {
                        defaultValue: option.defaultLabel,
                      })}
                    </span>
                    <div
                      className={cn(
                        'size-4.5 rounded-full flex items-center justify-center shrink-0 border transition-all',
                        isSelected
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 group-hover:border-slate-400',
                      )}
                    >
                      {isSelected && <Check className="size-2.5 stroke-[3]" />}
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                    {translateSettings(option.descriptionKey, {
                      defaultValue: option.description,
                    })}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Timeout Input Bar */}
        <div className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              {translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.CUSTOM_TITLE, {
                defaultValue: SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.TITLE,
              })}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {inputError ? (
                <span className="text-rose-500 font-medium">{inputError}</span>
              ) : (
                translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.CUSTOM_DESCRIPTION, {
                  defaultValue: SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.DESCRIPTION,
                })
              )}
            </p>
          </div>

          <form
            onSubmit={handleApplyCustomMinutes}
            className="flex items-center gap-2 shrink-0 w-full sm:w-auto"
          >
            <input
              type="number"
              min={SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.MIN_MINUTES}
              max={SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.MAX_MINUTES}
              placeholder={translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.CUSTOM_PLACEHOLDER, {
                defaultValue: SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.PLACEHOLDER,
              })}
              value={customMinutesInput}
              disabled={!isEditing}
              onChange={(event) => {
                setCustomMinutesInput(event.target.value);
                setInputError(null);
              }}
              data-testid={SECURITY_TAB_PANEL_CONSTANTS.TEST_IDS.INPUT_CUSTOM}
              className="w-full sm:w-40 h-8 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary font-medium disabled:opacity-60 disabled:cursor-not-allowed"
            />
            <button
              type="submit"
              disabled={!isEditing}
              data-testid={SECURITY_TAB_PANEL_CONSTANTS.TEST_IDS.BTN_APPLY_CUSTOM}
              className="h-8 px-3.5 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-800 dark:text-slate-100 text-xs font-semibold transition-all cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.APPLY_BUTTON, {
                defaultValue: SECURITY_TAB_PANEL_CONSTANTS.CUSTOM_TIMEOUT.APPLY_BUTTON,
              })}
            </button>
          </form>
        </div>

        {/* Save / Cancel Footer when Editing, or Read-only hint */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 min-h-[40px]">
          {isEditing ? (
            <>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                {translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.EDITING_HINT, {
                  defaultValue: SECURITY_TAB_PANEL_CONSTANTS.DEFAULTS.EDITING_HINT,
                })}
              </span>
              <div className="flex items-center gap-2.5 ml-auto shrink-0">
                <button
                  type="button"
                  disabled={isSaving}
                  data-testid={SECURITY_TAB_PANEL_CONSTANTS.TEST_IDS.CANCEL_BUTTON}
                  onClick={handleCancel}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <X className="size-3.5" />
                  <span>
                    {translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.CANCEL, {
                      defaultValue: SECURITY_TAB_PANEL_CONSTANTS.DEFAULTS.CANCEL,
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  data-testid={SECURITY_TAB_PANEL_CONSTANTS.TEST_IDS.SAVE_BUTTON}
                  onClick={() => void handleSave()}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check className="size-3.5" />
                  <span>
                    {translateSettings(SECURITY_TAB_PANEL_CONSTANTS.I18N.SAVE, {
                      defaultValue: SECURITY_TAB_PANEL_CONSTANTS.DEFAULTS.SAVE,
                    })}
                  </span>
                </button>
              </div>
            </>
          ) : (
            <span className="text-xs text-slate-400 dark:text-slate-500">
              <Trans
                i18nKey={SECURITY_TAB_PANEL_CONSTANTS.I18N.READ_ONLY_HINT}
                ns={SECURITY_TAB_PANEL_CONSTANTS.I18N_NAMESPACE}
                defaults={SECURITY_TAB_PANEL_CONSTANTS.DEFAULTS.READ_ONLY_HINT}
                components={{
                  strong: <strong className="font-semibold text-slate-600 dark:text-slate-300" />,
                }}
              />
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default SecurityTabPanel;
