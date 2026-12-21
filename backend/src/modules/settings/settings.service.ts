import { AUDIT_ENTITY_TYPE } from '../../constants/statuses';
import { AuditLog } from '../../models/AuditLog.model';
import { IUser, IUserPreferences } from '../../models/User.model';
import { UpdateSettingsInput } from './settings.validation';

export interface UserSettingsDTO {
  theme: IUserPreferences['theme'];
  themeColor: IUserPreferences['themeColor'];
  darkMode: boolean;
  language: IUserPreferences['language'];
  currency: IUserPreferences['currency'];
  dateFormat: IUserPreferences['dateFormat'];
  sessionTimeoutMinutes: number;
}

export const DEFAULT_USER_SETTINGS: UserSettingsDTO = {
  theme: 'system',
  themeColor: 'blue',
  darkMode: false,
  language: 'en',
  currency: 'USD',
  dateFormat: 'YYYY-MM-DD',
  sessionTimeoutMinutes: 5,
};

function normalizePreferences(prefs?: Partial<IUserPreferences>): UserSettingsDTO {
  const theme = prefs?.theme ?? (prefs?.darkMode ? 'dark' : DEFAULT_USER_SETTINGS.theme);
  return {
    theme,
    themeColor: prefs?.themeColor ?? DEFAULT_USER_SETTINGS.themeColor,
    darkMode: theme === 'dark',
    language: prefs?.language ?? DEFAULT_USER_SETTINGS.language,
    currency: prefs?.currency ?? DEFAULT_USER_SETTINGS.currency,
    dateFormat: prefs?.dateFormat ?? DEFAULT_USER_SETTINGS.dateFormat,
    sessionTimeoutMinutes:
      typeof prefs?.sessionTimeoutMinutes === 'number'
        ? prefs.sessionTimeoutMinutes
        : DEFAULT_USER_SETTINGS.sessionTimeoutMinutes,
  };
}

export async function getUserSettings(user: IUser): Promise<UserSettingsDTO> {
  return normalizePreferences(user.preferences);
}

export async function updateUserSettings(
  user: IUser,
  input: UpdateSettingsInput,
): Promise<UserSettingsDTO> {
  const current = normalizePreferences(user.preferences);
  const previousValues: Record<string, unknown> = {};
  const newValues: Record<string, unknown> = {};

  const next: UserSettingsDTO = { ...current };

  if (input.theme !== undefined && input.theme !== current.theme) {
    previousValues.theme = current.theme;
    next.theme = input.theme;
    next.darkMode = input.theme === 'dark';
    newValues.theme = input.theme;
  }

  if (input.themeColor !== undefined && input.themeColor !== current.themeColor) {
    previousValues.themeColor = current.themeColor;
    next.themeColor = input.themeColor;
    newValues.themeColor = input.themeColor;
  }

  if (input.language !== undefined && input.language !== current.language) {
    previousValues.language = current.language;
    next.language = input.language;
    newValues.language = input.language;
  }

  if (input.currency !== undefined && input.currency !== current.currency) {
    previousValues.currency = current.currency;
    next.currency = input.currency;
    newValues.currency = input.currency;
  }

  if (input.dateFormat !== undefined && input.dateFormat !== current.dateFormat) {
    previousValues.dateFormat = current.dateFormat;
    next.dateFormat = input.dateFormat;
    newValues.dateFormat = input.dateFormat;
  }

  if (
    input.sessionTimeoutMinutes !== undefined &&
    input.sessionTimeoutMinutes !== current.sessionTimeoutMinutes
  ) {
    previousValues.sessionTimeoutMinutes = current.sessionTimeoutMinutes;
    next.sessionTimeoutMinutes = input.sessionTimeoutMinutes;
    newValues.sessionTimeoutMinutes = input.sessionTimeoutMinutes;
  }

  user.preferences = next;
  await user.save();

  if (Object.keys(newValues).length > 0) {
    await AuditLog.create({
      actorId: user._id,
      actorRole: user.role,
      actionType: 'SETTINGS_UPDATED',
      entityType: AUDIT_ENTITY_TYPE.PROFILE,
      entityId: user._id,
      summary: `Updated user settings for ${user.fullName}`,
      metadata: {
        updatedFields: Object.keys(newValues),
        previousValues,
        newValues,
      },
    });
  }

  return normalizePreferences(user.preferences);
}

export async function resetUserSettings(user: IUser): Promise<UserSettingsDTO> {
  const previousValues = normalizePreferences(user.preferences);
  user.preferences = { ...DEFAULT_USER_SETTINGS };
  await user.save();

  await AuditLog.create({
    actorId: user._id,
    actorRole: user.role,
    actionType: 'SETTINGS_RESET',
    entityType: AUDIT_ENTITY_TYPE.PROFILE,
    entityId: user._id,
    summary: `Reset user settings to defaults for ${user.fullName}`,
    metadata: {
      previousValues,
      newValues: DEFAULT_USER_SETTINGS,
    },
  });

  return { ...DEFAULT_USER_SETTINGS };
}
