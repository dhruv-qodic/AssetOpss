import React, { useState } from 'react';
import { Plus, Users, ArrowUpToLine, Download, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { usePermission } from '@/hooks/usePermission';
import { validateSessionForAction } from '@/utils/session';
import { exportEmployeesApi } from '@/services/employeeService';
import { getAccessToken } from '@/services/apiClient';
import { exportEmployeesToExcel } from '@/utils/employeeExport';
import {
  EMPLOYEE_HEADER_TITLES,
  EMPLOYEE_HEADER_BUTTONS,
  EMPLOYEE_HEADER_PERMISSIONS,
  EMPLOYEE_HEADER_ACTIONS,
} from '@/components/employees/constants/EmployeeHeader.constants';
import { PageHeader } from '@/components/common/PageHeader';

/**
 * @description: Page header component displaying title, subtitle, and action buttons to add or import employees.
 * @returns {JSX.Element} Employee header component JSX.
 */
export const EmployeeHeader: React.FC = () => {
  const { t: translateEmployees } = useTranslation('employee');
  const openAddModal = useEmployeeStore((state) => state.openAddModal);
  const openImportModal = useEmployeeStore((state) => state.openImportModal);
  const [isExporting, setIsExporting] = useState(false);
  const { hasPermission } = usePermission();
  const canManage = hasPermission(EMPLOYEE_HEADER_PERMISSIONS.MANAGE_EMPLOYEES);

  /**
   * @description: Validates user session and opens the Add Employee modal
   * @returns {void}
   */
  const handleAddEmployee = () => {
    if (validateSessionForAction(EMPLOYEE_HEADER_ACTIONS.OPEN_ADD_MODAL)) {
      openAddModal();
    }
  };

  /**
   * @description: Validates user session and opens the Import Employees modal
   * @returns {void}
   */
  const handleImportEmployees = () => {
    if (validateSessionForAction(EMPLOYEE_HEADER_ACTIONS.OPEN_IMPORT_MODAL)) {
      openImportModal();
    }
  };

  const handleExportEmployees = async () => {
    if (!validateSessionForAction(EMPLOYEE_HEADER_ACTIONS.OPEN_IMPORT_MODAL)) {
      return;
    }
    if (isExporting) return;

    setIsExporting(true);
    try {
      const recordsToExport = getAccessToken()
        ? await exportEmployeesApi()
        : useEmployeeStore.getState().employees;

      if (recordsToExport.length === 0) {
        toast.info('No employees available to export.');
        return;
      }

      const result = exportEmployeesToExcel(recordsToExport);
      if (result.success) {
        toast.success(`Exported ${result.count} employee(s) to ${result.filename}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to export employees.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <PageHeader
      title={translateEmployees('title', { defaultValue: EMPLOYEE_HEADER_TITLES.TITLE })}
      subtitle={translateEmployees('subtitle', { defaultValue: EMPLOYEE_HEADER_TITLES.SUBTITLE })}
      icon={Users}
    >
      {canManage && (
        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            type="button"
            onClick={handleAddEmployee}
            className="h-9.5 px-4 bg-primary hover:bg-primary/90 text-primary-foreground text-xs sm:text-sm font-medium rounded-md shadow-xs shadow-primary/25 transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
          >
            <Plus className="size-4 stroke-[2.5]" />
            <span>
              {translateEmployees('addEmployee', {
                defaultValue: EMPLOYEE_HEADER_BUTTONS.ADD_EMPLOYEE,
              })}
            </span>
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleImportEmployees}
            className="h-9.5 px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium rounded-md shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
          >
            <ArrowUpToLine className="size-4 text-slate-500" />
            <span>
              {translateEmployees('importEmployees', {
                defaultValue: EMPLOYEE_HEADER_BUTTONS.IMPORT,
              })}
            </span>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => void handleExportEmployees()}
            disabled={isExporting}
            className="h-9.5 px-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium rounded-md shadow-2xs transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98] disabled:opacity-50"
          >
            {isExporting ? (
              <Loader2 className="size-4 text-slate-500 animate-spin" />
            ) : (
              <Download className="size-4 text-slate-500" />
            )}
            <span>{isExporting ? 'Exporting...' : 'Export'}</span>
          </Button>
        </div>
      )}
    </PageHeader>
  );
};

export default EmployeeHeader;
