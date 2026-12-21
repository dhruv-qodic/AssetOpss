import React, { useMemo } from 'react';
import { BarChart3, Layers } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useAssetStore } from '@/store/useAssetStore';
import { useCategoryStore } from '@/store/useCategoryStore';
import { useTranslation } from 'react-i18next';
import {
  ACTIVE_ALLOCATIONS_CHART_TEXT,
  ACTIVE_ALLOCATIONS_CHART_STATUS,
  ACTIVE_ALLOCATIONS_CHART_CONFIG,
} from '@/components/allocations/constants/ActiveAllocationsChart.constants';

/**
 * Props for ActiveAllocationsChart component
 * @property {string} [className] - Optional custom CSS class name for styling
 */
interface ActiveAllocationsChartProps {
  className?: string;
}

/**
 * @description: Renders a bar chart breakdown of active vs available allocations across device categories
 * @param {ActiveAllocationsChartProps} props - Component properties containing optional className
 * @returns {React.ReactElement} Active allocations chart component JSX
 */
export const ActiveAllocationsChart: React.FC<ActiveAllocationsChartProps> = ({ className }) => {
  const { t: translateAllocations } = useTranslation('allocation');
  const { t: translateAssets } = useTranslation('asset');
  const assets = useAssetStore((state) => state.assets);

  /**
   * @description: Filters all assets currently allocated to employees
   * @returns {Asset[]} Array of allocated assets
   */
  const activeAssets = useMemo(() => {
    return assets.filter((asset) => asset.status === ACTIVE_ALLOCATIONS_CHART_STATUS.ALLOCATED);
  }, [assets]);

  const categories = useCategoryStore((state) => state.categories);

  /**
   * @description: Aggregates active allocation breakdown and available inventory count per asset category
   * @returns {Array<{ category: string; activeAllocated: number; available: number; total: number }>} Chart data points array
   */
  const chartData = useMemo(() => {
    const mainCategories = categories.slice(0, 6).map((category) => category.name);

    return mainCategories.map((cat) => {
      const categoryTotal = assets.filter((asset) => asset.category === cat);
      const activeAllocated = categoryTotal.filter(
        (asset) => asset.status === ACTIVE_ALLOCATIONS_CHART_STATUS.ALLOCATED,
      ).length;
      const available = categoryTotal.filter(
        (asset) => asset.status === ACTIVE_ALLOCATIONS_CHART_STATUS.AVAILABLE,
      ).length;

      return {
        category: translateAssets(`categories.${cat}`, { defaultValue: cat }),
        activeAllocated,
        available,
        total: categoryTotal.length,
      };
    });
  }, [assets, categories, translateAssets]);

  const activeAllocatedLabel = translateAllocations('chart.activeAllocated', {
    defaultValue: ACTIVE_ALLOCATIONS_CHART_TEXT.ACTIVE_ALLOCATED,
  });
  const availableInventoryLabel = translateAllocations('chart.availableInventory', {
    defaultValue: ACTIVE_ALLOCATIONS_CHART_TEXT.AVAILABLE_INVENTORY,
  });

  return (
    <div
      data-testid={ACTIVE_ALLOCATIONS_CHART_CONFIG.TEST_ID}
      className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col justify-between h-full text-left ${className || ''}`}
    >
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-primary/10 text-primary">
            <BarChart3 className="size-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {translateAllocations('chart.breakdownTitle', {
                defaultValue: ACTIVE_ALLOCATIONS_CHART_TEXT.TITLE,
              })}
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">
              {translateAllocations('chart.breakdownSubtitle', {
                defaultValue: ACTIVE_ALLOCATIONS_CHART_TEXT.SUBTITLE,
              })}
            </span>
          </div>
        </div>

        {/* Active Total Badge */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-primary/10 text-primary border border-primary/20">
            <Layers className="size-3.5" />
            {activeAssets.length}{' '}
            {translateAllocations('chart.activeDevicesSuffix', {
              defaultValue: ACTIVE_ALLOCATIONS_CHART_TEXT.ACTIVE_DEVICES_SUFFIX,
            })}
          </span>
        </div>
      </div>

      {/* Recharts Bar Chart Visualization */}
      <div className="w-full h-64 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              className="stroke-slate-100 dark:stroke-slate-800/80"
            />
            <XAxis
              dataKey="category"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: ACTIVE_ALLOCATIONS_CHART_CONFIG.TICK_FILL }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: ACTIVE_ALLOCATIONS_CHART_CONFIG.TICK_FILL }}
              dx={-5}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: ACTIVE_ALLOCATIONS_CHART_CONFIG.TOOLTIP_CURSOR_FILL }}
              content={({ active, payload, label }) => {
                if (active && payload.length) {
                  return (
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-xl border border-slate-200/80 dark:border-slate-700 text-xs space-y-1.5 animate-in fade-in zoom-in-95">
                      <p className="font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-700/60 pb-1">
                        {label}
                      </p>
                      {payload.map((entry) => (
                        <div key={entry.name} className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="size-2 rounded-full"
                              style={{ backgroundColor: entry.color }}
                            />
                            <span className="text-slate-500 dark:text-slate-400">
                              {entry.name}:
                            </span>
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {entry.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              iconType={ACTIVE_ALLOCATIONS_CHART_CONFIG.LEGEND_ICON_TYPE}
              wrapperStyle={{ paddingTop: '8px', paddingBottom: '4px', fontSize: '11px' }}
            />
            <Bar
              dataKey="activeAllocated"
              name={activeAllocatedLabel}
              fill={ACTIVE_ALLOCATIONS_CHART_CONFIG.ALLOCATED_BAR_FILL}
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />
            <Bar
              dataKey="available"
              name={availableInventoryLabel}
              fill={ACTIVE_ALLOCATIONS_CHART_CONFIG.AVAILABLE_BAR_FILL}
              radius={[4, 4, 0, 0]}
              maxBarSize={28}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ActiveAllocationsChart;
