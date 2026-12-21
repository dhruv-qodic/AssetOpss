import React, { useMemo, useState } from 'react';
import { BarChart3, Plus, ClipboardList } from 'lucide-react';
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
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { Button } from '@/components/ui/button';
import { useThemeStore } from '@/store/useThemeStore';
import { THEME_COLORS } from '@/constant/theme';
import { EMPLOYEE_CHARTS_CONSTANTS } from '@/components/employee/constants/EmployeeDashboardCharts.constants';

/**
 * @description: Active tab view mode for the requisition and ticket activity chart
 */
export type TabView = 'type' | 'status';

/**
 * @description: Data structure for bar chart data points grouped by hardware requisition category
 * @property {string} category - Hardware or requisition category name
 * @property {number} Pending - Count of pending requests in this category
 * @property {number} InProgress - Count of in-progress or reviewed requests in this category
 * @property {number} Resolved - Count of resolved or completed requests in this category
 * @property {number} total - Total request volume across this category
 */
export interface TypeBarDataPoint {
  category: string;
  Pending: number;
  InProgress: number;
  Resolved: number;
  total: number;
}

/**
 * @description: Data structure for bar chart data points representing lifecycle status pipeline stages
 * @property {string} stage - Request lifecycle stage label (Pending, In Progress, Resolved, Rejected)
 * @property {number} count - Count of user requests currently in this stage
 * @property {string} color - Hex color code for the bar segment
 * @property {string} fill - Recharts fill color hex code
 * @property {number} percentage - Percentage share of total submitted requests
 */
export interface StatusBarDataPoint {
  stage: string;
  count: number;
  color: string;
  fill: string;
  percentage: number;
}

/**
 * @description: Custom Tooltip component for the Request & Requisition Activity Bar Chart
 * @param {object} props - Tooltip properties supplied by Recharts
 * @param {boolean} [props.active] - Whether the tooltip is currently triggered by hover
 * @param {Array<{ name: string; value: number; color: string; fill?: string }>} [props.payload] - Array containing active chart series item data
 * @param {string} [props.label] - Category or stage label for the hovered bar
 * @param {TabView} props.activeTab - Active view mode ('type' or 'status')
 * @returns {React.ReactElement | null} Styled tooltip card JSX or null
 */
const CustomBarTooltip = ({
  active,
  payload,
  label,
  activeTab,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string; fill?: string }>;
  label?: string;
  activeTab: TabView;
}) => {
  if (active && payload && payload.length > 0) {
    if (activeTab === 'status') {
      const entry = payload[0];
      return (
        <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-xl border border-slate-200/80 dark:border-slate-700 text-xs space-y-1 animate-in fade-in zoom-in-95 pointer-events-none text-left">
          <p className="font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-700 pb-1">
            {label} Stage
          </p>
          <div className="flex items-center justify-between gap-4 pt-0.5 text-slate-600 dark:text-slate-300">
            <div className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full"
                style={{ backgroundColor: entry.fill || entry.color }}
              />
              <span>Requests:</span>
            </div>
            <span className="font-bold text-slate-900 dark:text-white">
              {entry.value} {entry.value === 1 ? 'ticket' : 'tickets'}
            </span>
          </div>
        </div>
      );
    }

    const totalInCat = payload.reduce((acc, curr) => acc + (curr.value || 0), 0);

    return (
      <div className="bg-white dark:bg-slate-800 p-3 rounded-xl shadow-xl border border-slate-200/80 dark:border-slate-700 text-xs space-y-1.5 animate-in fade-in zoom-in-95 pointer-events-none text-left min-w-[150px]">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700 pb-1">
          <span className="font-bold text-slate-900 dark:text-white">{label}</span>
          <span className="text-[10px] font-semibold text-slate-400">Total: {totalInCat}</span>
        </div>
        {payload.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-4 text-slate-600 dark:text-slate-300"
          >
            <div className="flex items-center gap-1.5">
              <span
                className="size-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.fill || entry.color }}
              />
              <span>{entry.name}:</span>
            </div>
            <span className="font-bold text-slate-900 dark:text-white">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

/**
 * @description: Renders a bar chart widget visualizing the employee's requisitions and support tickets by category (Hardware, Accessories, Repairs, Upgrades) and lifecycle stages (Pending, In Progress, Resolved), providing insights into IT turnaround times and resolution rates
 * @returns {React.ReactElement} Request activity and status pipeline chart card JSX
 */
export const EmployeeRequestActivityChart: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const requests = useEmployeePortalStore((state) => state.requests);
  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);

  const [activeTab, setActiveTab] = useState<TabView>('type');

  const themeColor = useThemeStore((state) => state.themeColor);
  const currentThemeHex = useMemo(() => {
    return THEME_COLORS.find((opt) => opt.value === themeColor)?.color ?? '#155DFC';
  }, [themeColor]);

  // Filter requests specifically belonging to this authenticated employee
  const userRequests = useMemo(() => {
    if (!user) return [];
    const cleanEmail = user.email ? user.email.trim().toLowerCase() : '';
    const cleanEmpId = user.employeeId ? user.employeeId.trim().toLowerCase() : '';
    const userName = user.name ? user.name.trim().toLowerCase() : '';

    return requests.filter(
      (request) =>
        (cleanEmail && request.employeeEmail.trim().toLowerCase() === cleanEmail) ||
        (cleanEmpId && request.employeeId.trim().toLowerCase() === cleanEmpId) ||
        (userName && request.employeeName.trim().toLowerCase() === userName),
    );
  }, [requests, user]);

  const totalRequestsCount = userRequests.length;

  // 1. Calculate Status Aggregations
  const resolvedCount = useMemo(() => {
    return userRequests.filter(
      (req) =>
        req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.RESOLVED ||
        req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.COMPLETED,
    ).length;
  }, [userRequests]);

  const inProgressCount = useMemo(() => {
    return userRequests.filter(
      (req) =>
        req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.REVIEWED ||
        req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.ACTION_TAKEN ||
        req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.APPROVED ||
        req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.IN_PROGRESS,
    ).length;
  }, [userRequests]);

  const pendingCount = useMemo(() => {
    return userRequests.filter(
      (req) => req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.PENDING,
    ).length;
  }, [userRequests]);

  const rejectedCount = useMemo(() => {
    return userRequests.filter(
      (req) => req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.REJECTED,
    ).length;
  }, [userRequests]);

  // Overall Resolution Rate %
  const resolutionRate = useMemo(() => {
    if (totalRequestsCount === 0) return 0;
    return Math.round((resolvedCount / totalRequestsCount) * 100);
  }, [resolvedCount, totalRequestsCount]);

  // 2. Data grouped by Request Type (Stacked Bar Chart)
  const typeChartData = useMemo<TypeBarDataPoint[]>(() => {
    const categories = [
      {
        key: 'Hardware',
        label: 'Hardware',
        filter: (t: string) => t === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_TYPES.NEW_HARDWARE,
      },
      {
        key: 'Accessory',
        label: 'Accessory',
        filter: (t: string) => t === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_TYPES.ACCESSORY,
      },
      {
        key: 'Repair',
        label: 'Repair',
        filter: (t: string) =>
          t === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_TYPES.MAINTENANCE ||
          t === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_TYPES.DAMAGE_REPORT,
      },
      {
        key: 'Upgrade/Other',
        label: 'Upgrade/Other',
        filter: (t: string) =>
          t === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_TYPES.UPGRADE ||
          t === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_TYPES.EQUIPMENT_RETURN ||
          t === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_TYPES.OTHER,
      },
    ];

    return categories.map((cat) => {
      const catRequests = userRequests.filter((req) => cat.filter(req.type));
      const pending = catRequests.filter(
        (req) => req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.PENDING,
      ).length;
      const inProgress = catRequests.filter(
        (req) =>
          req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.REVIEWED ||
          req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.ACTION_TAKEN ||
          req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.APPROVED ||
          req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.IN_PROGRESS,
      ).length;
      const resolved = catRequests.filter(
        (req) =>
          req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.RESOLVED ||
          req.status === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_STATUSES.COMPLETED,
      ).length;

      return {
        category: cat.label,
        Pending: pending,
        InProgress: inProgress,
        Resolved: resolved,
        total: catRequests.length,
      };
    });
  }, [userRequests]);

  // 3. Data grouped by Status Pipeline (Single Bar Chart)
  const statusChartData = useMemo<StatusBarDataPoint[]>(() => {
    return [
      {
        stage: EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.SERIES_LABELS.PENDING,
        count: pendingCount,
        color: EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.COLORS.PENDING,
        fill: EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.COLORS.PENDING,
        percentage:
          totalRequestsCount > 0 ? Math.round((pendingCount / totalRequestsCount) * 100) : 0,
      },
      {
        stage: EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.SERIES_LABELS.IN_PROGRESS,
        count: inProgressCount,
        color: currentThemeHex,
        fill: currentThemeHex,
        percentage:
          totalRequestsCount > 0 ? Math.round((inProgressCount / totalRequestsCount) * 100) : 0,
      },
      {
        stage: EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.SERIES_LABELS.RESOLVED,
        count: resolvedCount,
        color: EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.COLORS.RESOLVED,
        fill: EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.COLORS.RESOLVED,
        percentage:
          totalRequestsCount > 0 ? Math.round((resolvedCount / totalRequestsCount) * 100) : 0,
      },
      {
        stage: EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.SERIES_LABELS.REJECTED,
        count: rejectedCount,
        color: EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.COLORS.REJECTED,
        fill: EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.COLORS.REJECTED,
        percentage:
          totalRequestsCount > 0 ? Math.round((rejectedCount / totalRequestsCount) * 100) : 0,
      },
    ];
  }, [
    pendingCount,
    inProgressCount,
    resolvedCount,
    rejectedCount,
    totalRequestsCount,
    currentThemeHex,
  ]);

  return (
    <div
      data-testid="employee-request-activity-chart"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs text-left flex flex-col justify-between h-full space-y-4"
    >
      {/* 1. Header with Title, Tab Switcher, and Resolution Rate Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
            <BarChart3 className="size-4 sm:size-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
              <span>{EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.TITLE}</span>
              {totalRequestsCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
                  {totalRequestsCount} {totalRequestsCount === 1 ? 'Request' : 'Requests'}
                </span>
              )}
            </h2>
            <p className="text-xs text-muted-foreground">
              {EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.SUBTITLE}
            </p>
          </div>
        </div>

        {totalRequestsCount > 0 && (
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl self-start sm:self-auto">
            <button
              type="button"
              onClick={() =>
                setActiveTab(EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.TAB_VALUES.TYPE)
              }
              className={`px-2.5 py-1 text-xs rounded-lg transition-all cursor-pointer ${
                activeTab === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.TAB_VALUES.TYPE
                  ? 'bg-primary text-primary-foreground shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              {EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.TABS.BY_TYPE}
            </button>
            <button
              type="button"
              onClick={() =>
                setActiveTab(EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.TAB_VALUES.STATUS)
              }
              className={`px-2.5 py-1 text-xs rounded-lg transition-all cursor-pointer ${
                activeTab === EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.TAB_VALUES.STATUS
                  ? 'bg-primary text-primary-foreground shadow-xs font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
              }`}
            >
              {EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.TABS.BY_STATUS}
            </button>
          </div>
        )}
      </div>

      {/* 2. Main Visualization or Empty State */}
      {totalRequestsCount === 0 ? (
        <div className="py-8 text-center space-y-3 my-auto">
          <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
            <ClipboardList className="size-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.EMPTY_TITLE}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 max-w-xs mx-auto">
              {EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.EMPTY_DESC}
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
            <span>{EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.EMPTY_BUTTON}</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Bar Chart Container */}
          <div className="w-full h-52 sm:h-56">
            <ResponsiveContainer width="100%" height="100%" minWidth={200} minHeight={180}>
              {activeTab === 'type' ? (
                <BarChart
                  data={typeChartData}
                  margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <XAxis
                    dataKey="category"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#94A3B8' }}
                    dy={5}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#94A3B8' }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                    content={<CustomBarTooltip activeTab="type" />}
                  />
                  <Legend
                    iconType="circle"
                    iconSize={7}
                    wrapperStyle={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      paddingBottom: '8px',
                      fontSize: '11px',
                    }}
                  />
                  <Bar
                    dataKey="Resolved"
                    name="Resolved"
                    stackId="a"
                    fill={EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.COLORS.RESOLVED}
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="InProgress"
                    name="In Progress"
                    stackId="a"
                    fill={currentThemeHex}
                    radius={[0, 0, 0, 0]}
                  />
                  <Bar
                    dataKey="Pending"
                    name="Pending"
                    stackId="a"
                    fill={EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.COLORS.PENDING}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              ) : (
                <BarChart
                  data={statusChartData}
                  margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    className="stroke-slate-100 dark:stroke-slate-800"
                  />
                  <XAxis
                    dataKey="stage"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#94A3B8' }}
                    dy={5}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#94A3B8' }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                    content={<CustomBarTooltip activeTab="status" />}
                  />
                  <Bar dataKey="count" radius={[5, 5, 0, 0]} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>

          {/* Quick Metrics Bar: Resolution Rate, Queue Count, Active Helpdesk */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-xs">
            <div className="p-2 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-center">
              <span className="block text-[10px] text-slate-400 font-medium">
                {EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.METRICS.RESOLUTION_RATE}
              </span>
              <span className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
                {resolutionRate}%
              </span>
            </div>

            <div className="p-2 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-center">
              <span className="block text-[10px] text-slate-400 font-medium">
                {EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.METRICS.IN_PROGRESS}
              </span>
              <span className="text-xs sm:text-sm font-bold text-primary">
                {inProgressCount + pendingCount}{' '}
                {EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.METRICS.ACTIVE}
              </span>
            </div>

            <div className="p-2 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-center">
              <span className="block text-[10px] text-slate-400 font-medium">
                {EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.METRICS.COMPLETED}
              </span>
              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {resolvedCount} {EMPLOYEE_CHARTS_CONSTANTS.REQUEST_ACTIVITY.METRICS.DONE}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
