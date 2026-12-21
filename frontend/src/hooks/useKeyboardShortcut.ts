import { useEffect, useRef } from 'react';

export interface KeyboardShortcutOptions {
  key: string;
  ctrlOrMeta?: boolean;
  shift?: boolean;
  alt?: boolean;
  preventDefault?: boolean;
  disabled?: boolean;
  /**
   * If true (default), the shortcut will not trigger when focused on input, textarea, or contentEditable elements.
   * If false, the shortcut will trigger even inside inputs (e.g., global Ctrl+K to open Command Palette).
   */
  ignoreInputs?: boolean;
}

/**
 * Constants for HTML input and textarea element tag names.
 */
const INPUT_TAG_NAMES = {
  INPUT: 'INPUT',
  TEXTAREA: 'TEXTAREA',
} as const;

/**
 * List of HTML tag names where global keyboard shortcuts should be ignored.
 */
const IGNORED_INPUT_TAGS: readonly string[] = [INPUT_TAG_NAMES.INPUT, INPUT_TAG_NAMES.TEXTAREA];

/**
 * Keys used for standard undo/redo shortcuts.
 */
const SHORTCUT_KEYS = {
  UNDO: 'z',
  REDO_SECONDARY: 'y',
} as const;

/**
 * @description: Check whether the given event target is an interactive input, textarea, or content-editable element
 * @param {EventTarget | null} target - Event target to evaluate
 * @returns {boolean} True if editable element, false otherwise
 */
function isEditableElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const isContentEditable =
    target.isContentEditable ||
    target.getAttribute('contenteditable') === 'true' ||
    target.getAttribute('contenteditable') === '';
  return IGNORED_INPUT_TAGS.includes(target.tagName) || isContentEditable;
}

/**
 * @description: Hook to listen for specific keyboard shortcuts and cleanly unmount event listeners
 * @param {KeyboardShortcutOptions} options - Configuration options for key and modifier combinations
 * @param {(event: KeyboardEvent) => void} callback - Handler invoked when shortcut matches
 * @returns {void}
 */
export function useKeyboardShortcut(
  options: KeyboardShortcutOptions,
  callback: (event: KeyboardEvent) => void,
): void {
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  const { key, ctrlOrMeta, shift, alt, preventDefault, disabled, ignoreInputs = true } = options;

  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Do not trigger shortcut when focused inside input/textarea/contentEditable unless ignoreInputs is false
      if (ignoreInputs && isEditableElement(event.target)) return;

      const isKeyMatch = event.key.toLowerCase() === key.toLowerCase();
      const isCtrlOrMetaMatch = ctrlOrMeta
        ? event.ctrlKey || event.metaKey
        : !event.ctrlKey && !event.metaKey;
      const isShiftMatch = shift ? event.shiftKey : !event.shiftKey;
      const isAltMatch = alt ? event.altKey : !event.altKey;

      if (isKeyMatch && isCtrlOrMetaMatch && isShiftMatch && isAltMatch) {
        if (preventDefault !== false) {
          event.preventDefault();
        }
        callbackRef.current(event);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [key, ctrlOrMeta, shift, alt, preventDefault, disabled, ignoreInputs]);
}

export interface UseUndoRedoShortcutsProps {
  onUndo: () => void;
  onRedo: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  disabled?: boolean;
}

/**
 * @description: Composite hook that registers both Undo (Ctrl+Z) and Redo (Ctrl+Shift+Z / Ctrl+Y) shortcuts
 * @param {UseUndoRedoShortcutsProps} props - Undo and Redo callback handlers and enablement flags
 * @returns {void}
 */
export function useUndoRedoShortcuts({
  onUndo,
  onRedo,
  canUndo = true,
  canRedo = true,
  disabled = false,
}: UseUndoRedoShortcutsProps): void {
  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableElement(event.target)) return;

      const isCtrlOrMeta = event.ctrlKey || event.metaKey;
      if (!isCtrlOrMeta) return;

      const key = event.key.toLowerCase();

      // Undo: Ctrl+Z / Cmd+Z (without Shift)
      if (key === SHORTCUT_KEYS.UNDO && !event.shiftKey) {
        event.preventDefault();
        if (canUndo) {
          onUndo();
        }
        return;
      }

      // Redo: Ctrl+Shift+Z / Cmd+Shift+Z OR Ctrl+Y / Cmd+Y
      if (
        (key === SHORTCUT_KEYS.UNDO && event.shiftKey) ||
        (key === SHORTCUT_KEYS.REDO_SECONDARY && !event.shiftKey)
      ) {
        event.preventDefault();
        if (canRedo) {
          onRedo();
        }
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onUndo, onRedo, canUndo, canRedo, disabled]);
}

export default useKeyboardShortcut;
