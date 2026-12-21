import React, { useMemo } from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
  Package,
  UserCheck,
  CheckCircle2,
  Wrench,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { getAssetDepartment } from '@/utils/assetDepartment';
import { REPORTS_KPI_CARDS_CONSTANTS } from '@/components/reports/constants/ReportsKpiCards.constants';

/**
 * Props interface for ReportsKpiCards component
 * @property {string} [departmentFilter] - Selected department code or 'All'
 * @property {string} [timeRange] - Selected timeframe identifier (e.g. 'Last 30 Days')
 * @property {string} [reportType] - Current report type string (e.g. 'Asset Overview')
 */
interface ReportsKpiCardsProps {
  departmentFilter?: string;
  timeRange?: string;
  reportType?: string;
}

/**
 * @description: Displays top-level report KPI metrics (total, allocated, available, maintenance) with comparative deltas
 * @param {ReportsKpiCardsProps} props - Component properties containing filters
 * @returns {React.ReactElement} Report KPI cards component JSX
 */
export const ReportsKpiCards: React.FC<ReportsKpiCardsProps> = ({
  departmentFilter = REPORTS_KPI_CARDS_CONSTANTS.DEFAULTS.DEPARTMENT,
  timeRange = REPORTS_KPI_CARDS_CONSTANTS.DEFAULTS.TIME_RANGE,
  reportType = REPORTS_KPI_CARDS_CONSTANTS.DEFAULTS.REPORT_TYPE,
}) => {
  const { t: translateReports } = useTranslation(
    REPORTS_KPI_CARDS_CONSTANTS.I18N_KEYS.REPORT_NAMESPACE,
  );
  const { t: translateAssets } = useTranslation(
    REPORTS_KPI_CARDS_CONSTANTS.I18N_KEYS.ASSET_NAMESPACE,
  );

  const assets = useAssetStore((state) => state.assets);
  const employees = useEmployeeStore((state) => state.employees);

  /**
   * @description: Filters asset records according to canonical department resolution
   * @returns {import('@/types/asset').Asset[]} Filtered asset items array
   */
  const departmentFilteredAssets = useMemo(() => {
    if (departmentFilter === REPORTS_KPI_CARDS_CONSTANTS.DEFAULTS.DEPARTMENT) return assets;
    return assets.filter((asset) => {
      const department = getAssetDepartment(asset, employees);
      return department.toLowerCase() === departmentFilter.toLowerCase();
    });
  }, [assets, employees, departmentFilter]);

  // Calculate live counts directly from Zustand store
  const liveTotal = departmentFilteredAssets.length;
  const liveAllocated = departmentFilteredAssets.filter(
    (asset) => asset.status === REPORTS_KPI_CARDS_CONSTANTS.STATUSES.ALLOCATED,
  ).length;
  const liveAvailable = departmentFilteredAssets.filter(
    (asset) => asset.status === REPORTS_KPI_CARDS_CONSTANTS.STATUSES.AVAILABLE,
  ).length;
  const liveMaintenance = departmentFilteredAssets.filter(
    (asset) => asset.status === REPORTS_KPI_CARDS_CONSTANTS.STATUSES.MAINTENANCE,
  ).length;

  // Real-time actual data strictly based on assets available in the system
  const totalCount = liveTotal;
  const allocatedCount = liveAllocated;
  const availableCount = liveAvailable;
  const maintenanceCount = liveMaintenance;

  /**
   * @description: Resolves comparative delta text based on the selected time window
   * @returns {string} Comparative suffix label string
   */
  const getTimeDeltaLabel = () => {
    switch (timeRange) {
      case REPORTS_KPI_CARDS_CONSTANTS.TIME_RANGES.LAST_7_DAYS:
        return translateReports(REPORTS_KPI_CARDS_CONSTANTS.I18N_KEYS.VS_LAST_WEEK, {
          defaultValue: REPORTS_KPI_CARDS_CONSTANTS.TIME_DELTAS.VS_LAST_WEEK,
        });
      case REPORTS_KPI_CARDS_CONSTANTS.TIME_RANGES.LAST_90_DAYS:
        return translateReports(REPORTS_KPI_CARDS_CONSTANTS.I18N_KEYS.VS_LAST_QUARTER, {
          defaultValue: REPORTS_KPI_CARDS_CONSTANTS.TIME_DELTAS.VS_LAST_QUARTER,
        });
      case REPORTS_KPI_CARDS_CONSTANTS.TIME_RANGES.YEAR_TO_DATE:
      case REPORTS_KPI_CARDS_CONSTANTS.TIME_RANGES.ALL_TIME:
        return translateReports(REPORTS_KPI_CARDS_CONSTANTS.I18N_KEYS.VS_LAST_YEAR, {
          defaultValue: REPORTS_KPI_CARDS_CONSTANTS.TIME_DELTAS.VS_LAST_YEAR,
        });
      default:
        return translateReports(REPORTS_KPI_CARDS_CONSTANTS.I18N_KEYS.VS_LAST_MONTH, {
          defaultValue: REPORTS_KPI_CARDS_CONSTANTS.TIME_DELTAS.VS_LAST_MONTH,
        });
    }
  };

  const deltaPeriod = getTimeDeltaLabel();

  const kpis = [
    {
      title: translateAssets(REPORTS_KPI_CARDS_CONSTANTS.I18N_KEYS.TOTAL_ASSETS, {
        defaultValue: REPORTS_KPI_CARDS_CONSTANTS.TITLES.TOTAL_ASSETS,
      }),
      value: totalCount.toLocaleString(),
      change: `${REPORTS_KPI_CARDS_CONSTANTS.CHANGES.TOTAL} ${deltaPeriod}`,
      isPositive: true,
      icon: Package,
      iconBg: REPORTS_KPI_CARDS_CONSTANTS.STYLES.TOTAL_ICON_BG,
      borderColor: REPORTS_KPI_CARDS_CONSTANTS.STYLES.TOTAL_BORDER,
    },
    {
      title: translateAssets(REPORTS_KPI_CARDS_CONSTANTS.I18N_KEYS.ALLOCATED, {
        defaultValue: REPORTS_KPI_CARDS_CONSTANTS.TITLES.ALLOCATED,
      }),
      value: allocatedCount.toLocaleString(),
      change: `${REPORTS_KPI_CARDS_CONSTANTS.CHANGES.ALLOCATED} ${deltaPeriod}`,
      isPositive: true,
      icon: UserCheck,
      iconBg: REPORTS_KPI_CARDS_CONSTANTS.STYLES.ALLOCATED_ICON_BG,
      borderColor: REPORTS_KPI_CARDS_CONSTANTS.STYLES.ALLOCATED_BORDER,
    },
    {
      title: translateAssets(REPORTS_KPI_CARDS_CONSTANTS.I18N_KEYS.AVAILABLE, {
        defaultValue: REPORTS_KPI_CARDS_CONSTANTS.TITLES.AVAILABLE,
      }),
      value: availableCount.toLocaleString(),
      change: `${REPORTS_KPI_CARDS_CONSTANTS.CHANGES.AVAILABLE} ${deltaPeriod}`,
      isPositive: false,
      icon: CheckCircle2,
      iconBg: REPORTS_KPI_CARDS_CONSTANTS.STYLES.AVAILABLE_ICON_BG,
      borderColor: REPORTS_KPI_CARDS_CONSTANTS.STYLES.AVAILABLE_BORDER,
    },
    {
      title: translateAssets(REPORTS_KPI_CARDS_CONSTANTS.I18N_KEYS.MAINTENANCE, {
        defaultValue: REPORTS_KPI_CARDS_CONSTANTS.TITLES.MAINTENANCE,
      }),
      value: maintenanceCount.toLocaleString(),
      change: `${REPORTS_KPI_CARDS_CONSTANTS.CHANGES.MAINTENANCE} ${deltaPeriod}`,
      isPositive: true,
      icon: Wrench,
      iconBg: REPORTS_KPI_CARDS_CONSTANTS.STYLES.MAINTENANCE_ICON_BG,
      borderColor: REPORTS_KPI_CARDS_CONSTANTS.STYLES.MAINTENANCE_BORDER,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((kpi) => {
        const Icon = kpi.icon;
        return (
          <div
            key={kpi.title}
            className={`bg-white dark:bg-slate-900 rounded-2xl border ${kpi.borderColor} p-5 shadow-xs hover:shadow-md transition-shadow relative overflow-hidden group`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                {kpi.title}
              </p>
              <div
                className={`p-2.5 rounded-xl ${kpi.iconBg} transition-transform group-hover:scale-110 duration-200`}
              >
                <Icon className="size-4.5" />
              </div>
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-2">
              {kpi.value}
            </h3>

            <div className="flex items-center gap-1.5 mt-2.5">
              {kpi.isPositive ? (
                <span className="flex items-center text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  <ArrowUpRight className="size-3.5 stroke-[2.5]" />
                  <span>{kpi.change}</span>
                </span>
              ) : (
                <span className="flex items-center text-xs font-semibold text-rose-500 dark:text-rose-400">
                  <ArrowDownRight className="size-3.5 stroke-[2.5]" />
                  <span>{kpi.change}</span>
                </span>
              )}
              {reportType !== REPORTS_KPI_CARDS_CONSTANTS.DEFAULTS.REPORT_TYPE && (
                <span className="text-[10px] text-slate-400 font-normal ml-auto">
                  {reportType.split(' ')[0]}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ReportsKpiCards;
