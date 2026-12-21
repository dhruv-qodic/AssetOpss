import { describe, it, expect, beforeEach } from 'vitest';
import { useCommandPaletteStore } from '@/store/useCommandPaletteStore';

describe('useCommandPaletteStore', () => {
  beforeEach(() => {
    useCommandPaletteStore.setState({ isOpen: false });
  });

  it('should initialize with isOpen as false', () => {
    expect(useCommandPaletteStore.getState().isOpen).toBe(false);
  });

  it('should open command palette', () => {
    useCommandPaletteStore.getState().open();
    expect(useCommandPaletteStore.getState().isOpen).toBe(true);
  });

  it('should close command palette', () => {
    useCommandPaletteStore.setState({ isOpen: true });
    useCommandPaletteStore.getState().close();
    expect(useCommandPaletteStore.getState().isOpen).toBe(false);
  });

  it('should toggle command palette state', () => {
    expect(useCommandPaletteStore.getState().isOpen).toBe(false);
    useCommandPaletteStore.getState().toggle();
    expect(useCommandPaletteStore.getState().isOpen).toBe(true);
    useCommandPaletteStore.getState().toggle();
    expect(useCommandPaletteStore.getState().isOpen).toBe(false);
  });

  it('should set isOpen directly', () => {
    useCommandPaletteStore.getState().setIsOpen(true);
    expect(useCommandPaletteStore.getState().isOpen).toBe(true);
    useCommandPaletteStore.getState().setIsOpen(false);
    expect(useCommandPaletteStore.getState().isOpen).toBe(false);
  });
});
