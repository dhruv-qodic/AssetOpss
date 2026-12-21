import { create } from 'zustand';
import { STORE_CONSTANTS } from '@/store/constants/useStoreConstant';

export interface CommandPaletteState {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setIsOpen: (isOpen: boolean) => void;
}

/**
 * @description: Zustand store managing open and closed dialog state for the global Command Palette
 */
export const useCommandPaletteStore = create<CommandPaletteState>((set) => ({
  isOpen: STORE_CONSTANTS.COMMAND_PALETTE.DEFAULT_IS_OPEN,
  open: () => set({ isOpen: true }),
  close: () => set({ isOpen: false }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
  setIsOpen: (isOpen: boolean) => set({ isOpen }),
}));
