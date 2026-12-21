import { useState, useRef, useEffect, useCallback } from 'react';

export interface UseDropdownPositionOptions {
  dropdownHeight?: number;
  onOpenChange?: (isOpen: boolean) => void;
  portal?: boolean;
}

export interface UseDropdownPositionResult<T extends HTMLElement = HTMLDivElement> {
  ref: React.RefObject<T | null>;
  menuRef: React.RefObject<HTMLDivElement | null>;
  isOpen: boolean;
  openUpward: boolean;
  positionStyle: React.CSSProperties;
  toggleDropdown: (event?: React.MouseEvent | React.KeyboardEvent) => void;
  closeDropdown: () => void;
  setIsOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleMenuKeyDown: (event: React.KeyboardEvent) => void;
}

/**
 * @description: Custom hook to manage dropdown open/closed state, outside-click detection, keyboard dismissal, and positioning
 * @param {UseDropdownPositionOptions} [options={}] - Configuration options for dropdown behavior and height
 * @returns {UseDropdownPositionResult<T>} Dropdown state controls and positioning properties
 */
export function useDropdownPosition<T extends HTMLElement = HTMLDivElement>(
  options: UseDropdownPositionOptions = {},
): UseDropdownPositionResult<T> {
  const { dropdownHeight = 200, onOpenChange, portal = false } = options;
  const [isOpen, setIsOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const [positionStyle, setPositionStyle] = useState<React.CSSProperties>({});
  const ref = useRef<T>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);

  const closeDropdown = useCallback(() => {
    setIsOpen(false);
    onOpenChange?.(false);
  }, [onOpenChange]);

  const calculatePosition = useCallback((): React.CSSProperties => {
    if (!ref.current) return {};
    const rect = ref.current.getBoundingClientRect();
    const viewportSpaceBelow = window.innerHeight - rect.bottom;
    const viewportSpaceAbove = rect.top;

    const shouldOpenUpward =
      viewportSpaceBelow < dropdownHeight &&
      (viewportSpaceAbove >= dropdownHeight || viewportSpaceAbove > viewportSpaceBelow);

    setOpenUpward(shouldOpenUpward);

    const right = Math.max(8, Math.min(window.innerWidth - rect.right, window.innerWidth - 200));

    if (shouldOpenUpward) {
      return {
        position: 'fixed',
        bottom: `${Math.max(8, window.innerHeight - rect.top + 6)}px`,
        right: `${right}px`,
        zIndex: 50,
      };
    }

    return {
      position: 'fixed',
      top: `${Math.max(8, rect.bottom + 6)}px`,
      right: `${right}px`,
      zIndex: 50,
    };
  }, [dropdownHeight]);

  const updatePosition = useCallback(() => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();

    if (
      rect.bottom < 0 ||
      rect.top > window.innerHeight ||
      rect.right < 0 ||
      rect.left > window.innerWidth
    ) {
      closeDropdown();
      return;
    }

    setPositionStyle(calculatePosition());
  }, [calculatePosition, closeDropdown]);

  // Click outside and Escape key handling
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const isInsideTrigger = ref.current?.contains(target);
      const isInsideMenu = menuRef.current?.contains(target);

      if (!isInsideTrigger && !isInsideMenu) {
        closeDropdown();
      }
    };

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        closeDropdown();
        // Restore focus to trigger element
        const trigger =
          triggerRef.current ||
          (ref.current?.querySelector('button') as HTMLElement | null) ||
          ref.current;
        trigger?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleGlobalKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [isOpen, closeDropdown]);

  // Update position on scroll/resize when portal is active
  useEffect(() => {
    if (!isOpen || !portal) return;

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, portal, updatePosition]);

  const toggleDropdown = useCallback(
    (e?: React.MouseEvent | React.KeyboardEvent) => {
      e?.stopPropagation();
      const nextState = !isOpen;

      if (!isOpen && ref.current) {
        // Record trigger element for focus restoration
        if (document.activeElement instanceof HTMLElement) {
          triggerRef.current = document.activeElement;
        }

        if (portal) {
          const style = calculatePosition();
          setPositionStyle(style);
        } else {
          const buttonEl = ref.current;
          const rect = buttonEl.getBoundingClientRect();
          const viewportSpaceBelow = window.innerHeight - rect.bottom;
          const viewportSpaceAbove = rect.top;

          let containerSpaceBelow = Infinity;
          let containerSpaceAbove = Infinity;

          const scrollParent = buttonEl.closest(
            '.overflow-auto, .overflow-y-auto, .overflow-x-auto, [data-virtual-container]',
          );

          if (scrollParent) {
            const parentRect = scrollParent.getBoundingClientRect();
            containerSpaceBelow = parentRect.bottom - rect.bottom;
            containerSpaceAbove = rect.top - parentRect.top;
          }

          const effectiveSpaceBelow = Math.min(viewportSpaceBelow, containerSpaceBelow);
          const effectiveSpaceAbove = Math.min(viewportSpaceAbove, containerSpaceAbove);

          const shouldOpenUpward =
            effectiveSpaceBelow < dropdownHeight &&
            (effectiveSpaceAbove >= dropdownHeight || effectiveSpaceAbove > effectiveSpaceBelow);

          setOpenUpward(shouldOpenUpward);
        }
      } else if (isOpen) {
        // Closing: restore focus to trigger
        const trigger =
          triggerRef.current ||
          (ref.current?.querySelector('button') as HTMLElement | null) ||
          ref.current;
        setTimeout(() => trigger?.focus(), 0);
      }

      setIsOpen(nextState);
      onOpenChange?.(nextState);
    },
    [isOpen, portal, calculatePosition, dropdownHeight, onOpenChange],
  );

  /**
   * @description: Keyboard navigation helper for dropdown menus (ArrowDown, ArrowUp, Home, End, Tab)
   * @param {React.KeyboardEvent} event - Keyboard event
   * @returns {void}
   */
  const handleMenuKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      const container = menuRef.current || ref.current;
      if (!container) return;

      const menuItems = Array.from(
        container.querySelectorAll<HTMLElement>(
          '[role="menuitem"], [role="option"], button:not([aria-haspopup])',
        ),
      ).filter(
        (element) =>
          !element.hasAttribute('disabled') &&
          element.getAttribute('aria-disabled') !== 'true' &&
          (element.offsetParent !== null || window.getComputedStyle(element).display !== 'none'),
      );

      if (menuItems.length === 0) return;

      const currentIndex = menuItems.indexOf(document.activeElement as HTMLElement);

      switch (event.key) {
        case 'ArrowDown': {
          event.preventDefault();
          const nextIndex =
            currentIndex === -1 ? 0 : currentIndex < menuItems.length - 1 ? currentIndex + 1 : 0;
          menuItems[nextIndex]?.focus();
          break;
        }
        case 'ArrowUp': {
          event.preventDefault();
          const prevIndex =
            currentIndex === -1
              ? menuItems.length - 1
              : currentIndex > 0
                ? currentIndex - 1
                : menuItems.length - 1;
          menuItems[prevIndex]?.focus();
          break;
        }
        case 'Home': {
          event.preventDefault();
          menuItems[0]?.focus();
          break;
        }
        case 'End': {
          event.preventDefault();
          menuItems[menuItems.length - 1]?.focus();
          break;
        }
        case 'Tab': {
          closeDropdown();
          break;
        }
      }
    },
    [closeDropdown],
  );

  return {
    ref,
    menuRef,
    isOpen,
    openUpward,
    positionStyle,
    toggleDropdown,
    closeDropdown,
    setIsOpen,
    handleMenuKeyDown,
  };
}

export default useDropdownPosition;
