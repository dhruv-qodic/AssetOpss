import React, { useMemo } from 'react';
import { Sparkles, FileSpreadsheet, Calendar, Building2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDepartmentStore } from '@/store/useDepartmentStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { Select } from '@/components/ui/select';
import { REPORTS_FILTER_BAR_CONSTANTS } from '@/components/reports/constants/ReportsFilterBar.constants';

/**
 * Props for the reusable filter select dropdown
 * @template T - String literal type for select value
 * @property {string} [id] - Unique DOM id for the select element
 * @property {string} label - Display label text for the filter dropdown
 * @property {React.ReactNode} [icon] - Optional icon displayed before the label text
 * @property {T} value - Currently selected option value
 * @property {readonly { label: string; value: T }[]} options - Array of available dropdown options
 * @property {(value: T) => void} onChange - Callback triggered when selection changes
 */
interface FilterDropdownProps<T extends string> {
  id?: string;
  label: string;
  icon?: React.ReactNode;
  value: T;
  options: readonly { label: string; value: T }[];
  onChange: (value: T) => void;
}

/**
 * @description: Reusable filter dropdown component for report controls delegating to UI Select
 * @param {FilterDropdownProps<T>} props - Component properties for dropdown
 * @returns {React.ReactElement} Reusable filter dropdown component JSX
 */
function FilterDropdown<T extends string>({
  id,
  label,
  icon,
  value,
  options,
  onChange,
}: FilterDropdownProps<T>) {
  const selectId = id || `filter-${label.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="flex-1 min-w-[130px] sm:min-w-[160px] space-y-1 text-left">
      <label
        htmlFor={selectId}
        className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
      >
        {icon}
        <span>{label}</span>
      </label>
      <Select
        id={selectId}
        value={value}
        onValueChange={(value) => onChange(value as T)}
        options={options as unknown as { label: string; value: string }[]}
      />
    </div>
  );
}

/**
 * Props interface for ReportsFilterBar component
 * @property {string} reportType - Selected report category string
 * @property {(value: string) => void} setReportType - Setter for report category
 * @property {string} timeRange - Selected time duration filter string
 * @property {(value: string) => void} setTimeRange - Setter for time duration
 * @property {string} department - Selected department filter name
 * @property {(value: string) => void} setDepartment - Setter for department
 * @property {() => void} onGenerateReport - Trigger callback to initiate report compilation
 */
interface ReportsFilterBarProps {
  reportType: string;
  setReportType: (value: string) => void;
  timeRange: string;
  setTimeRange: (value: string) => void;
  department: string;
  setDepartment: (value: string) => void;
  onGenerateReport: () => void;
}

/**
 * @description: Configuration toolbar for reports page with selectors for report type, time window, department, and generate trigger
 * @param {ReportsFilterBarProps} props - Component properties for filtering and generating reports
 * @returns {React.ReactElement} Reports filter bar component JSX
 */
export const ReportsFilterBar: React.FC<ReportsFilterBarProps> = ({
  reportType,
  setReportType,
  timeRange,
  setTimeRange,
  department,
  setDepartment,
  onGenerateReport,
}) => {
  const { t: translateReports } = useTranslation(
    REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.REPORT_NAMESPACE,
  );
  const { t: translateEmployees } = useTranslation(
    REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.EMPLOYEE_NAMESPACE,
  );
  const { employees } = useEmployeeStore();

  const reportTypeOptions = useMemo(
    () => [
      {
        label: translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.ASSET_OVERVIEW, {
          defaultValue: REPORTS_FILTER_BAR_CONSTANTS.VALUES.ASSET_OVERVIEW,
        }),
        value: REPORTS_FILTER_BAR_CONSTANTS.VALUES.ASSET_OVERVIEW,
      },
      {
        label: translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.ALLOCATION_REPORT, {
          defaultValue: REPORTS_FILTER_BAR_CONSTANTS.VALUES.ALLOCATION_REPORT,
        }),
        value: REPORTS_FILTER_BAR_CONSTANTS.VALUES.ALLOCATION_REPORT,
      },
      {
        label: translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.MAINTENANCE_REPORT, {
          defaultValue: REPORTS_FILTER_BAR_CONSTANTS.VALUES.MAINTENANCE_REPORT,
        }),
        value: REPORTS_FILTER_BAR_CONSTANTS.VALUES.MAINTENANCE_REPORT,
      },
      {
        label: translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.DEPARTMENT_SUMMARY, {
          defaultValue: REPORTS_FILTER_BAR_CONSTANTS.VALUES.DEPARTMENT_SUMMARY,
        }),
        value: REPORTS_FILTER_BAR_CONSTANTS.VALUES.DEPARTMENT_SUMMARY,
      },
      {
        label: translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.LIFECYCLE_REPORT, {
          defaultValue: REPORTS_FILTER_BAR_CONSTANTS.VALUES.LIFECYCLE_REPORT,
        }),
        value: REPORTS_FILTER_BAR_CONSTANTS.VALUES.LIFECYCLE_REPORT,
      },
    ],
    [translateReports],
  );

  const timeRangeOptions = useMemo(
    () => [
      {
        label: translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.LAST_30_DAYS, {
          defaultValue: REPORTS_FILTER_BAR_CONSTANTS.VALUES.LAST_30_DAYS,
        }),
        value: REPORTS_FILTER_BAR_CONSTANTS.VALUES.LAST_30_DAYS,
      },
      {
        label: translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.LAST_7_DAYS, {
          defaultValue: REPORTS_FILTER_BAR_CONSTANTS.VALUES.LAST_7_DAYS,
        }),
        value: REPORTS_FILTER_BAR_CONSTANTS.VALUES.LAST_7_DAYS,
      },
      {
        label: translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.LAST_90_DAYS, {
          defaultValue: REPORTS_FILTER_BAR_CONSTANTS.VALUES.LAST_90_DAYS,
        }),
        value: REPORTS_FILTER_BAR_CONSTANTS.VALUES.LAST_90_DAYS,
      },
      {
        label: translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.YEAR_TO_DATE, {
          defaultValue: REPORTS_FILTER_BAR_CONSTANTS.VALUES.YEAR_TO_DATE,
        }),
        value: REPORTS_FILTER_BAR_CONSTANTS.VALUES.YEAR_TO_DATE,
      },
      {
        label: translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.ALL_TIME, {
          defaultValue: REPORTS_FILTER_BAR_CONSTANTS.VALUES.ALL_TIME,
        }),
        value: REPORTS_FILTER_BAR_CONSTANTS.VALUES.ALL_TIME,
      },
    ],
    [translateReports],
  );

  const storeDepartments = useDepartmentStore((state) => state.departments);

  // Dynamically resolve all active departments from department store + employee store
  const departmentOptions = useMemo(() => {
    const departmentSet = new Set<string>(storeDepartments.map((department) => department.name));
    employees.forEach((employee) => {
      if (employee.department) departmentSet.add(employee.department);
    });
    return [
      {
        label: translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.ALL_FILTER, {
          defaultValue: REPORTS_FILTER_BAR_CONSTANTS.LABELS.ALL_DEPARTMENT,
        }),
        value: REPORTS_FILTER_BAR_CONSTANTS.LABELS.ALL_DEPARTMENT,
      },
      ...Array.from(departmentSet)
        .sort()
        .map((department) => ({
          label: translateEmployees(`departments.${department}`, { defaultValue: department }),
          value: department,
        })),
    ];
  }, [storeDepartments, employees, translateReports, translateEmployees]);

  return (
    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 bg-white/50 dark:bg-slate-900/40 p-4 rounded-2xl">
      {/* Filters Group */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 flex-1 max-w-3xl">
        {/* Report Type */}
        <FilterDropdown
          id={REPORTS_FILTER_BAR_CONSTANTS.IDS.REPORT_TYPE}
          label={translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.REPORT_TYPE, {
            defaultValue: REPORTS_FILTER_BAR_CONSTANTS.LABELS.REPORT_TYPE,
          })}
          icon={<FileSpreadsheet className="size-3.5 text-slate-400 dark:text-slate-500" />}
          value={reportType}
          options={reportTypeOptions}
          onChange={setReportType}
        />

        {/* Time Range */}
        <FilterDropdown
          id={REPORTS_FILTER_BAR_CONSTANTS.IDS.TIME_RANGE}
          label={translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.TIME_RANGE, {
            defaultValue: REPORTS_FILTER_BAR_CONSTANTS.LABELS.TIME_RANGE,
          })}
          icon={<Calendar className="size-3.5 text-slate-400 dark:text-slate-500" />}
          value={timeRange}
          options={timeRangeOptions}
          onChange={setTimeRange}
        />

        {/* Department */}
        <FilterDropdown
          id={REPORTS_FILTER_BAR_CONSTANTS.IDS.DEPARTMENT}
          label={translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.DEPARTMENT, {
            defaultValue: REPORTS_FILTER_BAR_CONSTANTS.LABELS.DEPARTMENT,
          })}
          icon={<Building2 className="size-3.5 text-slate-400 dark:text-slate-500" />}
          value={department}
          options={departmentOptions}
          onChange={setDepartment}
        />
      </div>

      {/* Generate Report Action Button */}
      <div className="self-stretch sm:self-auto flex items-end">
        <button
          type="button"
          onClick={onGenerateReport}
          className="w-full sm:w-auto h-11 px-5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs sm:text-sm shadow-md shadow-primary/25 flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
        >
          <Sparkles className="size-4" />
          <span>
            {translateReports(REPORTS_FILTER_BAR_CONSTANTS.I18N_KEYS.GENERATE_REPORT, {
              defaultValue: REPORTS_FILTER_BAR_CONSTANTS.LABELS.GENERATE_REPORT,
            })}
          </span>
        </button>
      </div>
    </div>
  );
};

export default ReportsFilterBar;
