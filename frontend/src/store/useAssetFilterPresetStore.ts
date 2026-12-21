import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { AssetFilterStateValues } from '@/store/useAssetFilterStore';
import {
  assetFilterPresetsSchema,
  type AssetFilterPreset,
} from '@/schemas/assetFilterPreset.schema';
import { STORE_CONSTANTS } from '@/store/constants/useStoreConstant';

interface AssetFilterPresetState {
  presets: AssetFilterPreset[];

  savePreset: (name: string, filters: AssetFilterStateValues) => void;
  deletePreset: (id: string) => void;
  getPreset: (id: string) => AssetFilterPreset | undefined;
  clearPresets: () => void;
}

/**
 * @description: Zustand store managing saved asset filter presets in persistent storage
 */
export const useAssetFilterPresetStore = create<AssetFilterPresetState>()(
  persist(
    (set, get) => ({
      presets: [...STORE_CONSTANTS.ASSET_FILTER_PRESET.DEFAULT_PRESETS],

      savePreset: (name, filters) => {
        const trimmedName = name.trim();
        if (!trimmedName) return;

        const newPreset: AssetFilterPreset = {
          id: crypto.randomUUID(),
          name: trimmedName,
          filters: structuredClone(filters),
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          presets: [...state.presets, newPreset],
        }));
      },

      deletePreset: (id) => {
        set((state) => ({
          presets: state.presets.filter((preset) => preset.id !== id),
        }));
      },

      getPreset: (id) => {
        return get().presets.find((preset) => preset.id === id);
      },

      clearPresets: () => {
        set({ presets: [...STORE_CONSTANTS.ASSET_FILTER_PRESET.DEFAULT_PRESETS] });
      },
    }),
    {
      name: STORE_CONSTANTS.ASSET_FILTER_PRESET.STORAGE_KEY,
      // Validate persisted data before putting it into Zustand state.
      onRehydrateStorage: () => {
        return (state) => {
          if (!state) return;

          const result = assetFilterPresetsSchema.safeParse(state.presets);

          if (!result.success) {
            console.error(STORE_CONSTANTS.ASSET_FILTER_PRESET.ERRORS.INVALID_PRESETS, result.error);

            useAssetFilterPresetStore.setState({
              presets: [...STORE_CONSTANTS.ASSET_FILTER_PRESET.DEFAULT_PRESETS],
            });

            return;
          }

          useAssetFilterPresetStore.setState({
            presets: result.data,
          });
        };
      },
    },
  ),
);
