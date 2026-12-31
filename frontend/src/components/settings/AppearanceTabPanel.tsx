import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Palette, Check, Pencil, X } from 'lucide-react';
import { useThemeStore, type Theme } from '@/store/useThemeStore';
import { THEME_COLORS, type ThemeColor } from '@/constant/theme';
import {
  THEME_MODES,
  APPEARANCE_TAB_PANEL_CONSTANTS,
} from '@/components/settings/constants/AppearanceTabPanel.constants';
import SettingsSectionHeader from '@/components/settings/SettingsSectionHeader';
import { extractApiErrorMessage } from '@/services/apiClient';
import { updateSettingsApi } from '@/services/settingsService';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

/**
 * @description: Tab panel for configuring theme mode (light, dark, system) and accent colors
 * @returns {JSX.Element} Appearance settings panel
 */
export const AppearanceTabPanel: React.FC = () => {
  const { t: translateSettings } = useTranslation(APPEARANCE_TAB_PANEL_CONSTANTS.I18N_NAMESPACE);
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);
  const themeColor = useThemeStore((state) => state.themeColor);
  const setThemeColor = useThemeStore((state) => state.setThemeColor);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [draftTheme, setDraftTheme] = useState<Theme>(theme);
  const [draftThemeColor, setDraftThemeColor] = useState<ThemeColor>(themeColor);

  useEffect(() => {
    if (!isEditing) {
      setDraftTheme(theme);
      setDraftThemeColor(themeColor);
    }
  }, [theme, themeColor, isEditing]);

  /**
   * @description: Enter edit mode and initialize draft theme mode and accent color from current store state
   * @returns {void}
   */
  const handleEdit = () => {
    setDraftTheme(theme);
    setDraftThemeColor(themeColor);
    setIsEditing(true);
  };

  /**
   * @description: Discard unsaved theme mode and accent color changes and exit edit mode
   * @returns {void}
   */
  const handleCancel = () => {
    setDraftTheme(theme);
    setDraftThemeColor(themeColor);
    setIsEditing(false);
  };

  /**
   * @description: Persist draft theme mode and accent color, exit edit mode, and show confirmation toast
   * @returns {void}
   */
  const handleSave = async () => {
    const hasChanged = draftTheme !== theme || draftThemeColor !== themeColor;
    if (!hasChanged) {
      setIsEditing(false);
      return;
    }

    setIsSaving(true);
    try {
      const updated = await updateSettingsApi({
        theme: draftTheme,
        themeColor: draftThemeColor,
      });
      setTheme(updated.theme);
      setThemeColor(updated.themeColor);
      setIsEditing(false);
      toast.success(
        translateSettings(APPEARANCE_TAB_PANEL_CONSTANTS.I18N.CHANGED_TOAST, {
          defaultValue: APPEARANCE_TAB_PANEL_CONSTANTS.DEFAULTS.CHANGED_TOAST,
        }),
      );
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to update appearance settings.'));
    } finally {
      setIsSaving(false);
    }
  };

  const activeTheme = isEditing ? draftTheme : theme;
  const activeColor = isEditing ? draftThemeColor : themeColor;

  return (
    <div
      id={APPEARANCE_TAB_PANEL_CONSTANTS.PANEL_ID}
      role="tabpanel"
      aria-labelledby={APPEARANCE_TAB_PANEL_CONSTANTS.TAB_ID}
      className="animate-in fade-in slide-in-from-bottom-2 duration-200"
    >
      <div
        data-testid={APPEARANCE_TAB_PANEL_CONSTANTS.TEST_ID}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-7 shadow-xs flex flex-col justify-between gap-4 w-full lg:min-h-[380px]"
      >
        <SettingsSectionHeader
          icon={Palette}
          title={translateSettings(APPEARANCE_TAB_PANEL_CONSTANTS.I18N.TITLE)}
          description={translateSettings(APPEARANCE_TAB_PANEL_CONSTANTS.I18N.DESCRIPTION)}
          badge={
            !isEditing ? (
              <button
                type="button"
                data-testid={APPEARANCE_TAB_PANEL_CONSTANTS.TEST_IDS.EDIT_BUTTON}
                onClick={handleEdit}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold text-primary hover:bg-primary/10 transition-colors cursor-pointer"
              >
                <Pencil className="size-3.5" />
                <span>
                  {translateSettings(APPEARANCE_TAB_PANEL_CONSTANTS.I18N.EDIT, {
                    defaultValue: APPEARANCE_TAB_PANEL_CONSTANTS.DEFAULTS.EDIT,
                  })}
                </span>
              </button>
            ) : null
          }
        />

        {/* Color Mode Selection (Radio Buttons) */}
        <div className="space-y-3">
          <label className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
            {translateSettings(APPEARANCE_TAB_PANEL_CONSTANTS.I18N.MODE)}
          </label>
          <div
            role="radiogroup"
            aria-label={translateSettings(APPEARANCE_TAB_PANEL_CONSTANTS.I18N.MODE)}
            className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2"
          >
            {THEME_MODES.map((mode) => {
              const Icon = mode.icon;
              const isSelected = activeTheme === mode.value;
              const modeLabel = translateSettings(mode.labelKey, {
                defaultValue: mode.defaultLabel,
              });
              return (
                <label
                  key={mode.value}
                  className={cn(
                    'flex items-center gap-3 p-3.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all focus-within:ring-2 focus-within:ring-primary',
                    isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-70',
                    isSelected
                      ? 'border-primary bg-primary/10 text-primary font-bold shadow-2xs ring-1 ring-primary'
                      : isEditing
                        ? 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-800/30',
                  )}
                >
                  <input
                    type="radio"
                    name="color-mode"
                    value={mode.value}
                    checked={isSelected}
                    disabled={!isEditing}
                    aria-label={modeLabel}
                    data-testid={APPEARANCE_TAB_PANEL_CONSTANTS.TEST_IDS.MODE_RADIO(mode.value)}
                    onChange={() => setDraftTheme(mode.value)}
                    className="size-4 accent-primary shrink-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <Icon className="size-4.5 shrink-0" />
                  <span>{modeLabel}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Accent Color Palette */}
        <div className="space-y-3 pt-2">
          <label className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
            {translateSettings(APPEARANCE_TAB_PANEL_CONSTANTS.I18N.ACCENT_COLOR)}
          </label>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            {THEME_COLORS.map((color) => {
              const isSelected = activeColor === color.value;
              return (
                <button
                  key={color.value}
                  type="button"
                  title={color.label}
                  disabled={!isEditing}
                  aria-label={APPEARANCE_TAB_PANEL_CONSTANTS.ARIA.ACCENT_COLOR_LABEL(color.label)}
                  aria-pressed={isSelected}
                  onClick={() => isEditing && setDraftThemeColor(color.value)}
                  className={cn(
                    'size-9 rounded-full flex items-center justify-center transition-all ring-offset-2 dark:ring-offset-slate-900 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                    isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-65',
                    isSelected
                      ? 'ring-2 ring-primary scale-110 shadow-sm'
                      : isEditing
                        ? 'hover:scale-105 opacity-85 hover:opacity-100'
                        : 'opacity-50',
                  )}
                  style={{ backgroundColor: color.color }}
                >
                  {isSelected && <Check className="size-4 text-white stroke-[3]" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Save / Cancel Footer when Editing, or Read-only hint */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 min-h-[48px]">
          {isEditing ? (
            <>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                Select your preferred mode and accent color, then save.
              </span>
              <div className="flex items-center gap-2.5 ml-auto shrink-0">
                <button
                  type="button"
                  disabled={isSaving}
                  data-testid={APPEARANCE_TAB_PANEL_CONSTANTS.TEST_IDS.CANCEL_BUTTON}
                  onClick={handleCancel}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <X className="size-3.5" />
                  <span>
                    {translateSettings(APPEARANCE_TAB_PANEL_CONSTANTS.I18N.CANCEL, {
                      defaultValue: APPEARANCE_TAB_PANEL_CONSTANTS.DEFAULTS.CANCEL,
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  data-testid={APPEARANCE_TAB_PANEL_CONSTANTS.TEST_IDS.SAVE_BUTTON}
                  onClick={() => void handleSave()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Check className="size-3.5" />
                  <span>
                    {translateSettings(APPEARANCE_TAB_PANEL_CONSTANTS.I18N.SAVE, {
                      defaultValue: APPEARANCE_TAB_PANEL_CONSTANTS.DEFAULTS.SAVE,
                    })}
                  </span>
                </button>
              </div>
            </>
          ) : (
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Click{' '}
              <strong className="font-semibold text-slate-600 dark:text-slate-300">Edit</strong>{' '}
              above to change your color mode or accent color.
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppearanceTabPanel;
