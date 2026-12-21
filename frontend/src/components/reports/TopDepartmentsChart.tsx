import React, { useMemo } from 'react';
import { Building2, Laptop, Cpu, BarChart3, Wallet, Users, Building } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useDepartmentStore } from '@/store/useDepartmentStore';
import { getAssetDepartment } from '@/utils/assetDepartment';
import { TOP_DEPARTMENTS_CHART_CONSTANTS } from '@/components/reports/constants/TopDepartmentsChart.constants';

/**
 * Interface representing aggregated equipment utilization metrics for a single organizational department
 * @property {string} name - Name identifier of the department
 * @property {number} percentage - Percentage share of total allocated assets
 * @property {number} assetsCount - Absolute count of devices assigned to this department
 * @property {React.ElementType} icon - Dynamic Lucide icon visually representing the department
 */
interface DepartmentStat {
  name: string;
  percentage: number;
  assetsCount: number;
  icon: React.ElementType;
}

/**
 * Props interface for TopDepartmentsChart component
 * @property {string} [selectedDepartment] - Currently selected department filter string
 */
interface TopDepartmentsChartProps {
  selectedDepartment?: string;
}

/**
 * @description: Displays a ranking list of top departments by allocated device count and utilization percentage
 * @param {TopDepartmentsChartProps} props - Component properties containing selected department filter
 * @returns {React.ReactElement} Top departments chart component JSX
 */
export const TopDepartmentsChart: React.FC<TopDepartmentsChartProps> = ({
  selectedDepartment = TOP_DEPARTMENTS_CHART_CONSTANTS.DEFAULT_DEPARTMENT,
}) => {
  const { t: translateReports } = useTranslation(
    TOP_DEPARTMENTS_CHART_CONSTANTS.I18N_KEYS.REPORT_NAMESPACE,
  );
  const { t: translateEmployees } = useTranslation(
    TOP_DEPARTMENTS_CHART_CONSTANTS.I18N_KEYS.EMPLOYEE_NAMESPACE,
  );
  const { t: translateAssets } = useTranslation(
    TOP_DEPARTMENTS_CHART_CONSTANTS.I18N_KEYS.ASSET_NAMESPACE,
  );

  const assets = useAssetStore((state) => state.assets);
  const employees = useEmployeeStore((state) => state.employees);

  /**
   * @description: Filters all assets currently allocated to employees
   * @returns {import('@/types/asset').Asset[]} Array of allocated assets
   */
  const allocatedAssets = useMemo(() => {
    return assets.filter(
      (asset) => asset.status === TOP_DEPARTMENTS_CHART_CONSTANTS.STATUSES.ALLOCATED,
    );
  }, [assets]);

  const totalAllocated = allocatedAssets.length;

  const storeDepartments = useDepartmentStore((state) => state.departments);

  /**
   * @description: Aggregates allocated equipment counts and calculates utilization percentage per department
   * @returns {DepartmentStat[]} Top department statistics array sorted descending
   */
  const topDepartments = useMemo<DepartmentStat[]>(() => {
    // Gather all distinct departments from department store & active employees
    const allDepartments = new Set<string>(storeDepartments.map((department) => department.name));
    employees.forEach((employee) => {
      if (employee.department) allDepartments.add(employee.department);
    });
    assets.forEach((asset) => {
      const department = getAssetDepartment(asset, employees);
      if (department !== TOP_DEPARTMENTS_CHART_CONSTANTS.UNASSIGNED) allDepartments.add(department);
    });

    const departmentStats = Array.from(allDepartments).map((department) => {
      const count = allocatedAssets.filter(
        (asset) => getAssetDepartment(asset, employees).toLowerCase() === department.toLowerCase(),
      ).length;

      let icon = Building;
      const lower = department.toLowerCase();
      if (
        lower === TOP_DEPARTMENTS_CHART_CONSTANTS.KEYWORDS.IT ||
        lower.includes(TOP_DEPARTMENTS_CHART_CONSTANTS.KEYWORDS.ENGINEER)
      ) {
        icon = Laptop;
      } else if (lower.includes(TOP_DEPARTMENTS_CHART_CONSTANTS.KEYWORDS.OP)) {
        icon = Cpu;
      } else if (
        lower.includes(TOP_DEPARTMENTS_CHART_CONSTANTS.KEYWORDS.MARKET) ||
        lower.includes(TOP_DEPARTMENTS_CHART_CONSTANTS.KEYWORDS.SALE)
      ) {
        icon = BarChart3;
      } else if (lower.includes(TOP_DEPARTMENTS_CHART_CONSTANTS.KEYWORDS.FIN)) {
        icon = Wallet;
      } else if (lower.includes(TOP_DEPARTMENTS_CHART_CONSTANTS.KEYWORDS.HR)) {
        icon = Users;
      }

      // Proportional percentage
      const percentage = totalAllocated > 0 ? Math.round((count / totalAllocated) * 100) : 0;

      return {
        name: department,
        percentage,
        assetsCount: count,
        icon,
      };
    });

    // Sort by count descending, top units
    departmentStats.sort(
      (firstDepartment, secondDepartment) =>
        secondDepartment.percentage - firstDepartment.percentage ||
        secondDepartment.assetsCount - firstDepartment.assetsCount,
    );
    return departmentStats.slice(0, TOP_DEPARTMENTS_CHART_CONSTANTS.MAX_DISPLAY_UNITS);
  }, [assets, employees, allocatedAssets, totalAllocated, storeDepartments]);

  const displayAllocatedTotal = `${totalAllocated} ${translateAssets(
    TOP_DEPARTMENTS_CHART_CONSTANTS.I18N_KEYS.STATUS_ALLOCATED,
    {
      defaultValue: TOP_DEPARTMENTS_CHART_CONSTANTS.ALLOCATED_SUFFIX,
    },
  )}`;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
            <Building2 className="size-4" />
          </div>
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            {translateReports(TOP_DEPARTMENTS_CHART_CONSTANTS.I18N_KEYS.TOP_DEPARTMENTS, {
              defaultValue: TOP_DEPARTMENTS_CHART_CONSTANTS.TITLE,
            })}
          </h3>
        </div>

        {/* Department Progress Bars */}
        <div className="space-y-4 my-auto">
          {topDepartments.map((department) => {
            const Icon = department.icon;
            const isHighlighted =
              selectedDepartment !== TOP_DEPARTMENTS_CHART_CONSTANTS.DEFAULT_DEPARTMENT &&
              department.name.toLowerCase().includes(selectedDepartment.toLowerCase());

            const departmentDisplayName = translateEmployees(`departments.${department.name}`, {
              defaultValue: department.name,
            });

            return (
              <div key={department.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-2">
                    <Icon
                      className={`size-3.5 ${isHighlighted ? 'text-primary' : 'text-slate-400'}`}
                    />
                    <span
                      className={`font-semibold ${
                        isHighlighted
                          ? 'text-primary font-bold'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {departmentDisplayName}
                    </span>
                  </div>
                  <span className="font-bold text-slate-800 dark:text-slate-100">
                    {department.percentage}%
                  </span>
                </div>

                {/* Progress Bar Track */}
                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-700 ease-out ${
                      isHighlighted ? 'ring-2 ring-primary/50' : ''
                    }`}
                    style={{
                      width: `${Math.max(
                        TOP_DEPARTMENTS_CHART_CONSTANTS.MIN_PROGRESS_WIDTH,
                        department.percentage,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Info */}
      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          {translateReports(TOP_DEPARTMENTS_CHART_CONSTANTS.I18N_KEYS.ACROSS_UNITS, {
            count: topDepartments.length,
            defaultValue: `${TOP_DEPARTMENTS_CHART_CONSTANTS.UNITS_PREFIX}${topDepartments.length}${TOP_DEPARTMENTS_CHART_CONSTANTS.UNITS_SUFFIX}`,
          })}
        </span>
        <span className="font-semibold text-primary">{displayAllocatedTotal}</span>
      </div>
    </div>
  );
};

export default TopDepartmentsChart;
