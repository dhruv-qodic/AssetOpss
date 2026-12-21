import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Building2,
  UserCheck,
  CheckCircle2,
  History,
  BarChart,
  Settings,
  PlusCircle,
  ArrowRightLeft,
  UserPlus,
  Moon,
  Sun,
  LogOut,
  Lock,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
} from '@/components/ui/command';
import { useKeyboardShortcut } from '@/hooks/useKeyboardShortcut';
import { usePermission } from '@/hooks/usePermission';
import { useCommandPaletteStore } from '@/store/useCommandPaletteStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import type { Permission } from '@/types/permissions';
import {
  COMMAND_PALETTE_I18N_NAMESPACES,
  COMMAND_PALETTE_CATEGORIES,
  type CommandPaletteCategory,
  COMMAND_PALETTE_COMMAND_IDS,
  COMMAND_PALETTE_PATHS,
  COMMAND_PALETTE_SHORTCUTS,
  COMMAND_PALETTE_KEYS,
  COMMAND_PALETTE_THEMES,
  COMMAND_PALETTE_ROLES,
  COMMAND_PALETTE_SCROLL,
  COMMAND_PALETTE_PERMISSIONS,
  COMMAND_PALETTE_TRANSLATION_KEYS,
  COMMAND_PALETTE_DEFAULT_TITLES,
  COMMAND_PALETTE_KEYWORDS,
  COMMAND_PALETTE_UI,
} from '@/components/common/constants/CommandPalette.constants';

export interface CommandDefinition {
  id: string;
  title: string;
  category: CommandPaletteCategory;
  icon: LucideIcon;
  keywords?: readonly string[] | string[];
  shortcut?: string;
  path?: string;
  permission?: Permission;
  action?: () => void;
}

export interface CommandPaletteProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * If true (default), commands the user doesn't have permissions for are hidden.
   * If false, unauthorized commands are rendered as disabled with a lock indicator.
   */
  filterUnauthorized?: boolean;
}

/**
 * @description: Global command palette modal dialog supporting fast keyboard navigation, search, and shortcuts
 * @param {CommandPaletteProps} props - Component properties for command palette
 * @returns {JSX.Element} Interactive command dialog modal
 */
export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  filterUnauthorized = true,
}) => {
  const storeIsOpen = useCommandPaletteStore((state) => state.isOpen);
  const storeSetIsOpen = useCommandPaletteStore((state) => state.setIsOpen);

  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : storeIsOpen;

  const setOpen = useCallback(
    (newOpen: boolean) => {
      if (isControlled) {
        controlledOnOpenChange?.(newOpen);
      } else {
        storeSetIsOpen(newOpen);
      }
    },
    [isControlled, controlledOnOpenChange, storeSetIsOpen],
  );

  const navigate = useNavigate();
  const { canAccessRoute, hasPermission } = usePermission();
  const { theme, resolvedTheme, toggleTheme } = useThemeStore();
  const userRole = useAuthStore((state) => state.user?.role);
  const logout = useAuthStore((state) => state.logout);
  const openAddAssetModal = useAssetStore((state) => state.openAddModal);
  const openAllocateAssetModal = useAssetStore((state) => state.openAllocateModal);
  const openAddEmployeeModal = useEmployeeStore((state) => state.openAddModal);

  const { t: translateSidebar } = useTranslation(COMMAND_PALETTE_I18N_NAMESPACES.SETTING);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  // Global Ctrl+K / Cmd+K shortcut listener
  useKeyboardShortcut(
    {
      key: COMMAND_PALETTE_SHORTCUTS.GLOBAL_TOGGLE_KEY,
      ctrlOrMeta: true,
      ignoreInputs: false,
    },
    (event) => {
      event.preventDefault();
      setOpen(!isOpen);
    },
  );

  // Reset search query and selection when dialog opens or closes
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Master list of all commands across AssetOps
  const allCommands = useMemo<CommandDefinition[]>(() => {
    const isDark =
      (theme === COMMAND_PALETTE_THEMES.SYSTEM ? resolvedTheme : theme) ===
      COMMAND_PALETTE_THEMES.DARK;

    if (userRole === COMMAND_PALETTE_ROLES.EMPLOYEE) {
      return [
        {
          id: COMMAND_PALETTE_COMMAND_IDS.NAV_EMPLOYEE_DASHBOARD,
          title: COMMAND_PALETTE_DEFAULT_TITLES.EMPLOYEE_DASHBOARD,
          category: COMMAND_PALETTE_CATEGORIES.PAGES,
          path: COMMAND_PALETTE_PATHS.EMPLOYEE_DASHBOARD,
          icon: LayoutDashboard,
          keywords: COMMAND_PALETTE_KEYWORDS.EMPLOYEE_DASHBOARD,
        },
        {
          id: COMMAND_PALETTE_COMMAND_IDS.NAV_EMPLOYEE_ASSETS,
          title: COMMAND_PALETTE_DEFAULT_TITLES.EMPLOYEE_ASSETS,
          category: COMMAND_PALETTE_CATEGORIES.PAGES,
          path: COMMAND_PALETTE_PATHS.EMPLOYEE_ASSETS,
          icon: Building2,
          keywords: COMMAND_PALETTE_KEYWORDS.EMPLOYEE_ASSETS,
        },
        {
          id: COMMAND_PALETTE_COMMAND_IDS.NAV_EMPLOYEE_REQUESTS,
          title: COMMAND_PALETTE_DEFAULT_TITLES.EMPLOYEE_REQUESTS,
          category: COMMAND_PALETTE_CATEGORIES.PAGES,
          path: COMMAND_PALETTE_PATHS.EMPLOYEE_REQUESTS,
          icon: CheckCircle2,
          keywords: COMMAND_PALETTE_KEYWORDS.EMPLOYEE_REQUESTS,
        },
        {
          id: COMMAND_PALETTE_COMMAND_IDS.NAV_EMPLOYEE_HISTORY,
          title: COMMAND_PALETTE_DEFAULT_TITLES.EMPLOYEE_HISTORY,
          category: COMMAND_PALETTE_CATEGORIES.PAGES,
          path: COMMAND_PALETTE_PATHS.EMPLOYEE_HISTORY,
          icon: History,
          keywords: COMMAND_PALETTE_KEYWORDS.EMPLOYEE_HISTORY,
        },
        {
          id: COMMAND_PALETTE_COMMAND_IDS.NAV_EMPLOYEE_PROFILE,
          title: COMMAND_PALETTE_DEFAULT_TITLES.EMPLOYEE_PROFILE,
          category: COMMAND_PALETTE_CATEGORIES.PAGES,
          path: COMMAND_PALETTE_PATHS.EMPLOYEE_PROFILE,
          icon: UserCheck,
          keywords: COMMAND_PALETTE_KEYWORDS.EMPLOYEE_PROFILE,
        },
        // Preferences & Account
        {
          id: COMMAND_PALETTE_COMMAND_IDS.ACTION_TOGGLE_THEME,
          title: isDark
            ? COMMAND_PALETTE_DEFAULT_TITLES.SWITCH_TO_LIGHT
            : COMMAND_PALETTE_DEFAULT_TITLES.SWITCH_TO_DARK,
          category: COMMAND_PALETTE_CATEGORIES.PREFERENCES,
          icon: isDark ? Sun : Moon,
          keywords: COMMAND_PALETTE_KEYWORDS.THEME_TOGGLE,
          action: () => {
            toggleTheme();
          },
        },
        {
          id: COMMAND_PALETTE_COMMAND_IDS.ACTION_LOGOUT,
          title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.LOGOUT, {
            defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.LOGOUT,
          }),
          category: COMMAND_PALETTE_CATEGORIES.ACCOUNT,
          icon: LogOut,
          keywords: COMMAND_PALETTE_KEYWORDS.LOGOUT,
          action: () => {
            void logout().then(() => {
              void navigate(COMMAND_PALETTE_PATHS.LOGIN);
            });
          },
        },
      ];
    }

    return [
      // Navigation / Pages
      {
        id: COMMAND_PALETTE_COMMAND_IDS.NAV_DASHBOARD,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.DASHBOARD, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.DASHBOARD,
        }),
        category: COMMAND_PALETTE_CATEGORIES.PAGES,
        path: COMMAND_PALETTE_PATHS.DASHBOARD,
        icon: LayoutDashboard,
        permission: COMMAND_PALETTE_PERMISSIONS.VIEW_DASHBOARD,
        keywords: COMMAND_PALETTE_KEYWORDS.DASHBOARD,
        shortcut: COMMAND_PALETTE_SHORTCUTS.DASHBOARD,
      },
      {
        id: COMMAND_PALETTE_COMMAND_IDS.NAV_ASSETS,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.ASSETS, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.ASSETS,
        }),
        category: COMMAND_PALETTE_CATEGORIES.PAGES,
        path: COMMAND_PALETTE_PATHS.ASSETS,
        icon: Building2,
        permission: COMMAND_PALETTE_PERMISSIONS.VIEW_ASSETS,
        keywords: COMMAND_PALETTE_KEYWORDS.ASSETS,
        shortcut: COMMAND_PALETTE_SHORTCUTS.ASSETS,
      },
      {
        id: COMMAND_PALETTE_COMMAND_IDS.NAV_EMPLOYEES,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.EMPLOYEES, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.EMPLOYEES,
        }),
        category: COMMAND_PALETTE_CATEGORIES.PAGES,
        path: COMMAND_PALETTE_PATHS.EMPLOYEES,
        icon: UserCheck,
        permission: COMMAND_PALETTE_PERMISSIONS.VIEW_EMPLOYEES,
        keywords: COMMAND_PALETTE_KEYWORDS.EMPLOYEES,
        shortcut: COMMAND_PALETTE_SHORTCUTS.EMPLOYEES,
      },
      {
        id: COMMAND_PALETTE_COMMAND_IDS.NAV_ALLOCATIONS,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.ALLOCATIONS, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.ALLOCATIONS,
        }),
        category: COMMAND_PALETTE_CATEGORIES.PAGES,
        path: COMMAND_PALETTE_PATHS.ALLOCATIONS,
        icon: CheckCircle2,
        permission: COMMAND_PALETTE_PERMISSIONS.ALLOCATE_ASSET,
        keywords: COMMAND_PALETTE_KEYWORDS.ALLOCATIONS,
        shortcut: COMMAND_PALETTE_SHORTCUTS.ALLOCATIONS,
      },
      {
        id: COMMAND_PALETTE_COMMAND_IDS.NAV_ACTIVE_ALLOCATIONS,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.ACTIVE_ALLOCATIONS, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.ACTIVE_ALLOCATIONS,
        }),
        category: COMMAND_PALETTE_CATEGORIES.PAGES,
        path: COMMAND_PALETTE_PATHS.ACTIVE_ALLOCATIONS,
        icon: CheckCircle2,
        permission: COMMAND_PALETTE_PERMISSIONS.ALLOCATE_ASSET,
        keywords: COMMAND_PALETTE_KEYWORDS.ACTIVE_ALLOCATIONS,
      },
      {
        id: COMMAND_PALETTE_COMMAND_IDS.NAV_MAINTENANCE,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.MAINTENANCE, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.MAINTENANCE,
        }),
        category: COMMAND_PALETTE_CATEGORIES.PAGES,
        path: COMMAND_PALETTE_PATHS.MAINTENANCE,
        icon: Wrench,
        permission: COMMAND_PALETTE_PERMISSIONS.VIEW_MAINTENANCE,
        keywords: COMMAND_PALETTE_KEYWORDS.MAINTENANCE,
        shortcut: COMMAND_PALETTE_SHORTCUTS.MAINTENANCE,
      },
      {
        id: COMMAND_PALETTE_COMMAND_IDS.NAV_HISTORY,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.HISTORY, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.HISTORY,
        }),
        category: COMMAND_PALETTE_CATEGORIES.PAGES,
        path: COMMAND_PALETTE_PATHS.HISTORY,
        icon: History,
        permission: COMMAND_PALETTE_PERMISSIONS.VIEW_HISTORY,
        keywords: COMMAND_PALETTE_KEYWORDS.HISTORY,
        shortcut: COMMAND_PALETTE_SHORTCUTS.HISTORY,
      },
      {
        id: COMMAND_PALETTE_COMMAND_IDS.NAV_REPORTS,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.REPORTS, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.REPORTS,
        }),
        category: COMMAND_PALETTE_CATEGORIES.PAGES,
        path: COMMAND_PALETTE_PATHS.REPORTS,
        icon: BarChart,
        permission: COMMAND_PALETTE_PERMISSIONS.VIEW_REPORTS,
        keywords: COMMAND_PALETTE_KEYWORDS.REPORTS,
        shortcut: COMMAND_PALETTE_SHORTCUTS.REPORTS,
      },
      {
        id: COMMAND_PALETTE_COMMAND_IDS.NAV_SETTINGS,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.SETTINGS, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.SETTINGS,
        }),
        category: COMMAND_PALETTE_CATEGORIES.PAGES,
        path: COMMAND_PALETTE_PATHS.SETTINGS,
        icon: Settings,
        permission: COMMAND_PALETTE_PERMISSIONS.MANAGE_SETTINGS,
        keywords: COMMAND_PALETTE_KEYWORDS.SETTINGS,
        shortcut: COMMAND_PALETTE_SHORTCUTS.SETTINGS,
      },

      // Common Actions
      {
        id: COMMAND_PALETTE_COMMAND_IDS.ACTION_ADD_ASSET,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.ADD_ASSET, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.ADD_ASSET,
        }),
        category: COMMAND_PALETTE_CATEGORIES.ACTIONS,
        icon: PlusCircle,
        permission: COMMAND_PALETTE_PERMISSIONS.CREATE_ASSET,
        keywords: COMMAND_PALETTE_KEYWORDS.ADD_ASSET,
        action: () => {
          openAddAssetModal();
        },
      },
      {
        id: COMMAND_PALETTE_COMMAND_IDS.ACTION_ALLOCATE_ASSET,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.ALLOCATE_ASSET, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.ALLOCATE_ASSET,
        }),
        category: COMMAND_PALETTE_CATEGORIES.ACTIONS,
        icon: ArrowRightLeft,
        permission: COMMAND_PALETTE_PERMISSIONS.ALLOCATE_ASSET,
        keywords: COMMAND_PALETTE_KEYWORDS.ALLOCATE_ASSET,
        action: () => {
          openAllocateAssetModal();
        },
      },
      {
        id: COMMAND_PALETTE_COMMAND_IDS.ACTION_ADD_EMPLOYEE,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.ADD_EMPLOYEE, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.ADD_EMPLOYEE,
        }),
        category: COMMAND_PALETTE_CATEGORIES.ACTIONS,
        icon: UserPlus,
        permission: COMMAND_PALETTE_PERMISSIONS.MANAGE_EMPLOYEES,
        keywords: COMMAND_PALETTE_KEYWORDS.ADD_EMPLOYEE,
        action: () => {
          openAddEmployeeModal();
        },
      },

      // Preferences & Account
      {
        id: COMMAND_PALETTE_COMMAND_IDS.ACTION_TOGGLE_THEME,
        title: isDark
          ? COMMAND_PALETTE_DEFAULT_TITLES.SWITCH_TO_LIGHT
          : COMMAND_PALETTE_DEFAULT_TITLES.SWITCH_TO_DARK,
        category: COMMAND_PALETTE_CATEGORIES.PREFERENCES,
        icon: isDark ? Sun : Moon,
        keywords: COMMAND_PALETTE_KEYWORDS.THEME_TOGGLE,
        action: () => {
          toggleTheme();
        },
      },
      {
        id: COMMAND_PALETTE_COMMAND_IDS.ACTION_LOGOUT,
        title: translateSidebar(COMMAND_PALETTE_TRANSLATION_KEYS.LOGOUT, {
          defaultValue: COMMAND_PALETTE_DEFAULT_TITLES.LOGOUT,
        }),
        category: COMMAND_PALETTE_CATEGORIES.ACCOUNT,
        icon: LogOut,
        keywords: COMMAND_PALETTE_KEYWORDS.LOGOUT,
        action: () => {
          void logout().then(() => {
            void navigate(COMMAND_PALETTE_PATHS.LOGIN);
          });
        },
      },
    ];
  }, [
    userRole,
    translateSidebar,
    theme,
    resolvedTheme,
    toggleTheme,
    logout,
    navigate,
    openAddAssetModal,
    openAllocateAssetModal,
    openAddEmployeeModal,
  ]);

  /**
   * @description: Determine whether user role possesses required permissions to run a command
   * @param {CommandDefinition} cmd - Command definition to evaluate
   * @returns {boolean} True if authorized, otherwise false
   */
  const isCommandAuthorized = useCallback(
    (cmd: CommandDefinition): boolean => {
      // 1. Check path route permission
      if (cmd.path && !canAccessRoute(cmd.path)) {
        return false;
      }
      // 2. Check explicit required permission
      if (cmd.permission && !hasPermission(cmd.permission)) {
        return false;
      }
      return true;
    },
    [canAccessRoute, hasPermission],
  );

  // Filter commands by search query and role-based permissions
  const filteredCommands = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return allCommands
      .map((cmd) => {
        const isAuthorized = isCommandAuthorized(cmd);
        return {
          ...cmd,
          isAuthorized,
        };
      })
      .filter((cmd) => {
        // RBAC filtering
        if (filterUnauthorized && !cmd.isAuthorized) {
          return false;
        }

        // Search matching
        if (!query) return true;

        const matchesTitle = cmd.title.toLowerCase().includes(query);
        const matchesCategory = cmd.category.toLowerCase().includes(query);
        const matchesKeywords =
          cmd.keywords?.some((keyword) => keyword.toLowerCase().includes(query)) ?? false;
        const matchesPath = cmd.path?.toLowerCase().includes(query) ?? false;

        return matchesTitle || matchesCategory || matchesKeywords || matchesPath;
      });
  }, [allCommands, searchQuery, filterUnauthorized, isCommandAuthorized]);

  // Enabled commands available for keyboard selection
  const enabledCommands = useMemo(() => {
    return filteredCommands.filter((cmd) => cmd.isAuthorized);
  }, [filteredCommands]);

  // Reset selected index when filtered list changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery, filterUnauthorized]);

  /**
   * @description: Execute navigation or callback action associated with selected command
   * @param {CommandDefinition & { isAuthorized?: boolean }} cmd - Command to execute
   * @returns {void}
   */
  const executeCommand = useCallback(
    (cmd: CommandDefinition & { isAuthorized?: boolean }) => {
      if (cmd.isAuthorized === false) {
        return;
      }

      setOpen(false);

      if (cmd.path) {
        void navigate(cmd.path);
      } else if (cmd.action) {
        cmd.action();
      }
    },
    [navigate, setOpen],
  );

  /**
   * @description: Handle keyboard navigation (Arrow Up/Down, Enter) inside command palette
   * @param {React.KeyboardEvent} event - Keyboard event
   * @returns {void}
   */
  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (enabledCommands.length === 0) return;

      if (event.key === COMMAND_PALETTE_KEYS.ARROW_DOWN) {
        event.preventDefault();
        setSelectedIndex((previousIndex) => (previousIndex + 1) % enabledCommands.length);
      } else if (event.key === COMMAND_PALETTE_KEYS.ARROW_UP) {
        event.preventDefault();
        setSelectedIndex(
          (previousIndex) => (previousIndex - 1 + enabledCommands.length) % enabledCommands.length,
        );
      } else if (event.key === COMMAND_PALETTE_KEYS.ENTER) {
        event.preventDefault();
        const selectedCommand = enabledCommands[selectedIndex];
        executeCommand(selectedCommand);
      } else if (event.key === COMMAND_PALETTE_KEYS.HOME) {
        event.preventDefault();
        setSelectedIndex(0);
      } else if (event.key === COMMAND_PALETTE_KEYS.END) {
        event.preventDefault();
        setSelectedIndex(enabledCommands.length - 1);
      }
    },
    [enabledCommands, selectedIndex, executeCommand],
  );

  // Group commands by category for structured rendering
  const groupedCommands = useMemo(() => {
    const groups: Partial<
      Record<CommandDefinition['category'], (CommandDefinition & { isAuthorized: boolean })[]>
    > = {};
    for (const cmd of filteredCommands) {
      const existing = groups[cmd.category];
      if (!existing) {
        groups[cmd.category] = [cmd];
      } else {
        existing.push(cmd);
      }
    }
    return groups;
  }, [filteredCommands]);

  // Ensure active element scrolls into view when navigating via keyboard
  useEffect(() => {
    const listEl = listRef.current;
    if (!listEl) return;
    const selectedEl = listEl.querySelector<HTMLElement>(COMMAND_PALETTE_UI.SELECTED_ITEM_SELECTOR);
    if (selectedEl && typeof selectedEl.scrollIntoView === 'function') {
      selectedEl.scrollIntoView({ block: COMMAND_PALETTE_SCROLL.BLOCK_NEAREST });
    }
  }, [selectedIndex]);

  const activeCommandId = enabledCommands[selectedIndex]?.id;

  return (
    <CommandDialog open={isOpen} onOpenChange={setOpen}>
      <div onKeyDown={handleKeyDown} className="flex flex-col h-full">
        {/* Search Input Bar */}
        <CommandInput
          value={searchQuery}
          onValueChange={setSearchQuery}
          onClear={() => setSearchQuery('')}
          placeholder={COMMAND_PALETTE_UI.PLACEHOLDER}
          aria-activedescendant={activeCommandId}
          autoFocus
        />

        {/* Command Items List */}
        <CommandList ref={listRef} id={COMMAND_PALETTE_UI.LIST_ID}>
          {filteredCommands.length === 0 ? (
            <CommandEmpty>
              {COMMAND_PALETTE_UI.EMPTY_MESSAGE_PREFIX}
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {searchQuery}
              </span>
              {COMMAND_PALETTE_UI.EMPTY_MESSAGE_SUFFIX}
            </CommandEmpty>
          ) : (
            Object.entries(groupedCommands).map(([category, items]) => (
              <CommandGroup key={category} heading={category}>
                {items.map((cmd) => {
                  const Icon = cmd.icon;
                  const isEnabled = cmd.isAuthorized;
                  const isSelected = isEnabled && enabledCommands[selectedIndex]?.id === cmd.id;

                  return (
                    <CommandItem
                      key={cmd.id}
                      id={cmd.id}
                      disabled={!isEnabled}
                      selected={isSelected}
                      onSelect={() => executeCommand(cmd)}
                      onMouseEnter={() => {
                        if (isEnabled) {
                          const index = enabledCommands.findIndex(
                            (commandItem) => commandItem.id === cmd.id,
                          );
                          if (index !== -1) setSelectedIndex(index);
                        }
                      }}
                    >
                      <div className="flex items-center justify-center size-6 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                        <Icon className="size-3.5" />
                      </div>

                      <span className="flex-1 truncate">{cmd.title}</span>

                      {!isEnabled ? (
                        <span className="flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-slate-600">
                          <Lock className="size-3" />
                          <span>{COMMAND_PALETTE_UI.RESTRICTED_BADGE}</span>
                        </span>
                      ) : cmd.shortcut ? (
                        <CommandShortcut>{cmd.shortcut}</CommandShortcut>
                      ) : null}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))
          )}
        </CommandList>

        {/* Footer Navigation Hints */}
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800 px-4 py-2.5 text-[11px] text-slate-400 dark:text-slate-500 bg-slate-50/70 dark:bg-slate-950/40">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 font-mono text-[10px]">
                {COMMAND_PALETTE_UI.FOOTER.ARROW_UP}
              </kbd>
              <kbd className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 font-mono text-[10px]">
                {COMMAND_PALETTE_UI.FOOTER.ARROW_DOWN}
              </kbd>
              <span className="ml-0.5">{COMMAND_PALETTE_UI.FOOTER.NAVIGATE}</span>
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 font-mono text-[10px]">
                {COMMAND_PALETTE_UI.FOOTER.ENTER}
              </kbd>
              <span className="ml-0.5">{COMMAND_PALETTE_UI.FOOTER.SELECT}</span>
            </span>
          </div>

          <span className="flex items-center gap-1">
            <kbd className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 font-mono text-[10px]">
              {COMMAND_PALETTE_UI.FOOTER.ESCAPE}
            </kbd>
            <span className="ml-0.5">{COMMAND_PALETTE_UI.FOOTER.CLOSE}</span>
          </span>
        </div>
      </div>
    </CommandDialog>
  );
};

export default CommandPalette;
