import { useCallback, useMemo } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import type { Permission } from '@/types/permissions';
import { ROLE_PERMISSIONS } from '@/constant/auth.constants';
import { type Role } from '@/types/auth';

export interface UsePermissionReturn {
  userRole: Role | undefined;
  permissions: Permission[];
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
  hasAllPermissions: (permissions: Permission[]) => boolean;
  canAccessRoute: (path: string) => boolean;
}

/**
 * @description: Custom React hook to inspect current user permissions based on their role stored in Zustand
 * @returns {UsePermissionReturn} Permission state and checking methods
 */
export function usePermission(): UsePermissionReturn {
  const userRole = useAuthStore((state) => state.user?.role);
  const permissions = useMemo<Permission[]>(
    () => (userRole ? ROLE_PERMISSIONS[userRole] : []),
    [userRole],
  );

  const hasPermission = useCallback(
    (permission: Permission): boolean => {
      if (!userRole) return false;
      return permissions.includes(permission);
    },
    [userRole, permissions],
  );

  const hasAnyPermission = useCallback(
    (requiredPermissions: Permission[]): boolean => {
      if (!userRole) return false;
      return requiredPermissions.some((permission) => permissions.includes(permission));
    },
    [userRole, permissions],
  );

  const hasAllPermissions = useCallback(
    (requiredPermissions: Permission[]): boolean => {
      if (!userRole) return false;
      return requiredPermissions.every((permission) => permissions.includes(permission));
    },
    [userRole, permissions],
  );

  /**
   * @description: Map application route paths to required user permissions
   * @param {string} path - Target route path
   * @returns {boolean} True if user can access route, false otherwise
   */
  const canAccessRoute = useCallback(
    (path: string): boolean => {
      if (!userRole) return false;

      switch (path) {
        case '/':
          return hasPermission('VIEW_DASHBOARD');
        case '/assets':
          return hasPermission('VIEW_ASSETS');
        case '/assets/requests':
          return hasPermission('VIEW_ASSETS') && (userRole === 'ADMIN' || userRole === 'MANAGER');
        case '/employees':
          return hasPermission('VIEW_EMPLOYEES');
        case '/allocations':
        case '/allocations/active':
        case '/active-allocations':
          return hasPermission('ALLOCATE_ASSET');
        case '/maintenance':
          return hasPermission('VIEW_MAINTENANCE');
        case '/history':
          return hasPermission('VIEW_HISTORY');
        case '/reports':
          return hasPermission('VIEW_REPORTS');
        case '/settings':
        case '/settings/organization':
          return hasPermission('MANAGE_SETTINGS');
        default:
          return true;
      }
    },
    [userRole, hasPermission],
  );

  return {
    userRole,
    permissions,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    canAccessRoute,
  };
}
