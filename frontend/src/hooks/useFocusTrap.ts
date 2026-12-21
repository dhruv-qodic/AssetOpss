import { useEffect, useRef, useCallback } from 'react';

export interface UseFocusTrapOptions {
  /** Whether the focus trap is currently active (e.g. modal is open) */
  isActive: boolean;
  /** Callback invoked when the user presses Escape */
  onEscape?: () => void;
  /** Whether Escape key should trigger onEscape (default: true) */
  closeOnEscape?: boolean;
  /** Whether to restore focus to the previously active element on close/unmount (default: true) */
  restoreFocus?: boolean;
  /** Specific element to focus initially when trap activates */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** Whether to lock document body scroll while active (default: true) */
  preventScroll?: boolean;
}

const FOCUSABLE_SELECTORS = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"]):not([disabled])',
  'details > summary:first-of-type',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
].join(', ');

/**
 * @description: Custom hook providing keyboard focus trapping, initial focus, focus restoration, and Escape dismissal
 * @param {UseFocusTrapOptions} options - Options configuring the focus trap behavior
 * @returns {{ containerRef: React.RefObject<T | null>; getFocusableElements: (container: HTMLElement) => HTMLElement[] }} Focus trap container ref and focusable element resolver
 */
export function useFocusTrap<T extends HTMLElement = HTMLDivElement>(options: UseFocusTrapOptions) {
  const {
    isActive,
    onEscape,
    closeOnEscape = true,
    restoreFocus = true,
    initialFocusRef,
    preventScroll = true,
  } = options;

  const containerRef = useRef<T | null>(null);
  const previousActiveElementRef = useRef<HTMLElement | null>(null);
  const hasInitiallyFocusedRef = useRef(false);
  const isRefocusingRef = useRef(false);

  /**
   * @description: Retrieve all currently visible, non-disabled focusable elements in the container
   * @param {HTMLElement} container - Container element to search within
   * @returns {HTMLElement[]} Array of focusable HTML elements
   */
  const getFocusableElements = useCallback((container: HTMLElement): HTMLElement[] => {
    const rawElements = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS));

    return rawElements.filter((el) => {
      if (el.hasAttribute('disabled') || el.getAttribute('aria-disabled') === 'true') {
        return false;
      }
      if (el.tabIndex < 0 && !el.hasAttribute('tabindex')) {
        return false;
      }
      // Visibility checks (accounting for JSDOM in tests where offsetParent is null)
      if (el.hasAttribute('hidden') || el.getAttribute('aria-hidden') === 'true') {
        return false;
      }
      if (typeof window !== 'undefined') {
        const style = window.getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden') {
          return false;
        }
      }
      return true;
    });
  }, []);

  // Capture trigger element before opening and manage body scroll
  useEffect(() => {
    if (isActive) {
      if (!previousActiveElementRef.current && document.activeElement instanceof HTMLElement) {
        previousActiveElementRef.current = document.activeElement;
      }

      const originalOverflow = document.body.style.overflow;
      if (preventScroll) {
        document.body.style.overflow = 'hidden';
      }

      return () => {
        if (preventScroll) {
          document.body.style.overflow = originalOverflow || 'unset';
        }
        if (restoreFocus && previousActiveElementRef.current) {
          // Restore focus to original trigger element
          const trigger = previousActiveElementRef.current;
          previousActiveElementRef.current = null;
          // Use setTimeout to ensure closing animations/unmount complete
          setTimeout(() => {
            if (document.body.contains(trigger)) {
              trigger.focus();
            }
          }, 0);
        }
      };
    } else {
      previousActiveElementRef.current = null;
      hasInitiallyFocusedRef.current = false;
    }
  }, [isActive, preventScroll, restoreFocus]);

  // Set initial focus when active (only once per open cycle)
  useEffect(() => {
    if (!isActive) {
      hasInitiallyFocusedRef.current = false;
      return;
    }

    if (hasInitiallyFocusedRef.current) return;

    const timeoutId = setTimeout(() => {
      const container = containerRef.current;
      if (!container) return;

      // If user is already focused within this container, do not disrupt focus
      if (container.contains(document.activeElement)) {
        hasInitiallyFocusedRef.current = true;
        return;
      }

      hasInitiallyFocusedRef.current = true;

      if (initialFocusRef?.current && document.body.contains(initialFocusRef.current)) {
        initialFocusRef.current.focus();
        return;
      }

      // Check if an element inside already has autofocus
      const autoFocusEl = container.querySelector<HTMLElement>('[autofocus]');
      if (autoFocusEl && !autoFocusEl.hasAttribute('disabled')) {
        autoFocusEl.focus();
        return;
      }

      const focusable = getFocusableElements(container);
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        // Edge case: Modal with no focusable elements - focus the container itself
        if (!container.hasAttribute('tabindex')) {
          container.setAttribute('tabindex', '-1');
        }
        container.focus();
      }
    }, 16);

    return () => clearTimeout(timeoutId);
  }, [isActive, initialFocusRef, getFocusableElements]);

  // Handle Tab trapping, Shift+Tab wrapping, and Escape closing
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent | KeyboardEvent) => {
      if (!isActive) return;
      const container = containerRef.current;
      if (!container) return;

      if (event.key === 'Escape') {
        if (closeOnEscape && onEscape) {
          event.preventDefault();
          event.stopPropagation();
          onEscape();
        }
        return;
      }

      if (event.key === 'Tab') {
        const focusable = getFocusableElements(container);

        if (focusable.length === 0) {
          event.preventDefault();
          container.focus();
          return;
        }

        if (focusable.length === 1) {
          event.preventDefault();
          focusable[0].focus();
          return;
        }

        const firstElement = focusable[0];
        const lastElement = focusable[focusable.length - 1];
        const currentActive = document.activeElement;

        if (event.shiftKey) {
          // Shift + Tab: moving backwards
          if (
            currentActive === firstElement ||
            !container.contains(currentActive) ||
            currentActive === container
          ) {
            event.preventDefault();
            lastElement.focus();
          }
        } else {
          // Tab: moving forwards
          if (currentActive === lastElement || !container.contains(currentActive)) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      }
    },
    [isActive, closeOnEscape, onEscape, getFocusableElements],
  );

  // Global focus guard to prevent keyboard focus leaking to background
  useEffect(() => {
    if (!isActive) return;

    const handleFocusIn = (event: FocusEvent) => {
      if (isRefocusingRef.current) return;
      const container = containerRef.current;
      if (!container) return;

      const target = event.target as HTMLElement | null;
      if (!target) return;

      // If focus is within this container, do not interfere
      if (container.contains(target)) return;

      // If focus is inside any open dialog, alertdialog, or portal, do not steal focus
      if (
        target.closest('[role="dialog"], [role="alertdialog"], [data-portal], [data-radix-portal]')
      ) {
        return;
      }

      // If container already contains the activeElement, do not refocus
      if (document.activeElement && container.contains(document.activeElement)) {
        return;
      }

      isRefocusingRef.current = true;
      try {
        const focusable = getFocusableElements(container);
        if (focusable.length > 0) {
          focusable[0].focus();
        } else {
          container.focus();
        }
      } finally {
        isRefocusingRef.current = false;
      }
    };

    const handleDocKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === 'Tab') {
        handleKeyDown(event);
      }
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('keydown', handleDocKeyDown);

    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('keydown', handleDocKeyDown);
    };
  }, [isActive, getFocusableElements, handleKeyDown]);

  return {
    containerRef,
    handleKeyDown,
  };
}

export default useFocusTrap;
