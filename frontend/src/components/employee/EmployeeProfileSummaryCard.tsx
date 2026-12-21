import React, { useMemo } from 'react';
import { Briefcase, Building2, Hash, Mail, MapPin, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAssetStore } from '@/store/useAssetStore';
import { getAssetsForEmployee } from '@/utils/employeeAssetHelpers';
import { getEmployeeInitials } from '@/utils/employeeProfile';
import { EMPLOYEE_PROFILE_SUMMARY_CONSTANTS } from '@/components/employee/constants/EmployeeProfileSummaryCard.constants';

/**
 * Props for EmployeeProfileSummaryCard component
 * @property {string} [displayName] - Custom employee display name
 * @property {string} [designation] - Custom designation / title
 * @property {string} [department] - Department name
 * @property {string} [employeeId] - Unique employee identification code
 * @property {string} [email] - Employee email address
 * @property {string} [location] - Primary office location
 * @property {string} [status] - Employee account status
 * @property {number} [assignedAssetsCount] - Count of assigned hardware equipment
 */
export interface EmployeeProfileSummaryCardProps {
  displayName?: string;
  designation?: string;
  department?: string;
  employeeId?: string;
  email?: string;
  location?: string;
  status?: string;
  assignedAssetsCount?: number;
}

/**
 * @description: Displays employee profile avatar with initials and core employment parameters
 * @param {EmployeeProfileSummaryCardProps} props - Component properties
 * @returns {JSX.Element} Profile summary card view
 */
export const EmployeeProfileSummaryCard: React.FC<EmployeeProfileSummaryCardProps> = ({
  displayName: propDisplayName,
  designation: propDesignation,
  department: propDepartment,
  employeeId: propEmployeeId,
  email: propEmail,
  location: propLocation,
  status: propStatus,
  assignedAssetsCount: propAssignedAssetsCount,
}) => {
  const user = useAuthStore((state) => state.user);
  const employees = useEmployeeStore((state) => state.employees);
  const assets = useAssetStore((state) => state.assets);

  // Match optional corresponding record in EmployeeStore
  const employeeRecord = useMemo(() => {
    if (!user) return null;
    const cleanEmail = user.email ? user.email.trim().toLowerCase() : '';
    const cleanEmpId = user.employeeId ? user.employeeId.trim().toLowerCase() : '';
    return (
      employees.find(
        (employee) =>
          (cleanEmail && employee.email.trim().toLowerCase() === cleanEmail) ||
          (cleanEmpId && employee.employeeId.trim().toLowerCase() === cleanEmpId) ||
          employee.id === user.id,
      ) ?? null
    );
  }, [user, employees]);

  // Fallbacks to user/employee store values if not explicitly provided
  const displayName =
    propDisplayName ??
    user?.name ??
    (employeeRecord
      ? `${employeeRecord.firstName} ${employeeRecord.lastName}`
      : EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.DEFAULTS.NAME);
  const designation =
    propDesignation ??
    user?.position ??
    employeeRecord?.position ??
    EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.DEFAULTS.DESIGNATION;
  const department =
    propDepartment ??
    user?.department ??
    employeeRecord?.department ??
    EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.DEFAULTS.DEPARTMENT;
  const employeeId =
    propEmployeeId ??
    user?.employeeId ??
    employeeRecord?.employeeId ??
    EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.DEFAULTS.EMPLOYEE_ID;
  const email =
    propEmail ??
    user?.email ??
    employeeRecord?.email ??
    EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.DEFAULTS.EMAIL;
  const location =
    propLocation ??
    user?.location ??
    employeeRecord?.location ??
    EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.DEFAULTS.LOCATION;
  const status =
    propStatus ??
    user?.status ??
    employeeRecord?.status ??
    EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.DEFAULTS.STATUS;

  const allocatedAssets = useMemo(() => getAssetsForEmployee(user, assets), [user, assets]);
  const assignedAssetsCount = propAssignedAssetsCount ?? allocatedAssets.length;

  const initials = getEmployeeInitials(displayName);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
          {/* Circular Avatar showing first 2 letters (initials) */}
          <div className="relative shrink-0">
            <div
              data-testid="profile-avatar"
              className="size-20 sm:size-24 rounded-full bg-primary text-primary-foreground font-extrabold text-2xl sm:text-3xl flex items-center justify-center shadow-md ring-4 ring-primary/20 tracking-wider select-none"
              aria-label={EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.AVATAR_ARIA(displayName)}
            >
              {initials}
            </div>
            <span
              className="absolute bottom-0 right-0 size-4 sm:size-5 rounded-full border-2 border-white dark:border-slate-900 bg-emerald-500 shadow-xs"
              title={EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.STATUS_TITLE(status)}
            />
          </div>

          {/* Core Basic Information */}
          <div className="space-y-1.5 text-left">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {displayName}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 capitalize">
                <CheckCircle2 className="size-3" />
                {status} {EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.LABELS.STATUS_SUFFIX}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Briefcase className="size-3.5 text-primary" />
                {designation}
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="flex items-center gap-1.5">
                <Building2 className="size-3.5 text-slate-400" />
                {department}
              </span>
              <span className="text-slate-300 dark:text-slate-700">•</span>
              <span className="font-mono flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium">
                <Hash className="size-3 text-slate-400" />
                {EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.LABELS.ID_PREFIX} {employeeId}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400 pt-0.5">
              <span className="flex items-center gap-1.5">
                <Mail className="size-3.5 text-slate-400" />
                {email}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3.5 text-slate-400" />
                {location}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Hardware Custody Stat */}
        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center border-t sm:border-t-0 sm:border-l border-slate-100 dark:border-slate-800 pt-3 sm:pt-0 sm:pl-6 shrink-0 gap-1.5">
          <span className="text-xs text-muted-foreground font-medium">
            {EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.LABELS.ASSIGNED_HARDWARE}
          </span>
          <span className="text-xl sm:text-2xl font-extrabold text-foreground">
            {assignedAssetsCount}{' '}
            <span className="text-xs font-normal text-muted-foreground">
              {assignedAssetsCount === 1
                ? EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.LABELS.DEVICE_SINGULAR
                : EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.LABELS.DEVICE_PLURAL}
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <ShieldCheck className="size-3" />
            {EMPLOYEE_PROFILE_SUMMARY_CONSTANTS.LABELS.CUSTODY_ACTIVE}
          </span>
        </div>
      </div>
    </div>
  );
};
