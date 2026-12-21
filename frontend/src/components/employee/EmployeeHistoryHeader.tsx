import React, { useState } from 'react';
import { History, Download, RefreshCw, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/common/PageHeader';
import { toast } from 'sonner';
import { exportHistoryToExcel } from '@/utils/historyExport';
import type { HistoryRecord } from '@/types/activity';
import { EMPLOYEE_HISTORY_CONSTANTS } from '@/components/employee/constants/EmployeeHistory.constants';

/**
 * Props for EmployeeHistoryHeader component
 * @property {HistoryRecord[]} records - Array of employee history records available for export
 * @property {() => void} [onRefresh] - Optional callback to refresh activity history
 */
export interface EmployeeHistoryHeaderProps {
  records: HistoryRecord[];
  onRefresh?: () => void;
}

/**
 * @description: Page header component for employee activity history providing title, Excel export, and reload actions
 * @param {EmployeeHistoryHeaderProps} props - Component properties
 * @returns {JSX.Element} Employee history header component JSX
 */
export const EmployeeHistoryHeader: React.FC<EmployeeHistoryHeaderProps> = ({
  records,
  onRefresh,
}) => {
  const [isExporting, setIsExporting] = useState(false);

  /**
   * @description: Export employee history records to Excel
   * @returns {void}
   */
  const handleExport = () => {
    if (isExporting) return;

    if (records.length === 0) {
      toast.error(EMPLOYEE_HISTORY_CONSTANTS.HEADER.NO_RECORDS);
      return;
    }

    setIsExporting(true);
    try {
      const result = exportHistoryToExcel(records, {
        filename: EMPLOYEE_HISTORY_CONSTANTS.HEADER.DEFAULT_FILENAME,
        sheetName: EMPLOYEE_HISTORY_CONSTANTS.HEADER.DEFAULT_SHEET_NAME,
      });

      toast.success(
        EMPLOYEE_HISTORY_CONSTANTS.HEADER.EXPORT_SUCCESS(result.count, result.filename),
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : EMPLOYEE_HISTORY_CONSTANTS.HEADER.EXPORT_FAILED;
      toast.error(errorMessage);
    } finally {
      setIsExporting(false);
    }
  };

  /**
   * @description: Triggers data refresh callback and displays success toast
   * @returns {void}
   */
  const handleRefresh = () => {
    onRefresh?.();
    toast.success(EMPLOYEE_HISTORY_CONSTANTS.HEADER.REFRESH_SUCCESS);
  };

  return (
    <PageHeader
      title={EMPLOYEE_HISTORY_CONSTANTS.TITLE}
      subtitle={EMPLOYEE_HISTORY_CONSTANTS.SUBTITLE}
      icon={History}
      className="pb-2 border-b border-slate-200/80 dark:border-slate-800/80"
    >
      <Button
        type="button"
        variant="outline"
        onClick={handleRefresh}
        data-testid="history-refresh-btn"
        className="h-9 px-3 text-xs font-semibold rounded-xl border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer shadow-2xs"
        title={EMPLOYEE_HISTORY_CONSTANTS.HEADER.REFRESH_TITLE}
      >
        <RefreshCw className="size-3.5" />
        <span>{EMPLOYEE_HISTORY_CONSTANTS.HEADER.REFRESH_BUTTON}</span>
      </Button>

      <Button
        type="button"
        onClick={handleExport}
        disabled={isExporting}
        data-testid="history-export-btn"
        className="h-9 px-3.5 text-xs font-semibold rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
        title={EMPLOYEE_HISTORY_CONSTANTS.HEADER.EXPORT_TITLE}
      >
        {isExporting ? (
          <>
            <Loader2 className="size-3.5 animate-spin" />
            <span>{EMPLOYEE_HISTORY_CONSTANTS.HEADER.EXPORTING_BUTTON}</span>
          </>
        ) : (
          <>
            <Download className="size-3.5" />
            <span>{EMPLOYEE_HISTORY_CONSTANTS.HEADER.EXPORT_BUTTON}</span>
          </>
        )}
      </Button>
    </PageHeader>
  );
};

export default EmployeeHistoryHeader;
