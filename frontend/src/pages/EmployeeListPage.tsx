import { useEffect, useMemo, useTransition } from 'react';
import { useTranslation } from 'react-i18next';
import { Users, ShieldCheck, UserCog, Eye } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Role } from '@/types/auth';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import EmployeeHeader from '@/components/employees/EmployeeHeader';
import EmployeeCards from '@/components/employees/EmployeeCards';
import EmployeeFiltersBar from '@/components/employees/EmployeeFiltersBar';
import EmployeeTable from '@/components/employees/EmployeeTable';
import { Pagination } from '@/components/common/Pagination';
import EmployeeDetailsModal from '@/components/employees/EmployeeDetailsModal';
import DeleteEmployeeModal from '@/components/employees/DeleteEmployeeModal';
import ImportEmployeesModal from '@/components/employees/ImportEmployeesModal';

const ROLE_TABS: Array<{
  value: Role;
  label: string;
  icon: typeof Users;
}> = [
  { value: 'EMPLOYEE', label: 'Employee', icon: Users },
  { value: 'ADMIN', label: 'Admin', icon: ShieldCheck },
  { value: 'MANAGER', label: 'Manager', icon: UserCog },
  { value: 'VIEWER', label: 'Viewer', icon: Eye },
];

/**
 * @description: Directory page displaying employee lists, metrics, search/filtering, and pagination
 * @returns {JSX.Element} Employee list page component
 */
export function EmployeeListPage() {
  const { t: translateEmployees } = useTranslation('employee');
  const [isPending, startTransition] = useTransition();

  const employees = useEmployeeStore((state) => state.employees);
  const filters = useEmployeeStore((state) => state.filters);
  const getFilteredEmployees = useEmployeeStore((state) => state.getFilteredEmployees);
  const isLoading = useEmployeeStore((state) => state.isLoading);
  const error = useEmployeeStore((state) => state.error);
  const fetchEmployees = useEmployeeStore((state) => state.fetchEmployees);
  const reloadEmployees = useEmployeeStore((state) => state.reloadEmployees);
  const resetFilters = useEmployeeStore((state) => state.resetFilters);
  const openAddModal = useEmployeeStore((state) => state.openAddModal);
  const setPage = useEmployeeStore((state) => state.setPage);
  const setRole = useEmployeeStore((state) => state.setRole);
  const accessToken = useAuthStore((state) => state.accessToken);
  const userRole = useAuthStore((state) => state.user?.role);

  const activeRoleTab: Role =
    filters.role && filters.role !== 'All' ? filters.role : 'EMPLOYEE';

  const roleCounts = useMemo(() => {
    const counts: Record<Role, number> = {
      EMPLOYEE: 0,
      ADMIN: 0,
      MANAGER: 0,
      VIEWER: 0,
    };
    employees.forEach((emp) => {
      const r = emp.role || 'EMPLOYEE';
      if (r in counts) {
        counts[r] += 1;
      }
    });
    return counts;
  }, [employees]);

  const handleRoleTabChange = (role: Role) => {
    startTransition(() => {
      setRole(role);
    });
  };

  useEffect(() => {
    if (accessToken && (userRole === 'ADMIN' || userRole === 'MANAGER')) {
      void fetchEmployees();
    }
  }, [accessToken, userRole, fetchEmployees]);

  const { paginatedEmployees, totalFiltered, totalPages, startIndex, endIndex } =
    getFilteredEmployees();

  /**
   * @description: Transition page selection to target page
   * @param {number} newPage - New page number
   * @returns {void}
   */
  const handlePageChange = (newPage: number) => {
    startTransition(() => {
      setPage(newPage);
    });
  };

  /**
   * @description: Reset employee filters and transition back to first page
   * @returns {void}
   */
  const handleClearFilters = () => {
    startTransition(() => {
      resetFilters();
    });
  };

  const showPagination = !isLoading && !error && totalFiltered > 0;

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-5 max-w-[1400px] mx-auto w-full">
      {/* 1. Header with title and action button */}
      <EmployeeHeader />

      {/* 2. Employee Summary Stats Cards */}
      <EmployeeCards />

      {/* 3. Filter Bar with Search input and dropdowns */}
      <EmployeeFiltersBar />

      {/* 4. Role Tabs (Employee default, Admin, Manager, Viewer) */}
      <div
        role="tablist"
        aria-label="User role tabs"
        className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800 rounded-xl w-fit"
      >
        {ROLE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeRoleTab === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleRoleTabChange(tab.value)}
              className={cn(
                'inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-xs shadow-primary/25'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-white/60 dark:hover:bg-slate-800/50',
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{tab.label}</span>
              <span
                className={cn(
                  'px-1.5 py-0.5 text-[11px] font-semibold rounded-md',
                  isActive
                    ? 'bg-white/20 text-primary-foreground'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-400',
                )}
              >
                {roleCounts[tab.value]}
              </span>
            </button>
          );
        })}
      </div>

      {/* 5. Employee Data Table Card Container */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        {/* Table Content with Loading -> Error -> Empty -> Success States */}
        <EmployeeTable
          employees={paginatedEmployees}
          isLoading={isLoading}
          isPending={isPending}
          error={error}
          onRetry={() => void reloadEmployees()}
          onClearFilters={handleClearFilters}
          onAddEmployee={openAddModal}
        />

        {/* Pagination Footer */}
        {showPagination && (
          <Pagination
            totalFiltered={totalFiltered}
            startIndex={startIndex}
            endIndex={endIndex}
            totalPages={totalPages}
            currentPage={filters.page}
            onPageChange={handlePageChange}
            isPending={isPending}
            entityLabel={translateEmployees('pagination.employees', {
              defaultValue: 'employees',
            })}
          />
        )}
      </div>

      {/* Modals & Dialogs */}
      <EmployeeDetailsModal />
      <DeleteEmployeeModal />
      <ImportEmployeesModal />
    </div>
  );
}

export default EmployeeListPage;
