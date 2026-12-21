import { apiClient } from './apiClient';
import type { ApiResponsePayload } from './authService';
import type { ThemeColor } from '@/constant/theme';
import type {
  SupportedCurrency,
  SupportedDateFormat,
  SupportedLanguage,
  Theme,
} from '@/store/useThemeStore';

export interface UserSettingsPayload {
  theme: Theme;
  themeColor: ThemeColor;
  darkMode: boolean;
  language: SupportedLanguage;
  currency: SupportedCurrency;
  dateFormat: SupportedDateFormat;
  sessionTimeoutMinutes: number;
}

export interface UpdateSettingsRequest {
  theme?: Theme;
  themeColor?: ThemeColor;
  language?: SupportedLanguage;
  currency?: SupportedCurrency;
  dateFormat?: SupportedDateFormat;
  sessionTimeoutMinutes?: number;
}

export async function getSettingsApi(): Promise<UserSettingsPayload> {
  const { data } = await apiClient.get<ApiResponsePayload<{ settings: UserSettingsPayload }>>(
    '/settings',
  );
  return data.data.settings;
}

export async function updateSettingsApi(
  payload: UpdateSettingsRequest,
): Promise<UserSettingsPayload> {
  const { data } = await apiClient.patch<ApiResponsePayload<{ settings: UserSettingsPayload }>>(
    '/settings',
    payload,
  );
  return data.data.settings;
}

export async function resetSettingsApi(): Promise<UserSettingsPayload> {
  const { data } = await apiClient.post<ApiResponsePayload<{ settings: UserSettingsPayload }>>(
    '/settings/reset',
    {},
  );
  return data.data.settings;
}
