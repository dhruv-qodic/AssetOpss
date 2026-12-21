import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import {
  DASHBOARD_CARDS,
  DASHBOARD_WIDGETS,
  type DashboardTimeRange,
} from '@/constant/dashboard.constants';
import {
  DEFAULT_VISIBLE_CARD_IDS,
  DEFAULT_VISIBLE_WIDGET_IDS,
  STORE_CONSTANTS,
} from '@/store/constants/useStoreConstant';

export interface DashboardState {
  visibleCardIds: string[];
  visibleWidgetIds: string[];
  timeRange: DashboardTimeRange;
  selectedLocation: string;
  isCustomizationOpen: boolean;

  // Actions
  setVisibleCardIds: (ids: string[]) => void;
  toggleCard: (id: string) => void;
  setVisibleWidgetIds: (ids: string[]) => void;
  toggleWidget: (id: string) => void;
  setTimeRange: (range: DashboardTimeRange) => void;
  setSelectedLocation: (location: string) => void;
  openCustomization: () => void;
  closeCustomization: () => void;
  resetLayoutToDefault: () => void;
  selectAllCardsAndWidgets: () => void;

  // Helpers
  isCardVisible: (id: string) => boolean;
  isWidgetVisible: (id: string) => boolean;
}

const safeStorage: StateStorage = {
  getItem: (name: string): string | null => {
    try {
      return localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    try {
      localStorage.setItem(name, value);
    } catch {
      // ignore
    }
  },
  removeItem: (name: string): void => {
    try {
      localStorage.removeItem(name);
    } catch {
      // ignore
    }
  },
};

/**
 * @description: Zustand store managing dashboard layout customization, KPI cards, widgets, and time range
 */
export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      visibleCardIds: DEFAULT_VISIBLE_CARD_IDS,
      visibleWidgetIds: DEFAULT_VISIBLE_WIDGET_IDS,
      timeRange: STORE_CONSTANTS.DASHBOARD.DEFAULT_TIME_RANGE,
      selectedLocation: STORE_CONSTANTS.DASHBOARD.DEFAULT_LOCATION,
      isCustomizationOpen: STORE_CONSTANTS.DASHBOARD.DEFAULT_IS_CUSTOMIZATION_OPEN,

      setVisibleCardIds: (ids) => set({ visibleCardIds: ids }),
      toggleCard: (id) =>
        set((state) => ({
          visibleCardIds: state.visibleCardIds.includes(id)
            ? state.visibleCardIds.filter((item) => item !== id)
            : [...state.visibleCardIds, id],
        })),

      setVisibleWidgetIds: (ids) => set({ visibleWidgetIds: ids }),
      toggleWidget: (id) =>
        set((state) => ({
          visibleWidgetIds: state.visibleWidgetIds.includes(id)
            ? state.visibleWidgetIds.filter((item) => item !== id)
            : [...state.visibleWidgetIds, id],
        })),

      setTimeRange: (timeRange) => set({ timeRange }),
      setSelectedLocation: (selectedLocation) => set({ selectedLocation }),

      openCustomization: () => set({ isCustomizationOpen: true }),
      closeCustomization: () => set({ isCustomizationOpen: false }),

      resetLayoutToDefault: () =>
        set({
          visibleCardIds: DEFAULT_VISIBLE_CARD_IDS,
          visibleWidgetIds: DEFAULT_VISIBLE_WIDGET_IDS,
        }),

      selectAllCardsAndWidgets: () =>
        set({
          visibleCardIds: DASHBOARD_CARDS.map((card) => card.id),
          visibleWidgetIds: DASHBOARD_WIDGETS.map((widget) => widget.id),
        }),

      isCardVisible: (id) => get().visibleCardIds.includes(id),
      isWidgetVisible: (id) => get().visibleWidgetIds.includes(id),
    }),
    {
      name: STORE_CONSTANTS.DASHBOARD.STORAGE_KEY,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        visibleCardIds: state.visibleCardIds,
        visibleWidgetIds: state.visibleWidgetIds,
        timeRange: state.timeRange,
        selectedLocation: state.selectedLocation,
      }),
    },
  ),
);
