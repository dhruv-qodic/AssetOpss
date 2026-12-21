import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  STICKY_ACTION_HEADER_CLASS,
  STICKY_ACTION_CELL_CLASS,
} from '@/components/ui/table';
import { useTranslation } from 'react-i18next';
import { EmployeeStatusBadge } from '@/components/employees/EmployeeStatusBadge';
import { EmployeeRowActions } from '@/components/employees/EmployeeRowActions';
import type { Employee } from '@/types/employee';
import { Users, UserX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';
import LoadingState from '@/components/common/LoadingState';
import ErrorState from '@/components/common/ErrorState';
import EmptyState from '@/components/common/EmptyState';
import {
  EMPLOYEE_TABLE_MESSAGES,
  EMPLOYEE_TABLE_COLUMNS,
  EMPLOYEE_TABLE_ROUTES,
  EMPLOYEE_TABLE_TRANSLATIONS,
} from '@/components/employees/constants/EmployeeTable.constants';

/**
 * Props for EmployeeTable component
 * @property {Employee[]} employees - List of employee records to display in the table
 * @property {boolean} [isLoading] - Indicates if employee data is currently loading
 * @property {boolean} [isPending] - Indicates if a concurrent filter transition is pending
 * @property {string | null} [error] - Error message string if loading failed, or null
 * @property {() => void} [onRetry] - Callback invoked when the user retries after an error
 * @property {() => void} [onClearFilters] - Callback invoked to reset active filter selections
 * @property {() => void} [onAddEmployee] - Callback invoked to launch the add employee modal
 */
export interface EmployeeTableProps {
  employees: Employee[];
  isLoading?: boolean;
  isPending?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onClearFilters?: () => void;
  onAddEmployee?: () => void;
}

/**
 * @description: Renders a structured data table of employee records with loading, error, and empty states.
 * @param {EmployeeTableProps} props - Component properties containing employee records and handlers.
 * @returns {JSX.Element} Employee table component JSX.
 */
export const EmployeeTable: React.FC<EmployeeTableProps> = ({
  employees,
  isLoading = false,
  isPending = false,
  error = null,
  onRetry,
  onClearFilters,
  onAddEmployee,
}) => {
  const { t: translateEmployees } = useTranslation(EMPLOYEE_TABLE_TRANSLATIONS.NAMESPACE);
  const navigate = useSafeNavigate();

  /**
   * @description: Navigates to the employee profile view for the specified employee
   * @param {Employee} employee - Employee record to view
   * @returns {void}
   */
  const handleNavigateToProfile = (employee: Employee) => {
    void navigate(
      `${EMPLOYEE_TABLE_ROUTES.EMPLOYEE_DETAILS}/${employee.employeeId || employee.id}`,
    );
  };

  // 1. Loading State
  if (isLoading) {
    return (
      <LoadingState
        icon={Users}
        title={translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.LOADING_TITLE, {
          defaultValue: EMPLOYEE_TABLE_MESSAGES.LOADING_TITLE,
        })}
        description={translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.LOADING_DESCRIPTION, {
          defaultValue: EMPLOYEE_TABLE_MESSAGES.LOADING_DESCRIPTION,
        })}
      />
    );
  }

  // 2. Error State
  if (error) {
    return (
      <ErrorState
        title={translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.ERROR_TITLE, {
          defaultValue: EMPLOYEE_TABLE_MESSAGES.ERROR_TITLE,
        })}
        message={error}
        onRetry={onRetry}
      />
    );
  }

  // 3. Empty State
  if (employees.length === 0) {
    return (
      <EmptyState
        icon={UserX}
        title={translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.EMPTY_STATE_TITLE, {
          defaultValue: EMPLOYEE_TABLE_MESSAGES.EMPTY_TITLE,
        })}
        description={translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.EMPTY_STATE_DESCRIPTION, {
          defaultValue: EMPLOYEE_TABLE_MESSAGES.EMPTY_DESCRIPTION,
        })}
        secondaryActionLabel={
          onClearFilters
            ? translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.EMPTY_STATE_CLEAR_FILTERS, {
                defaultValue: EMPLOYEE_TABLE_MESSAGES.CLEAR_FILTERS,
              })
            : undefined
        }
        onSecondaryAction={onClearFilters}
        actionLabel={
          onAddEmployee
            ? translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.ADD_EMPLOYEE, {
                defaultValue: EMPLOYEE_TABLE_MESSAGES.ADD_EMPLOYEE,
              })
            : undefined
        }
        onAction={onAddEmployee}
      />
    );
  }

  // 4. Success State (Data Table)
  return (
    <div
      className={cn('overflow-x-auto transition-opacity duration-150', isPending && 'opacity-65')}
    >
      <Table>
        <TableHeader>
          <TableRow className="border-b border-slate-200/80 dark:border-slate-800 bg-[#F8FAFC]/90 dark:bg-slate-900/80">
            <TableHead className="w-[140px] pl-6 font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.COLUMNS_EMPLOYEE_ID, {
                defaultValue: EMPLOYEE_TABLE_COLUMNS.EMPLOYEE_ID,
              })}
            </TableHead>
            <TableHead className="min-w-[160px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.COLUMNS_NAME, {
                defaultValue: EMPLOYEE_TABLE_COLUMNS.NAME,
              })}
            </TableHead>
            <TableHead className="w-[160px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.COLUMNS_DEPARTMENT, {
                defaultValue: EMPLOYEE_TABLE_COLUMNS.DEPARTMENT,
              })}
            </TableHead>
            <TableHead className="min-w-[200px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.COLUMNS_EMAIL, {
                defaultValue: EMPLOYEE_TABLE_COLUMNS.EMAIL,
              })}
            </TableHead>
            <TableHead className="w-[130px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.COLUMNS_STATUS, {
                defaultValue: EMPLOYEE_TABLE_COLUMNS.STATUS,
              })}
            </TableHead>
            <TableHead className="w-[130px] font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm">
              {translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.COLUMNS_ROLE, {
                defaultValue: EMPLOYEE_TABLE_COLUMNS.ROLE,
              })}
            </TableHead>
            <TableHead
              className={cn(
                'w-[90px] text-right pr-6 font-bold text-slate-800 dark:text-slate-200 text-xs sm:text-sm',
                STICKY_ACTION_HEADER_CLASS,
              )}
            >
              {translateEmployees(EMPLOYEE_TABLE_TRANSLATIONS.KEYS.COLUMNS_ACTIONS, {
                defaultValue: EMPLOYEE_TABLE_COLUMNS.ACTIONS,
              })}
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {employees.map((employee) => {
            const fullName = `${employee.firstName} ${employee.lastName}`.trim() || employee.email;

            return (
              <TableRow
                key={employee.id}
                className="group hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors border-b border-slate-100 dark:border-slate-800/60"
              >
                {/* Employee ID */}
                <TableCell className="pl-6 align-middle">
                  <button
                    type="button"
                    onClick={() => handleNavigateToProfile(employee)}
                    className="font-mono text-xs sm:text-sm font-bold text-primary hover:underline hover:text-primary/80 transition-colors cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  >
                    {employee.employeeId}
                  </button>
                </TableCell>

                {/* Name */}
                <TableCell className="align-middle">
                  <button
                    type="button"
                    onClick={() => handleNavigateToProfile(employee)}
                    className="font-semibold text-slate-900 dark:text-slate-100 text-xs sm:text-sm leading-tight hover:text-primary transition-colors text-left cursor-pointer"
                  >
                    {fullName}
                  </button>
                </TableCell>

                {/* Department */}
                <TableCell className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
                  {translateEmployees(
                    `${EMPLOYEE_TABLE_TRANSLATIONS.KEYS.DEPARTMENTS_PREFIX}${employee.department}`,
                    {
                      defaultValue: employee.department,
                    },
                  )}
                </TableCell>

                {/* Email */}
                <TableCell className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
                  {employee.email}
                </TableCell>

                {/* Status */}
                <TableCell>
                  <EmployeeStatusBadge status={employee.status} />
                </TableCell>

                {/* Role */}
                <TableCell className="text-slate-700 dark:text-slate-300 text-xs sm:text-sm">
                  {employee.position}
                </TableCell>

                {/* Actions */}
                <TableCell className={cn('text-right pr-6', STICKY_ACTION_CELL_CLASS)}>
                  <EmployeeRowActions employee={employee} />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};

export default EmployeeTable;
