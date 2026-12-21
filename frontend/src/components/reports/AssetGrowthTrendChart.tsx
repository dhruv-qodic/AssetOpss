import React, { useMemo } from 'react';
import { TrendingUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useAssetStore } from '@/store/useAssetStore';
import { ASSET_GROWTH_TREND_CHART_CONSTANTS } from '@/components/reports/constants/AssetGrowthTrendChart.constants';

/**
 * Interface representing a time-series point along the asset trajectory chart
 * @property {string} date - Time or date label along the X axis
 * @property {number} allocated - Number of deployed/allocated assets at this point
 * @property {number} available - Number of available/in-stock assets at this point
 */
interface TrendDataPoint {
  date: string;
  allocated: number;
  available: number;
}

/**
 * Props interface for AssetGrowthTrendChart component
 * @property {string} [timeRange] - Selected time range filter string (e.g. 'Last 30 Days')
 */
interface AssetGrowthTrendChartProps {
  timeRange?: string;
}

/**
 * @description: Renders an area trend chart visualizing asset growth and deployment trajectories over time
 * @param {AssetGrowthTrendChartProps} props - Component properties containing the selected time range
 * @returns {React.ReactElement} Asset growth trend chart component JSX
 */
export const AssetGrowthTrendChart: React.FC<AssetGrowthTrendChartProps> = ({
  timeRange = ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.LAST_30_DAYS,
}) => {
  const { t: translateReports } = useTranslation(
    ASSET_GROWTH_TREND_CHART_CONSTANTS.I18N_KEYS.REPORT_NAMESPACE,
  );
  const { t: translateAssets } = useTranslation(
    ASSET_GROWTH_TREND_CHART_CONSTANTS.I18N_KEYS.ASSET_NAMESPACE,
  );

  const assets = useAssetStore((state) => state.assets);
  const liveAllocated = assets.filter(
    (asset) => asset.status === ASSET_GROWTH_TREND_CHART_CONSTANTS.STATUSES.ALLOCATED,
  ).length;
  const liveAvailable = assets.filter(
    (asset) => asset.status === ASSET_GROWTH_TREND_CHART_CONSTANTS.STATUSES.AVAILABLE,
  ).length;

  const allocatedLabel = translateAssets(
    ASSET_GROWTH_TREND_CHART_CONSTANTS.I18N_KEYS.STATUS_ALLOCATED,
    {
      defaultValue: ASSET_GROWTH_TREND_CHART_CONSTANTS.ALLOCATED_LABEL,
    },
  );

  const availableLabel = translateAssets(
    ASSET_GROWTH_TREND_CHART_CONSTANTS.I18N_KEYS.STATUS_AVAILABLE,
    {
      defaultValue: ASSET_GROWTH_TREND_CHART_CONSTANTS.AVAILABLE_LABEL,
    },
  );

  /**
   * @description: Resolves the localized display label for the selected time range filter
   * @returns {string} Localized time range string
   */
  const timeRangeLabel = useMemo(() => {
    switch (timeRange) {
      case ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.LAST_7_DAYS:
        return translateReports(ASSET_GROWTH_TREND_CHART_CONSTANTS.I18N_KEYS.LAST_7_DAYS, {
          defaultValue: ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.LAST_7_DAYS,
        });
      case ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.LAST_30_DAYS:
        return translateReports(ASSET_GROWTH_TREND_CHART_CONSTANTS.I18N_KEYS.LAST_30_DAYS, {
          defaultValue: ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.LAST_30_DAYS,
        });
      case ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.LAST_90_DAYS:
        return translateReports(ASSET_GROWTH_TREND_CHART_CONSTANTS.I18N_KEYS.LAST_90_DAYS, {
          defaultValue: ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.LAST_90_DAYS,
        });
      case ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.YEAR_TO_DATE:
        return translateReports(ASSET_GROWTH_TREND_CHART_CONSTANTS.I18N_KEYS.YEAR_TO_DATE, {
          defaultValue: ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.YEAR_TO_DATE,
        });
      case ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.ALL_TIME:
        return translateReports(ASSET_GROWTH_TREND_CHART_CONSTANTS.I18N_KEYS.ALL_TIME, {
          defaultValue: ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.ALL_TIME,
        });
      default:
        return timeRange;
    }
  }, [timeRange, translateReports]);

  /**
   * @description: Computes time-series trend points for allocated and available asset numbers across the selected timeframe
   * @returns {TrendDataPoint[]} Array of trend data point objects
   */
  const trendData = useMemo<TrendDataPoint[]>(() => {
    const endAllocated = liveAllocated;
    const endAvailable = liveAvailable;

    const calcPoint = (factor: number, maxValue: number) => {
      return Math.max(0, Math.round(maxValue * factor));
    };

    switch (timeRange) {
      case ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.LAST_7_DAYS:
        return [
          {
            date: 'Mon',
            allocated: calcPoint(0.5, endAllocated),
            available: calcPoint(0.6, endAvailable),
          },
          {
            date: 'Tue',
            allocated: calcPoint(0.6, endAllocated),
            available: calcPoint(0.7, endAvailable),
          },
          {
            date: 'Wed',
            allocated: calcPoint(0.7, endAllocated),
            available: calcPoint(0.7, endAvailable),
          },
          {
            date: 'Thu',
            allocated: calcPoint(0.8, endAllocated),
            available: calcPoint(0.8, endAvailable),
          },
          {
            date: 'Fri',
            allocated: calcPoint(0.9, endAllocated),
            available: calcPoint(0.9, endAvailable),
          },
          { date: 'Sat', allocated: endAllocated, available: calcPoint(0.9, endAvailable) },
          { date: 'Sun', allocated: endAllocated, available: endAvailable },
        ];
      case ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.LAST_90_DAYS:
        return [
          {
            date: 'Month 1',
            allocated: calcPoint(0.4, endAllocated),
            available: calcPoint(0.5, endAvailable),
          },
          {
            date: 'Month 2',
            allocated: calcPoint(0.7, endAllocated),
            available: calcPoint(0.8, endAvailable),
          },
          { date: 'Month 3', allocated: endAllocated, available: endAvailable },
        ];
      case ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.YEAR_TO_DATE:
        return [
          {
            date: 'Jan',
            allocated: calcPoint(0.3, endAllocated),
            available: calcPoint(0.4, endAvailable),
          },
          {
            date: 'Feb',
            allocated: calcPoint(0.5, endAllocated),
            available: calcPoint(0.6, endAvailable),
          },
          {
            date: 'Mar',
            allocated: calcPoint(0.7, endAllocated),
            available: calcPoint(0.7, endAvailable),
          },
          {
            date: 'Apr',
            allocated: calcPoint(0.85, endAllocated),
            available: calcPoint(0.8, endAvailable),
          },
          { date: 'May', allocated: endAllocated, available: endAvailable },
        ];
      case ASSET_GROWTH_TREND_CHART_CONSTANTS.TIME_RANGES.ALL_TIME:
        return [
          {
            date: '2022',
            allocated: calcPoint(0.2, endAllocated),
            available: calcPoint(0.3, endAvailable),
          },
          {
            date: '2023',
            allocated: calcPoint(0.4, endAllocated),
            available: calcPoint(0.5, endAvailable),
          },
          {
            date: '2024',
            allocated: calcPoint(0.7, endAllocated),
            available: calcPoint(0.7, endAvailable),
          },
          {
            date: '2025',
            allocated: calcPoint(0.9, endAllocated),
            available: calcPoint(0.85, endAvailable),
          },
          { date: '2026', allocated: endAllocated, available: endAvailable },
        ];
      default:
        // Default: Last 30 Days (7 distinct progression intervals)
        return [
          {
            date: 'May 10',
            allocated: calcPoint(0.55, endAllocated),
            available: calcPoint(0.55, endAvailable),
          },
          {
            date: 'May 12',
            allocated: calcPoint(0.62, endAllocated),
            available: calcPoint(0.63, endAvailable),
          },
          {
            date: 'May 14',
            allocated: calcPoint(0.68, endAllocated),
            available: calcPoint(0.71, endAvailable),
          },
          {
            date: 'May 16',
            allocated: calcPoint(0.76, endAllocated),
            available: calcPoint(0.79, endAvailable),
          },
          {
            date: 'May 18',
            allocated: calcPoint(0.88, endAllocated),
            available: calcPoint(0.88, endAvailable),
          },
          {
            date: 'May 20',
            allocated: calcPoint(0.95, endAllocated),
            available: calcPoint(0.94, endAvailable),
          },
          { date: 'May 22', allocated: endAllocated, available: endAvailable },
        ];
    }
  }, [timeRange, liveAllocated, liveAvailable]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 shadow-xs flex flex-col justify-between h-full">
      {/* Header and Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
            <TrendingUp className="size-4" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
              {translateReports(ASSET_GROWTH_TREND_CHART_CONSTANTS.I18N_KEYS.TITLE, {
                defaultValue: ASSET_GROWTH_TREND_CHART_CONSTANTS.TITLE,
              })}
            </h3>
            <span className="text-[11px] text-slate-400 font-medium">
              {translateReports(ASSET_GROWTH_TREND_CHART_CONSTANTS.I18N_KEYS.TIMELINE, {
                defaultValue: ASSET_GROWTH_TREND_CHART_CONSTANTS.TIMELINE_PREFIX,
              })}
              {timeRangeLabel}
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-primary rounded-full" />
            <span className="text-slate-600 dark:text-slate-300">{allocatedLabel}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 bg-sky-400 rounded-full" />
            <span className="text-slate-600 dark:text-slate-300">{availableLabel}</span>
          </div>
        </div>
      </div>

      {/* Area Chart Container */}
      <div className="w-full h-64 sm:h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient
                id={ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.GRADIENT_ALLOCATED_ID}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset={ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.GRADIENT_STOP_5}
                  stopColor={ASSET_GROWTH_TREND_CHART_CONSTANTS.COLORS.ALLOCATED}
                  stopOpacity={0.25}
                />
                <stop
                  offset={ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.GRADIENT_STOP_95}
                  stopColor={ASSET_GROWTH_TREND_CHART_CONSTANTS.COLORS.ALLOCATED}
                  stopOpacity={0.0}
                />
              </linearGradient>
              <linearGradient
                id={ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.GRADIENT_AVAILABLE_ID}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset={ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.GRADIENT_STOP_5}
                  stopColor={ASSET_GROWTH_TREND_CHART_CONSTANTS.COLORS.AVAILABLE}
                  stopOpacity={0.25}
                />
                <stop
                  offset={ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.GRADIENT_STOP_95}
                  stopColor={ASSET_GROWTH_TREND_CHART_CONSTANTS.COLORS.AVAILABLE}
                  stopOpacity={0.0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray={ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.GRID_STROKE_DASH}
              vertical={false}
              className="stroke-slate-100 dark:stroke-slate-800/80"
            />

            <XAxis
              dataKey={ASSET_GROWTH_TREND_CHART_CONSTANTS.DATA_KEYS.DATE}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: ASSET_GROWTH_TREND_CHART_CONSTANTS.COLORS.TICK }}
              dy={10}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: ASSET_GROWTH_TREND_CHART_CONSTANTS.COLORS.TICK }}
              dx={-5}
            />

            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload.length) {
                  return (
                    <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-xl border border-slate-200/80 dark:border-slate-700 text-xs space-y-1.5 animate-in fade-in zoom-in-95">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">{label}</p>
                      <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-primary" />
                        <span className="text-slate-500 dark:text-slate-400">
                          {allocatedLabel}:
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {payload[0]?.value}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="size-2 rounded-full bg-sky-400" />
                        <span className="text-slate-500 dark:text-slate-400">
                          {availableLabel}:
                        </span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {payload[1]?.value}
                        </span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />

            <Area
              type={ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.AREA_TYPE}
              dataKey={ASSET_GROWTH_TREND_CHART_CONSTANTS.DATA_KEYS.ALLOCATED}
              stroke={ASSET_GROWTH_TREND_CHART_CONSTANTS.COLORS.ALLOCATED}
              strokeWidth={ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.AREA_STROKE_WIDTH}
              fillOpacity={1}
              fill={`url(#${ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.GRADIENT_ALLOCATED_ID})`}
            />

            <Area
              type={ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.AREA_TYPE}
              dataKey={ASSET_GROWTH_TREND_CHART_CONSTANTS.DATA_KEYS.AVAILABLE}
              stroke={ASSET_GROWTH_TREND_CHART_CONSTANTS.COLORS.AVAILABLE}
              strokeWidth={ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.AREA_STROKE_WIDTH}
              fillOpacity={1}
              fill={`url(#${ASSET_GROWTH_TREND_CHART_CONSTANTS.CHART_CONFIG.GRADIENT_AVAILABLE_ID})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AssetGrowthTrendChart;
