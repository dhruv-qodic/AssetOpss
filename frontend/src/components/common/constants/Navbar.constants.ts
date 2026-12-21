/**
 * @description: Text labels, ARIA strings, and keyboard shortcuts for Navbar component
 */

export const NAVBAR_CONSTANTS = {
  TRANSLATION_KEYS: {
    NAMESPACE: 'dashboard',
    SUBTITLE: 'subtitle',
  },
  SEARCH: {
    PLACEHOLDER_DESKTOP: 'Search commands & pages...',
    PLACEHOLDER_MOBILE: 'Search...',
    ARIA_LABEL: 'Open command palette (Ctrl+K)',
    TITLE: 'Open Command Palette (Ctrl+K)',
    KEYBOARD_SHORTCUT: {
      CTRL: 'Ctrl',
      KEY: 'K',
    },
  },
  SIDEBAR_TOGGLE: {
    MOBILE_MENU_ARIA: 'Toggle mobile menu drawer',
    EXPAND: 'Expand sidebar',
    COLLAPSE: 'Collapse sidebar',
  },
} as const;
