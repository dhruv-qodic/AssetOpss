import { useTranslation } from 'react-i18next';
import { Menu, PanelLeftClose, PanelLeftOpen, Search } from 'lucide-react';
import UserDropdown from '@/components/common/UserDropdown';
import NotificationDropdown from '@/components/common/NotificationDropdown';
import ThemeDropdown from '@/components/common/ThemeDropdown';
import { useSidebar } from '@/components/ui/sidebar';
import { useCommandPaletteStore } from '@/store/useCommandPaletteStore';
import { NAVBAR_CONSTANTS } from '@/components/common/constants/Navbar.constants';

/**
 * @description: Navbar component for the top header containing sidebar toggles, title, notifications, and user profile
 * @returns {React.ReactElement} React navbar header component
 */
function Navbar() {
  const { state, toggleSidebar, setOpenMobile } = useSidebar();
  const { t: translateDashboard } = useTranslation(NAVBAR_CONSTANTS.TRANSLATION_KEYS.NAMESPACE);
  const openCommandPalette = useCommandPaletteStore((state) => state.open);

  const isCollapsed = state === 'collapsed';

  return (
    <header className="sticky top-0 z-40 bg-navbar border-b border-navbar-border h-16 flex items-center justify-between px-6 shrink-0 select-none transition-colors shadow-2xs">
      <div className="flex items-center gap-3">
        {/* Mobile Hamburger Button to trigger Sheet Drawer */}
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setOpenMobile((previousOpen) => !previousOpen)}
            className="p-2 rounded-lg hover:bg-primary/10 text-slate-700 dark:text-foreground transition-colors cursor-pointer"
            aria-label={NAVBAR_CONSTANTS.SIDEBAR_TOGGLE.MOBILE_MENU_ARIA}
          >
            <Menu className="size-5" />
          </button>
        </div>

        {/* Desktop Sidebar Collapse / Expand Toggle Button */}
        <button
          type="button"
          onClick={toggleSidebar}
          className="hidden lg:flex items-center justify-center p-2 text-slate-600 hover:text-primary hover:bg-primary/10 dark:text-slate-300 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          title={
            isCollapsed
              ? NAVBAR_CONSTANTS.SIDEBAR_TOGGLE.EXPAND
              : NAVBAR_CONSTANTS.SIDEBAR_TOGGLE.COLLAPSE
          }
          aria-label={
            isCollapsed
              ? NAVBAR_CONSTANTS.SIDEBAR_TOGGLE.EXPAND
              : NAVBAR_CONSTANTS.SIDEBAR_TOGGLE.COLLAPSE
          }
        >
          {isCollapsed ? (
            <PanelLeftOpen className="size-5" />
          ) : (
            <PanelLeftClose className="size-5" />
          )}
        </button>

        <div className="hidden lg:block">
          <h1 className="text-xl font-bold tracking-tight text-navbar-foreground">
            {translateDashboard(NAVBAR_CONSTANTS.TRANSLATION_KEYS.SUBTITLE)}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Command Palette Trigger Button */}
        <button
          type="button"
          onClick={openCommandPalette}
          className="flex items-center gap-2 rounded-xl border border-border/80 bg-background/60 hover:bg-muted/80 px-2.5 sm:px-3 py-1.5 text-xs text-muted-foreground transition-all shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer"
          aria-label={NAVBAR_CONSTANTS.SEARCH.ARIA_LABEL}
          title={NAVBAR_CONSTANTS.SEARCH.TITLE}
        >
          <Search className="size-3.5 text-slate-500" />
          <span className="hidden md:inline font-medium">
            {NAVBAR_CONSTANTS.SEARCH.PLACEHOLDER_DESKTOP}
          </span>
          <span className="md:hidden font-medium">
            {NAVBAR_CONSTANTS.SEARCH.PLACEHOLDER_MOBILE}
          </span>
          <kbd className="pointer-events-none hidden sm:inline-flex h-5 select-none items-center gap-0.5 rounded border border-border bg-muted/60 px-1.5 font-mono text-[10px] font-semibold text-muted-foreground">
            <span>{NAVBAR_CONSTANTS.SEARCH.KEYBOARD_SHORTCUT.CTRL}</span>
            <span>{NAVBAR_CONSTANTS.SEARCH.KEYBOARD_SHORTCUT.KEY}</span>
          </kbd>
        </button>

        <ThemeDropdown />

        <div className="h-6 w-px bg-navbar-border shrink-0" aria-hidden="true" />

        <NotificationDropdown />

        <div className="h-6 w-px bg-navbar-border shrink-0" aria-hidden="true" />

        <UserDropdown />
      </div>
    </header>
  );
}

export default Navbar;
