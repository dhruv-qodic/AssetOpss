import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ChevronDown,
  ChevronRight,
  Layers,
  LogOutIcon,
  ShieldCheck,
  UserCheck,
  Eye,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';
import { usePermission } from '@/hooks/usePermission';
import { Separator } from '@/components/ui/separator';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  SidebarSkeleton,
  useSidebar,
} from '@/components/ui/sidebar';

import type { Permission } from '@/types/permissions';

import {
  SIDEBAR_GROUPS as sidebarGroups,
  EMPLOYEE_SIDEBAR_GROUPS as employeeSidebarGroups,
  SIDEBAR_CONSTANTS,
  type SidebarAction,
  type SidebarChild,
  type SidebarItem,
} from '@/components/common/constants/Sidebar.constants';

export interface SidebarProps {
  isLoading?: boolean;
}

/**
 * @description: Application navigation sidebar supporting desktop collapsed/expanded modes, responsive mobile drawer, and role-based menu filtering
 * @param {SidebarProps} props - SidebarProps containing optional isLoading indicator
 * @returns {React.ReactElement} React sidebar navigation element
 */
function Sidebar({ isLoading = false }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const openAddModal = useAssetStore((state) => state.openAddModal);
  const openAllocateModal = useAssetStore((state) => state.openAllocateModal);
  const openAddEmployeeModal = useEmployeeStore((state) => state.openAddModal);
  const employeeRequests = useEmployeePortalStore((state) => state.requests);
  const pendingRequestsCount = employeeRequests.filter(
    (request) => request.status === SIDEBAR_CONSTANTS.STATUS.PENDING,
  ).length;
  const { canAccessRoute, hasPermission } = usePermission();

  const { state, isMobile, openMobile, setOpenMobile } = useSidebar();
  const isCollapsed = isMobile ? false : state === SIDEBAR_CONSTANTS.STATE.COLLAPSED;
  const activeSidebarGroups =
    user?.role === SIDEBAR_CONSTANTS.ROLES.EMPLOYEE ? employeeSidebarGroups : sidebarGroups;

  const { t: translateSidebar } = useTranslation(SIDEBAR_CONSTANTS.TRANSLATION_NAMESPACES.SETTING);
  const { t: translateAuth } = useTranslation(SIDEBAR_CONSTANTS.TRANSLATION_NAMESPACES.AUTH);

  const logoutLabel = translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.LOGOUT, {
    defaultValue: translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.LOGOUT_FALLBACK, {
      defaultValue: SIDEBAR_CONSTANTS.DEFAULTS.LOGOUT,
    }),
  });

  const getGroupLabel = (label: string) => {
    switch (label) {
      case SIDEBAR_CONSTANTS.GROUP_LABELS.MAIN:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.MAIN);
      case SIDEBAR_CONSTANTS.GROUP_LABELS.ASSET_MANAGEMENT:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.ASSET_MANAGEMENT);
      case SIDEBAR_CONSTANTS.GROUP_LABELS.ANALYTICS:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.ANALYTICS);
      case SIDEBAR_CONSTANTS.GROUP_LABELS.SYSTEM:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.SYSTEM);
      case SIDEBAR_CONSTANTS.GROUP_LABELS.EMPLOYEE_PORTAL:
        return SIDEBAR_CONSTANTS.GROUP_LABELS.EMPLOYEE_PORTAL;
      default:
        return label;
    }
  };

  const getItemName = (name: string) => {
    switch (name) {
      case SIDEBAR_CONSTANTS.ITEM_NAMES.DASHBOARD:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.DASHBOARD);
      case SIDEBAR_CONSTANTS.ITEM_NAMES.ASSETS:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.ASSETS);
      case SIDEBAR_CONSTANTS.ITEM_NAMES.EMPLOYEES:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.EMPLOYEES);
      case SIDEBAR_CONSTANTS.ITEM_NAMES.ALLOCATIONS:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.ALLOCATIONS);
      case SIDEBAR_CONSTANTS.ITEM_NAMES.HISTORY:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.HISTORY);
      case SIDEBAR_CONSTANTS.ITEM_NAMES.REPORTS:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.REPORTS);
      case SIDEBAR_CONSTANTS.ITEM_NAMES.SETTINGS:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.SETTINGS);
      case SIDEBAR_CONSTANTS.ITEM_NAMES.MAINTENANCE:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.MAINTENANCE, {
          defaultValue: SIDEBAR_CONSTANTS.DEFAULTS.MAINTENANCE,
        });
      case SIDEBAR_CONSTANTS.ITEM_NAMES.MY_ASSETS:
        return SIDEBAR_CONSTANTS.ITEM_NAMES.MY_ASSETS;
      case SIDEBAR_CONSTANTS.ITEM_NAMES.REPORTS_AND_REQUESTS:
        return SIDEBAR_CONSTANTS.ITEM_NAMES.REPORTS_AND_REQUESTS;
      case SIDEBAR_CONSTANTS.ITEM_NAMES.PROFILE:
        return SIDEBAR_CONSTANTS.ITEM_NAMES.PROFILE;
      default:
        return name;
    }
  };

  const getChildName = (name: string) => {
    switch (name) {
      case SIDEBAR_CONSTANTS.CHILD_NAMES.ADD_ASSET:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.ADD_ASSET);
      case SIDEBAR_CONSTANTS.CHILD_NAMES.ALLOCATE_ASSET:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.ALLOCATE_ASSET);
      case SIDEBAR_CONSTANTS.CHILD_NAMES.ADD_EMPLOYEES:
      case SIDEBAR_CONSTANTS.CHILD_NAMES.ADD_EMPLOYEE:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.ADD_EMPLOYEE);
      case SIDEBAR_CONSTANTS.CHILD_NAMES.NEW_ALLOCATION:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.NEW_ALLOCATION);
      case SIDEBAR_CONSTANTS.CHILD_NAMES.ACTIVE_ALLOCATIONS:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.ACTIVE_ALLOCATIONS);
      case SIDEBAR_CONSTANTS.CHILD_NAMES.ASSET_REQUESTS:
        return SIDEBAR_CONSTANTS.CHILD_NAMES.ASSET_REQUESTS;
      case SIDEBAR_CONSTANTS.CHILD_NAMES.ORGANIZATION_LISTS:
      case SIDEBAR_CONSTANTS.CHILD_NAMES.ORGANIZATION_LIST:
        return translateSidebar(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.ORGANIZATION_LISTS, {
          defaultValue: SIDEBAR_CONSTANTS.DEFAULTS.ORGANIZATION_LISTS,
        });
      default:
        return name;
    }
  };

  const [desktopExpandedItems, setDesktopExpandedItems] = useState<Record<string, boolean>>({
    Assets: false,
    Employees: false,
    Allocations: false,
    Settings: false,
  });

  const [mobileExpandedItems, setMobileExpandedItems] = useState<Record<string, boolean>>({
    Assets: false,
    Employees: false,
    Allocations: false,
    Settings: false,
  });

  /**
   * @description: Auto-expand menu when on child routes
   */
  useEffect(() => {
    if (location.pathname.startsWith('/settings')) {
      setDesktopExpandedItems((previousItems) => ({ ...previousItems, Settings: true }));
      setMobileExpandedItems((previousItems) => ({ ...previousItems, Settings: true }));
    }
    if (location.pathname.startsWith('/assets/requests')) {
      setDesktopExpandedItems((previousItems) => ({ ...previousItems, Assets: true }));
      setMobileExpandedItems((previousItems) => ({ ...previousItems, Assets: true }));
    }
  }, [location.pathname]);

  /**
   * @description: Close mobile sheet when location route changes
   */
  const prevPathnameRef = React.useRef(location.pathname);
  useEffect(() => {
    if (prevPathnameRef.current !== location.pathname) {
      prevPathnameRef.current = location.pathname;
      setOpenMobile(false);
    }
  }, [location.pathname, setOpenMobile]);

  /**
   * @description: Handle ESC key for mobile sheet
   */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && openMobile) {
        setOpenMobile(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [openMobile, setOpenMobile]);

  /**
   * @description: Logs out the current user, closes mobile sidebar, and navigates to login
   * @returns {void}
   */
  const handleLogout = () => {
    void logout().then(() => {
      setOpenMobile(false);
      toast.success(translateAuth(SIDEBAR_CONSTANTS.TRANSLATION_KEYS.AUTH_SIGNED_OUT));
      void navigate(SIDEBAR_CONSTANTS.ROUTES.LOGIN);
    });
  };

  /**
   * @description: Executes quick action modal triggers (e.g. Add Asset, Allocate Asset) if permitted
   * @param {SidebarAction} [action] - SidebarAction identifier
   * @param {Permission} [permission] - Permission required to perform the action
   * @returns {void}
   */
  const handleSubmenuAction = (action?: SidebarAction, permission?: Permission) => {
    if (!action) return;
    if (permission && !hasPermission(permission)) return;

    switch (action) {
      case SIDEBAR_CONSTANTS.ACTIONS.ADD_ASSET:
        openAddModal();
        break;

      case SIDEBAR_CONSTANTS.ACTIONS.ADD_EMPLOYEE:
        openAddEmployeeModal();
        break;

      case SIDEBAR_CONSTANTS.ACTIONS.ALLOCATE_ASSET:
        openAllocateModal();
        break;

      default:
        break;
    }
  };

  /**
   * @description: Checks whether a given navigation path matches the current active URL route
   * @param {string} path - Route URL path to compare against
   * @param {SidebarItem} [item] - Optional parent sidebar item to inspect children
   * @returns {boolean} Boolean true if path is currently active
   */
  const isActive = (path: string, item?: SidebarItem) => {
    if (path === SIDEBAR_CONSTANTS.ROUTES.ROOT) {
      return (
        location.pathname === SIDEBAR_CONSTANTS.ROUTES.ROOT ||
        (user?.role === SIDEBAR_CONSTANTS.ROLES.EMPLOYEE &&
          location.pathname === SIDEBAR_CONSTANTS.ROUTES.EMPLOYEE_DASHBOARD)
      );
    }
    if (path === SIDEBAR_CONSTANTS.ROUTES.EMPLOYEE_DASHBOARD) {
      return (
        location.pathname === SIDEBAR_CONSTANTS.ROUTES.EMPLOYEE_DASHBOARD ||
        location.pathname === SIDEBAR_CONSTANTS.ROUTES.ROOT
      );
    }
    if (path === SIDEBAR_CONSTANTS.ROUTES.EMPLOYEE_ASSETS) {
      return (
        location.pathname === SIDEBAR_CONSTANTS.ROUTES.EMPLOYEE_ASSETS ||
        location.pathname === SIDEBAR_CONSTANTS.ROUTES.EMPLOYEE_MY_ASSETS
      );
    }
    if (path === SIDEBAR_CONSTANTS.ROUTES.EMPLOYEE_REQUESTS) {
      return (
        location.pathname === SIDEBAR_CONSTANTS.ROUTES.EMPLOYEE_REQUESTS ||
        location.pathname === SIDEBAR_CONSTANTS.ROUTES.EMPLOYEE_REPORTS_REQUESTS
      );
    }
    if (path === SIDEBAR_CONSTANTS.ROUTES.EMPLOYEE_PROFILE) {
      return (
        location.pathname === SIDEBAR_CONSTANTS.ROUTES.EMPLOYEE_PROFILE ||
        location.pathname === SIDEBAR_CONSTANTS.ROUTES.PROFILE
      );
    }

    const hasActiveChild = item?.children?.some(
      (child) =>
        child.path &&
        (location.pathname === child.path || location.pathname.startsWith(`${child.path}/`)),
    );
    if (hasActiveChild) {
      return false;
    }

    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  /**
   * @description: Toggles expansion state of accordion submenu items on desktop
   * @param {string} itemName - Name of the menu item to toggle
   * @returns {void}
   */
  const toggleDesktopItem = (itemName: string) => {
    setDesktopExpandedItems((previousItems) => ({
      ...previousItems,
      [itemName]: !previousItems[itemName],
    }));
  };

  /**
   * @description: Toggles expansion state of accordion submenu items on mobile drawer
   * @param {string} itemName - Name of the menu item to toggle
   * @returns {void}
   */
  const toggleMobileItem = (itemName: string) => {
    setMobileExpandedItems((previousItems) => ({
      ...previousItems,
      [itemName]: !previousItems[itemName],
    }));
  };

  /**
   * @description: Filters submenu children to only those the current user is authorized to access
   * @param {SidebarItem} item - Parent sidebar item
   * @returns {SidebarChild[]} Authorized submenu children
   */
  const getAccessibleChildren = (item: SidebarItem): SidebarChild[] => {
    if (!item.children || item.children.length === 0) {
      return [];
    }

    return item.children.filter((child) => {
      if (child.allowedRoles && (!user?.role || !child.allowedRoles.includes(user.role))) {
        return false;
      }
      if (child.permission && !hasPermission(child.permission)) {
        return false;
      }
      if (child.path && !canAccessRoute(child.path)) {
        return false;
      }
      return true;
    });
  };

  /**
   * @description: Returns role-specific badge icon component based on current user role
   * @returns {React.ReactElement | null} React element or null
   */
  const getRoleIcon = () => {
    switch (user?.role) {
      case SIDEBAR_CONSTANTS.ROLES.ADMIN:
        return <ShieldCheck className="size-3.5 text-purple-400" />;

      case SIDEBAR_CONSTANTS.ROLES.MANAGER:
        return <UserCheck className="size-3.5 text-blue-400" />;

      case SIDEBAR_CONSTANTS.ROLES.VIEWER:
        return <Eye className="size-3.5 text-emerald-400" />;

      case SIDEBAR_CONSTANTS.ROLES.EMPLOYEE:
        return <UserCheck className="size-3.5 text-amber-400" />;

      default:
        return null;
    }
  };

  if (isLoading) {
    return <SidebarSkeleton isCollapsed={isCollapsed} />;
  }

  return (
    <>
      <ShadcnSidebar collapsible="icon">
        {/* DESKTOP SIDEBAR CONTAINER */}
        <div className="hidden lg:flex flex-col h-full px-3 pt-6">
          {/* Top Logo Header */}
          <SidebarHeader className="p-0 mb-3 px-2">
            <div className="flex items-center justify-between">
              {!isCollapsed ? (
                <Link to="/" className="flex items-center gap-3 group min-w-0">
                  <div className="bg-sidebar-primary p-2.5 rounded-xl text-sidebar-primary-foreground shadow-md shadow-primary/30 group-hover:scale-105 transition-transform shrink-0">
                    <Layers className="size-5" />
                  </div>

                  <div className="min-w-0">
                    <span className="text-xl font-bold tracking-tight block leading-none text-white truncate">
                      {SIDEBAR_CONSTANTS.DEFAULTS.APP_NAME}
                    </span>

                    <span className="text-[11px] text-sidebar-foreground/70 font-medium flex items-center gap-1 mt-1 truncate">
                      {getRoleIcon()}
                      <span className="truncate">
                        {user?.role || SIDEBAR_CONSTANTS.DEFAULTS.GUEST}
                      </span>
                    </span>
                  </div>
                </Link>
              ) : (
                <SidebarMenuButton
                  tooltip="AssetOps Dashboard"
                  className="p-0 h-auto bg-transparent hover:bg-transparent"
                  render={
                    <Link to="/" className="flex items-center justify-center mx-auto">
                      <div className="bg-sidebar-primary p-2.5 rounded-xl text-sidebar-primary-foreground shadow-md shadow-primary/30">
                        <Layers className="size-5" />
                      </div>
                    </Link>
                  }
                />
              )}
            </div>
          </SidebarHeader>

          <Separator className="mb-3 bg-sidebar-border" />

          {/* DESKTOP NAVIGATION */}
          <SidebarContent className="space-y-4 flex-1 overflow-y-auto pr-0.5 scrollbar-none">
            {activeSidebarGroups.map((group) => {
              const accessibleItems = group.items.filter((item) => canAccessRoute(item.path));

              if (accessibleItems.length === 0) {
                return null;
              }

              return (
                <SidebarGroup key={group.label} className="p-0 space-y-1.5">
                  {/* Group Heading */}
                  {!isCollapsed && (
                    <SidebarGroupLabel className="px-3 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/40 h-auto">
                      {getGroupLabel(group.label)}
                    </SidebarGroupLabel>
                  )}

                  <SidebarGroupContent>
                    <SidebarMenu className="space-y-1.5">
                      {accessibleItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path, item);
                        const accessibleChildren = getAccessibleChildren(item);
                        const hasChildren = accessibleChildren.length > 0;

                        const isExpanded = desktopExpandedItems[item.name] ?? false;

                        return (
                          <SidebarMenuItem
                            key={item.path}
                            className={isCollapsed ? 'flex justify-center w-full' : ''}
                          >
                            <SidebarMenuButton
                              isActive={active}
                              tooltip={getItemName(item.name)}
                              className={
                                active
                                  ? `p-0 h-auto bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground rounded-xl ${
                                      isCollapsed ? 'size-11 mx-auto justify-center' : ''
                                    }`
                                  : `p-0 h-auto bg-transparent hover:bg-sidebar-accent hover:text-white rounded-xl ${
                                      isCollapsed ? 'size-11 mx-auto justify-center' : ''
                                    }`
                              }
                              render={
                                <NavLink
                                  to={item.path}
                                  className={
                                    active
                                      ? `flex items-center ${
                                          isCollapsed
                                            ? 'justify-center size-11 p-0 mx-auto'
                                            : 'gap-3 px-3.5 py-3 w-full'
                                        } rounded-xl bg-sidebar-primary text-sidebar-primary-foreground font-semibold transition-all shadow-md shadow-sidebar-primary/25`
                                      : `flex items-center ${
                                          isCollapsed
                                            ? 'justify-center size-11 p-0 mx-auto'
                                            : 'gap-3 px-3.5 py-3 w-full'
                                        } rounded-xl text-sidebar-foreground/80 hover:text-white hover:bg-sidebar-accent transition-all font-medium`
                                  }
                                >
                                  <Icon className="size-5 shrink-0" />

                                  {!isCollapsed && (
                                    <span className="text-sm truncate flex-1">
                                      {getItemName(item.name)}
                                    </span>
                                  )}
                                </NavLink>
                              }
                            />

                            {!isCollapsed && hasChildren && (
                              <button
                                type="button"
                                onClick={(event) => {
                                  event.preventDefault();
                                  event.stopPropagation();
                                  toggleDesktopItem(item.name);
                                }}
                                className="absolute right-2.5 top-2.5 p-1 rounded-md hover:bg-white/10 cursor-pointer text-sidebar-foreground/70 hover:text-white z-10 transition-colors"
                                aria-label={
                                  isExpanded
                                    ? `Collapse ${getItemName(item.name)}`
                                    : `Expand ${getItemName(item.name)}`
                                }
                              >
                                {isExpanded ? (
                                  <ChevronDown className="size-4" />
                                ) : (
                                  <ChevronRight className="size-4" />
                                )}
                              </button>
                            )}

                            {/* SUBMENU - RBAC ENFORCED */}
                            {!isCollapsed && hasChildren && isExpanded && (
                              <SidebarMenuSub className="ml-8 mt-1 space-y-1 border-l border-sidebar-border pl-2">
                                {accessibleChildren.map((child: SidebarChild) => {
                                  const isChildActive = child.path
                                    ? location.pathname === child.path ||
                                      location.pathname.startsWith(`${child.path}/`)
                                    : false;

                                  return (
                                    <SidebarMenuSubItem key={child.name}>
                                      <SidebarMenuSubButton
                                        type="button"
                                        isActive={isChildActive}
                                        onClick={() => {
                                          if (child.path) {
                                            void navigate(child.path);
                                          } else {
                                            handleSubmenuAction(child.action, child.permission);
                                          }
                                        }}
                                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all text-left group/sub ${
                                          isChildActive
                                            ? 'text-white bg-primary/20 border border-primary/40 font-semibold shadow-xs'
                                            : 'text-sidebar-foreground/70 hover:text-white hover:bg-sidebar-accent cursor-pointer'
                                        }`}
                                      >
                                        <span className="truncate">{getChildName(child.name)}</span>
                                        {child.name ===
                                          SIDEBAR_CONSTANTS.CHILD_NAMES.ASSET_REQUESTS &&
                                          pendingRequestsCount > 0 && (
                                            <span className="ml-auto px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-sidebar-primary text-sidebar-primary-foreground">
                                              {pendingRequestsCount}
                                            </span>
                                          )}
                                      </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                  );
                                })}
                              </SidebarMenuSub>
                            )}
                          </SidebarMenuItem>
                        );
                      })}
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              );
            })}
          </SidebarContent>

          {/* Footer with Logout */}
          <SidebarFooter
            className={`pt-2 pb-2 border-t border-sidebar-border mt-auto ${
              isCollapsed ? 'flex items-center justify-center' : ''
            }`}
          >
            <SidebarMenuButton
              type="button"
              onClick={handleLogout}
              tooltip={logoutLabel}
              className={`h-auto w-full cursor-pointer rounded-xl text-sidebar-foreground/80 hover:text-destructive hover:bg-destructive/10 transition-colors ${
                isCollapsed
                  ? 'justify-center size-11 p-0 mx-auto'
                  : 'justify-start gap-3 px-3.5 py-3'
              }`}
            >
              <LogOutIcon className="size-5 shrink-0" />

              {!isCollapsed && <span className="text-sm font-medium">{logoutLabel}</span>}
            </SidebarMenuButton>
          </SidebarFooter>
        </div>
      </ShadcnSidebar>

      {/* MOBILE RESPONSIVE DRAWER */}
      {openMobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop Overlay */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
            onClick={() => setOpenMobile(false)}
          />

          {/* Drawer Content */}
          <div className="fixed inset-y-0 left-0 w-72 bg-sidebar border-r border-sidebar-border shadow-2xl z-50 flex flex-col h-full text-sidebar-foreground animate-in slide-in-from-left duration-300">
            <div className="flex flex-col h-full px-4 py-6">
              {/* Sheet Header */}
              <div className="flex items-center justify-between mb-6 px-2">
                <Link
                  to="/"
                  onClick={() => setOpenMobile(false)}
                  className="flex items-center gap-3 group"
                >
                  <div className="bg-sidebar-primary p-2.5 rounded-xl text-sidebar-primary-foreground shadow-md shadow-primary/30">
                    <Layers className="size-5" />
                  </div>

                  <div>
                    <span className="text-xl font-bold tracking-tight block leading-none text-white">
                      {SIDEBAR_CONSTANTS.DEFAULTS.APP_NAME}
                    </span>

                    <span className="text-[11px] text-sidebar-foreground/70 font-medium flex items-center gap-1 mt-1">
                      {getRoleIcon()}
                      {user?.role || SIDEBAR_CONSTANTS.DEFAULTS.GUEST}
                    </span>
                  </div>
                </Link>

                <button
                  type="button"
                  onClick={() => setOpenMobile(false)}
                  className="p-2 text-sidebar-foreground/70 hover:text-white hover:bg-sidebar-accent rounded-lg transition-colors cursor-pointer"
                  aria-label="Close mobile navigation"
                >
                  <X className="size-5" />
                </button>
              </div>

              {/* MOBILE NAVIGATION */}
              <nav className="space-y-4 flex-1 overflow-y-auto pr-1">
                {activeSidebarGroups.map((group) => {
                  const accessibleItems = group.items.filter((item) => canAccessRoute(item.path));

                  if (accessibleItems.length === 0) {
                    return null;
                  }

                  return (
                    <div key={group.label} className="space-y-1.5">
                      {/* Group Heading */}
                      <div className="px-3 pt-1 pb-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/40">
                          {getGroupLabel(group.label)}
                        </span>
                      </div>

                      {accessibleItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path, item);

                        const accessibleChildren = getAccessibleChildren(item);
                        const hasChildren = accessibleChildren.length > 0;

                        const isExpanded = mobileExpandedItems[item.name] ?? false;

                        return (
                          <div key={item.path}>
                            <div
                              className={
                                active
                                  ? 'flex items-center gap-3 px-3.5 py-3 rounded-xl bg-sidebar-primary text-sidebar-primary-foreground font-semibold transition-all shadow-md shadow-sidebar-primary/25'
                                  : 'flex items-center gap-3 px-3.5 py-3 rounded-xl text-sidebar-foreground/80 hover:text-white hover:bg-sidebar-accent transition-colors font-medium'
                              }
                            >
                              {/* Existing navigation */}
                              <NavLink
                                to={item.path}
                                onClick={() => setOpenMobile(false)}
                                className="flex items-center gap-3 flex-1 min-w-0"
                              >
                                <Icon className="size-5 shrink-0" />

                                <span className="text-sm truncate">{getItemName(item.name)}</span>
                              </NavLink>

                              {/* Expand / Collapse */}
                              {hasChildren && (
                                <button
                                  type="button"
                                  onClick={() => toggleMobileItem(item.name)}
                                  className="p-1 rounded-md hover:bg-white/10 cursor-pointer shrink-0"
                                  aria-label={
                                    isExpanded
                                      ? `Collapse ${getItemName(item.name)}`
                                      : `Expand ${getItemName(item.name)}`
                                  }
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="size-4" />
                                  ) : (
                                    <ChevronRight className="size-4" />
                                  )}
                                </button>
                              )}
                            </div>

                            {/* MOBILE SUBMENU - RBAC ENFORCED */}
                            {hasChildren && isExpanded && (
                              <div className="ml-8 mt-1 space-y-1 border-l border-sidebar-border pl-2">
                                {accessibleChildren.map((child: SidebarChild) => {
                                  const isChildActive = child.path
                                    ? location.pathname === child.path ||
                                      location.pathname.startsWith(`${child.path}/`)
                                    : false;

                                  return (
                                    <button
                                      key={child.name}
                                      type="button"
                                      onClick={() => {
                                        if (child.path) {
                                          void navigate(child.path);
                                        } else {
                                          handleSubmenuAction(child.action, child.permission);
                                        }
                                        setOpenMobile(false);
                                      }}
                                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left group/sub ${
                                        isChildActive
                                          ? 'text-white bg-primary/20 border border-primary/40 font-semibold shadow-xs'
                                          : 'text-sidebar-foreground/70 hover:text-white hover:bg-sidebar-accent cursor-pointer'
                                      }`}
                                    >
                                      <span className="truncate">{getChildName(child.name)}</span>
                                      {child.name ===
                                        SIDEBAR_CONSTANTS.CHILD_NAMES.ASSET_REQUESTS &&
                                        pendingRequestsCount > 0 && (
                                          <span className="ml-auto px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-sidebar-primary text-sidebar-primary-foreground">
                                            {pendingRequestsCount}
                                          </span>
                                        )}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </nav>

              <Separator className="bg-sidebar-border" />

              {/* Sheet Footer Logout */}
              <div className="pt-4 ml-3 border-t border-sidebar-border mt-auto">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleLogout}
                  className="w-full justify-start flex items-center gap-3 px-5 py-4 rounded-xl text-sidebar-foreground/80 hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                >
                  <LogOutIcon className="size-5" />

                  <span className="text-sm font-medium">{logoutLabel}</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export { SidebarSkeleton };
export default Sidebar;
