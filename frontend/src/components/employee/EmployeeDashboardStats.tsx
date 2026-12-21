import React, { useMemo } from 'react';
import { Laptop, ClipboardList, Wrench, ShieldCheck, AlertCircle, Clock } from 'lucide-react';
import { StatCard } from '@/components/common/StatCard';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { getAssetsForEmployee } from '@/utils/employeeAssetHelpers';
import {
  EMPLOYEE_DASHBOARD_STATS_CONSTANTS,
  EMPLOYEE_DASHBOARD_STATS_REQUEST_STATUSES,
  EMPLOYEE_DASHBOARD_STATS_REQUEST_TYPES,
} from '@/components/employee/constants/EmployeeDashboardStats.constants';

/**
 * @description: Displays summary KPI cards for employee portal (assigned assets, pending requests, maintenance, hardware health)
 * @returns {JSX.Element} KPI stat cards grid
 */
export const EmployeeDashboardStats: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const assets = useAssetStore((state) => state.assets);
  const requests = useEmployeePortalStore((state) => state.requests);

  const allocatedAssets = useMemo(() => getAssetsForEmployee(user, assets), [user, assets]);

  const userRequests = useMemo(() => {
    if (!user) return [];
    const cleanEmail = user.email.trim().toLowerCase();
    const cleanEmpId = user.employeeId?.trim().toLowerCase();
    return requests.filter(
      (request) =>
        (cleanEmail && request.employeeEmail.trim().toLowerCase() === cleanEmail) ||
        (cleanEmpId && request.employeeId.trim().toLowerCase() === cleanEmpId) ||
        request.employeeName.trim().toLowerCase() === user.name.trim().toLowerCase(),
    );
  }, [requests, user]);

  const pendingRequestsCount = userRequests.filter(
    (request) =>
      request.status === EMPLOYEE_DASHBOARD_STATS_REQUEST_STATUSES.PENDING ||
      request.status === EMPLOYEE_DASHBOARD_STATS_REQUEST_STATUSES.IN_PROGRESS,
  ).length;

  const maintenanceCount = userRequests.filter(
    (request) =>
      request.type === EMPLOYEE_DASHBOARD_STATS_REQUEST_TYPES.MAINTENANCE &&
      request.status !== EMPLOYEE_DASHBOARD_STATS_REQUEST_STATUSES.COMPLETED,
  ).length;

  const totalAssetsCount = allocatedAssets.length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {/* 1. Assigned Assets */}
      <StatCard
        title={EMPLOYEE_DASHBOARD_STATS_CONSTANTS.ASSIGNED_HARDWARE.TITLE}
        value={totalAssetsCount}
        badge={
          totalAssetsCount > 0
            ? EMPLOYEE_DASHBOARD_STATS_CONSTANTS.ASSIGNED_HARDWARE.ACTIVE_BADGE
            : EMPLOYEE_DASHBOARD_STATS_CONSTANTS.ASSIGNED_HARDWARE.EMPTY_BADGE
        }
        badgeBg={
          totalAssetsCount > 0
            ? 'bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary'
            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
        }
        badgeIcon={Laptop}
        icon={Laptop}
        iconBg="bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary"
        barColor="from-primary to-primary/60"
        description={EMPLOYEE_DASHBOARD_STATS_CONSTANTS.ASSIGNED_HARDWARE.DESCRIPTION}
      />

      {/* 2. Open Requests */}
      <StatCard
        title={EMPLOYEE_DASHBOARD_STATS_CONSTANTS.OPEN_REQUESTS.TITLE}
        value={pendingRequestsCount}
        badge={
          pendingRequestsCount > 0
            ? EMPLOYEE_DASHBOARD_STATS_CONSTANTS.OPEN_REQUESTS.IN_REVIEW_BADGE(pendingRequestsCount)
            : EMPLOYEE_DASHBOARD_STATS_CONSTANTS.OPEN_REQUESTS.RESOLVED_BADGE
        }
        badgeBg={
          pendingRequestsCount > 0
            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
        }
        badgeIcon={Clock}
        icon={ClipboardList}
        iconBg="bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400"
        barColor="from-amber-500 to-amber-300"
        description={EMPLOYEE_DASHBOARD_STATS_CONSTANTS.OPEN_REQUESTS.DESCRIPTION}
      />

      {/* 3. Active Repairs */}
      <StatCard
        title={EMPLOYEE_DASHBOARD_STATS_CONSTANTS.ACTIVE_REPAIRS.TITLE}
        value={maintenanceCount}
        badge={
          maintenanceCount > 0
            ? EMPLOYEE_DASHBOARD_STATS_CONSTANTS.ACTIVE_REPAIRS.SERVICE_BADGE
            : EMPLOYEE_DASHBOARD_STATS_CONSTANTS.ACTIVE_REPAIRS.ZERO_BADGE
        }
        badgeBg={
          maintenanceCount > 0
            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
        }
        badgeIcon={maintenanceCount > 0 ? AlertCircle : ShieldCheck}
        icon={Wrench}
        iconBg="bg-purple-500/10 text-purple-600 dark:bg-purple-500/20 dark:text-purple-400"
        barColor="from-purple-500 to-indigo-400"
        description={EMPLOYEE_DASHBOARD_STATS_CONSTANTS.ACTIVE_REPAIRS.DESCRIPTION}
      />

      {/* 4. Equipment Health / Coverage */}
      <StatCard
        title={EMPLOYEE_DASHBOARD_STATS_CONSTANTS.EQUIPMENT_HEALTH.TITLE}
        value={EMPLOYEE_DASHBOARD_STATS_CONSTANTS.EQUIPMENT_HEALTH.VALUE}
        badge={EMPLOYEE_DASHBOARD_STATS_CONSTANTS.EQUIPMENT_HEALTH.BADGE}
        badgeBg="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
        badgeIcon={ShieldCheck}
        icon={ShieldCheck}
        iconBg="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400"
        barColor="from-emerald-500 to-teal-400"
        description={EMPLOYEE_DASHBOARD_STATS_CONSTANTS.EQUIPMENT_HEALTH.DESCRIPTION}
      />
    </div>
  );
};
