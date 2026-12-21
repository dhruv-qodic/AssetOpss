import React, { useMemo, useState } from 'react';
import {
  PieChart as PieChartIcon,
  Laptop,
  Smartphone,
  Monitor,
  HardDrive,
  Keyboard,
  Box,
  Plus,
  ShieldCheck,
  DollarSign,
  Wrench,
  CheckCircle2,
} from 'lucide-react';
import { PieChart as RechartsPieChart, Pie, ResponsiveContainer, Tooltip } from 'recharts';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { getAssetsForEmployee } from '@/utils/employeeAssetHelpers';
import { Button } from '@/components/ui/button';
import { useThemeStore } from '@/store/useThemeStore';
import { THEME_COLORS } from '@/constant/theme';
import { EMPLOYEE_CHARTS_CONSTANTS } from '@/components/employee/constants/EmployeeDashboardCharts.constants';

/**
 * @description: Active tab view mode for the equipment breakdown chart
 */
export type TabView = 'category' | 'status';

/**
 * @description: Data structure for equipment distribution donut chart segments and legend chips
 * @property {string} name - Segment category or status display name
 * @property {number} value - Numeric device count in this segment
 * @property {number} percentage - Percentage share of total assigned devices
 * @property {string} color - Hex color code for segment fill and indicator dots
 * @property {string} fill - Fill color string for recharts
 * @property {React.ElementType} [icon] - Optional Lucide icon component representing the hardware category or status
 */
export interface ChartDataItem {
  name: string;
  value: number;
  percentage: number;
  color: string;
  fill: string;
  icon?: React.ElementType;
}

/**
 * @description: Resolves the appropriate Lucide icon component corresponding to the hardware category name
 * @param {string} category - Hardware category string (e.g. 'Laptop', 'Mobile', 'Monitor', etc.)
 * @returns {React.ElementType} Matching Lucide icon component
 */
const getCategoryIcon = (category: string) => {
  switch (category) {
    case EMPLOYEE_CHARTS_CONSTANTS.CATEGORIES.LAPTOP:
      return Laptop;
    case EMPLOYEE_CHARTS_CONSTANTS.CATEGORIES.MOBILE:
      return Smartphone;
    case EMPLOYEE_CHARTS_CONSTANTS.CATEGORIES.MONITOR:
      return Monitor;
    case EMPLOYEE_CHARTS_CONSTANTS.CATEGORIES.DESKTOP:
      return HardDrive;
    case EMPLOYEE_CHARTS_CONSTANTS.CATEGORIES.ACCESSORIES:
      return Keyboard;
    default:
      return Box;
  }
};

/**
 * @description: Retrieves the designated hex color for a given hardware category from centralized chart constants
 * @param {string} category - Hardware category name
 * @returns {string} Hex color string for the category
 */
const getCategoryColor = (category: string): string => {
  const colors = EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.COLORS;
  return (colors as Record<string, string>)[category] || colors.Other;
};

/**
 * @description: Custom Tooltip component for the Equipment Distribution Donut Chart
 * @param {object} props - Tooltip properties supplied by Recharts
 * @param {boolean} [props.active] - Whether the tooltip is currently triggered by hover
 * @param {Array<{ payload: ChartDataItem }>} [props.payload] - Array containing active chart item data
 * @returns {React.ReactElement | null} Styled tooltip card JSX or null
 */
const CustomPieTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ChartDataItem }>;
}) => {
  if (active && payload && payload.length > 0) {
    const data = payload[0].payload;
    const Icon = data.icon;
    return (
      <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-xl border border-slate-200/80 dark:border-slate-700 text-xs space-y-1 animate-in fade-in zoom-in-95 pointer-events-none text-left">
        <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100 dark:border-slate-700">
          <span className="size-2.5 rounded-full" style={{ backgroundColor: data.color }} />
          {Icon && <Icon className="size-3.5 text-slate-500 dark:text-slate-400" />}
          <span className="font-bold text-slate-900 dark:text-white">{data.name}</span>
        </div>
        <div className="flex items-center justify-between gap-4 pt-0.5 text-slate-600 dark:text-slate-300">
          <span>Count:</span>
          <span className="font-bold text-slate-900 dark:text-white">
            {data.value} {data.value === 1 ? 'device' : 'devices'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 text-slate-600 dark:text-slate-300">
          <span>Share:</span>
          <span className="font-bold text-slate-900 dark:text-white">{data.percentage}%</span>
        </div>
      </div>
    );
  }
  return null;
};

/**
 * @description: Renders a donut chart widget displaying the employee's assigned equipment distribution across hardware categories and operational custody statuses, including total equipment valuation, warranty coverage status, and quick requisition shortcuts
 * @returns {React.ReactElement} Equipment distribution chart card JSX
 */
export const EmployeeAssetDistributionChart: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const assets = useAssetStore((state) => state.assets);
  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);

  const [activeTab, setActiveTab] = useState<TabView>('category');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const themeColor = useThemeStore((state) => state.themeColor);
  const currentThemeHex = useMemo(() => {
    return THEME_COLORS.find((opt) => opt.value === themeColor)?.color ?? '#155DFC';
  }, [themeColor]);

  const allocatedAssets = useMemo(() => getAssetsForEmployee(user, assets), [user, assets]);
  const totalAssetsCount = allocatedAssets.length;

  // 1. Calculate Total Estimated Hardware Value
  const totalCustodyValue = useMemo(() => {
    return allocatedAssets.reduce((sum, asset) => sum + (asset.purchaseCost || 0), 0);
  }, [allocatedAssets]);

  const formattedValuation = useMemo(() => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(totalCustodyValue);
  }, [totalCustodyValue]);

  // 2. Calculate Active Warranties Count
  const activeWarrantiesCount = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return allocatedAssets.filter((asset) => asset.warrantyExpiry && asset.warrantyExpiry >= today)
      .length;
  }, [allocatedAssets]);

  // 3. Compute Category Distribution Data
  const categoryData = useMemo<ChartDataItem[]>(() => {
    if (totalAssetsCount === 0) return [];

    const counts: Record<string, number> = {};
    allocatedAssets.forEach((asset) => {
      const cat = asset.category || 'Other';
      counts[cat] = (counts[cat] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([cat, count]) => {
        const color =
          cat === EMPLOYEE_CHARTS_CONSTANTS.CATEGORIES.LAPTOP
            ? currentThemeHex
            : getCategoryColor(cat);
        return {
          name: cat,
          value: count,
          percentage: Math.round((count / totalAssetsCount) * 100),
          color,
          fill: color,
          icon: getCategoryIcon(cat),
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [allocatedAssets, totalAssetsCount, currentThemeHex]);

  // 4. Compute Status Distribution Data
  const statusData = useMemo<ChartDataItem[]>(() => {
    if (totalAssetsCount === 0) return [];

    const inUseCount = allocatedAssets.filter(
      (asset) => asset.status !== EMPLOYEE_CHARTS_CONSTANTS.ASSET_STATUSES.MAINTENANCE,
    ).length;
    const maintenanceCount = allocatedAssets.filter(
      (asset) => asset.status === EMPLOYEE_CHARTS_CONSTANTS.ASSET_STATUSES.MAINTENANCE,
    ).length;

    const items: ChartDataItem[] = [];

    if (inUseCount > 0) {
      items.push({
        name: EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.STATUS_LABELS.IN_USE,
        value: inUseCount,
        percentage: Math.round((inUseCount / totalAssetsCount) * 100),
        color: currentThemeHex,
        fill: currentThemeHex,
        icon: CheckCircle2,
      });
    }

    if (maintenanceCount > 0) {
      items.push({
        name: EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.STATUS_LABELS.IN_MAINTENANCE,
        value: maintenanceCount,
        percentage: Math.round((maintenanceCount / totalAssetsCount) * 100),
        color: EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.COLORS.Maintenance,
        fill: EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.COLORS.Maintenance,
        icon: Wrench,
      });
    }

    return items;
  }, [allocatedAssets, totalAssetsCount, currentThemeHex]);

  const activeChartData =
    activeTab === EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.TAB_VALUES.CATEGORY
      ? categoryData
      : statusData;

  return (
    <div
      data-testid="employee-asset-distribution-chart"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs text-left flex flex-col justify-between h-full space-y-4"
    >
      {/* 1. Header with Title, Tab Toggle, and Asset Count Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary">
            <PieChartIcon className="size-4 sm:size-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
              <span>{EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.TITLE}</span>
              {totalAssetsCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary">
                  {totalAssetsCount} {totalAssetsCount === 1 ? 'Device' : 'Devices'}
                </span>
              )}
            </h2>
            <p className="text-xs text-muted-foreground">
              {EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.SUBTITLE}
            </p>
          </div>
        </div>

        {totalAssetsCount > 0 && (
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() => {
                setActiveTab(EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.TAB_VALUES.CATEGORY);
                setActiveIndex(null);
              }}
              className={`px-2.5 py-1 text-xs rounded-lg transition-all cursor-pointer ${
                activeTab === EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.TAB_VALUES.CATEGORY
                  ? 'bg-primary text-primary-foreground shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              {EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.TABS.CATEGORY}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab(EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.TAB_VALUES.STATUS);
                setActiveIndex(null);
              }}
              className={`px-2.5 py-1 text-xs rounded-lg transition-all cursor-pointer ${
                activeTab === EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.TAB_VALUES.STATUS
                  ? 'bg-primary text-primary-foreground shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              {EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.TABS.STATUS}
            </button>
          </div>
        )}
      </div>

      {/* 2. Main Visualization or Empty State */}
      {totalAssetsCount === 0 ? (
        <div className="py-8 text-center space-y-3 my-auto">
          <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
            <Box className="size-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.EMPTY_TITLE}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 max-w-xs mx-auto">
              {EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.EMPTY_DESC}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() =>
              openRequestModal(undefined, EMPLOYEE_CHARTS_CONSTANTS.WORKFLOW_MODES.NEW_ASSET)
            }
            className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="size-3.5" />
            <span>{EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.EMPTY_BUTTON}</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Donut Chart with Center Summary */}
          <div className="w-full h-48 sm:h-52 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={180}>
              <RechartsPieChart>
                <Pie
                  data={activeChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={activeChartData.length > 1 ? 3 : 0}
                />
                <Tooltip content={<CustomPieTooltip />} />
              </RechartsPieChart>
            </ResponsiveContainer>

            {/* Centered Donut Metric */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none">
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {totalAssetsCount}
              </span>
              <span className="text-[11px] font-semibold text-slate-400">
                {activeTab === EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.TAB_VALUES.CATEGORY
                  ? EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.TOTAL_DEVICES_LABEL
                  : EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.FOOTER.IN_CUSTODY_LABEL}
              </span>
            </div>
          </div>

          {/* Interactive Category / Status Pill Legend */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
            {activeChartData.map((item, index) => {
              const Icon = item.icon || Box;
              const isHovered = activeIndex === index;
              return (
                <div
                  key={item.name}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseLeave={() => setActiveIndex(null)}
                  className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                    isHovered
                      ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 shadow-xs'
                      : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-100 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="size-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <Icon className="size-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {item.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 text-right">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.value}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">
                      ({item.percentage}%)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Insights Footer: Valuation & Warranty Health */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <DollarSign className="size-3.5" />
              </div>
              <div className="truncate">
                <span className="text-slate-400">
                  {EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.FOOTER.HARDWARE_VALUE_LABEL}
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {formattedValuation}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="size-3.5" />
              </div>
              <div className="truncate">
                <span className="text-slate-400">
                  {EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.FOOTER.WARRANTY_ACTIVE_LABEL}
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {activeWarrantiesCount}/{totalAssetsCount}
                  {EMPLOYEE_CHARTS_CONSTANTS.ASSET_DISTRIBUTION.FOOTER.DEVICES_SUFFIX}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
