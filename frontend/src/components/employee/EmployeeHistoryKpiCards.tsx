import React, { useMemo } from 'react';
import { History, Package, AlertTriangle, RotateCcw, TrendingUp } from 'lucide-react';
import type { HistoryRecord } from '@/types/activity';
import { EMPLOYEE_HISTORY_CONSTANTS } from '@/components/employee/constants/EmployeeHistory.constants';
import { EMPLOYEE_WORKFLOW_MODES } from '@/components/employee/constants/employee.constants';

/**
 * Props for EmployeeHistoryKpiCards component
 * @property {HistoryRecord[]} records - Array of employee history records used to derive metrics
 */
export interface EmployeeHistoryKpiCardsProps {
  records: HistoryRecord[];
}

/**
 * @description: Displays summary KPI cards for employee's overall activity, asset requisitions, issue reports, and returns
 * @param {EmployeeHistoryKpiCardsProps} props - Component properties containing employee records
 * @returns {React.ReactElement} KPI metrics grid component JSX
 */
export const EmployeeHistoryKpiCards: React.FC<EmployeeHistoryKpiCardsProps> = ({ records }) => {
  const kpi = useMemo(() => {
    const total = records.length;

    const requests = records.filter(
      (r) =>
        r.metadata?.workflowMode === EMPLOYEE_WORKFLOW_MODES.NEW_ASSET ||
        r.action.toLowerCase().includes(EMPLOYEE_HISTORY_CONSTANTS.KPI_KEYWORDS.REQUEST) ||
        (r.actionType === EMPLOYEE_HISTORY_CONSTANTS.ACTION_TYPES.CREATED &&
          r.category === EMPLOYEE_HISTORY_CONSTANTS.CATEGORIES.ASSET),
    ).length;

    const issues = records.filter(
      (r) =>
        r.metadata?.workflowMode === EMPLOYEE_WORKFLOW_MODES.REPORT_ISSUE ||
        r.action.toLowerCase().includes(EMPLOYEE_HISTORY_CONSTANTS.KPI_KEYWORDS.ISSUE) ||
        r.actionType === EMPLOYEE_HISTORY_CONSTANTS.ACTION_TYPES.MAINTENANCE,
    ).length;

    const allocations = records.filter(
      (r) =>
        r.category === EMPLOYEE_HISTORY_CONSTANTS.CATEGORIES.ALLOCATION ||
        r.actionType.includes(EMPLOYEE_HISTORY_CONSTANTS.ACTION_TYPES.RETURN) ||
        r.actionType.includes(EMPLOYEE_HISTORY_CONSTANTS.ACTION_TYPES.ALLOCAT) ||
        r.action.toLowerCase().includes(EMPLOYEE_HISTORY_CONSTANTS.KPI_KEYWORDS.RETURNED) ||
        r.action.toLowerCase().includes(EMPLOYEE_HISTORY_CONSTANTS.KPI_KEYWORDS.ALLOCATED),
    ).length;

    const requestRate = total > 0 ? `${Math.round((requests / total) * 100)}%` : '0%';
    const issueRate = total > 0 ? `${Math.round((issues / total) * 100)}%` : '0%';
    const allocationRate = total > 0 ? `${Math.round((allocations / total) * 100)}%` : '0%';

    return {
      total,
      requests,
      requestRate,
      issues,
      issueRate,
      allocations,
      allocationRate,
    };
  }, [records]);

  return (
    <div
      data-testid="employee-history-kpi-cards"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 w-full text-left"
    >
      {/* 1. Total History Card (Navy Dark Theme) */}
      <div
        className="relative overflow-hidden rounded-2xl p-5 sm:p-6 text-white transition-all duration-300 hover:shadow-xl group select-none border border-slate-800 flex flex-col justify-between bg-slate-900"
        data-testid="employee-kpi-total"
      >
        <div className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-primary/15 blur-3xl transition-all duration-500 group-hover:bg-primary/25" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 size-40 rounded-full bg-indigo-500/10 blur-2xl" />

        <div className="relative z-10 flex flex-col justify-between h-full space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-slate-800/90 text-primary border border-slate-700/60 shadow-xs">
                <History className="size-5" />
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase">
                  {EMPLOYEE_HISTORY_CONSTANTS.KPIS.TOTAL.TAG}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white tracking-tight">
                  {EMPLOYEE_HISTORY_CONSTANTS.KPIS.TOTAL.TITLE}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
              <TrendingUp className="size-3" />
              <span>{EMPLOYEE_HISTORY_CONSTANTS.KPIS.TOTAL.BADGE}</span>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-baseline gap-2">
              <span className="sm:text-4xl font-semibold tracking-tight text-white">
                {kpi.total}
              </span>
              <span className="text-xs text-slate-400 font-medium">
                {EMPLOYEE_HISTORY_CONSTANTS.KPIS.TOTAL.SUBTITLE}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Asset Requisitions Card (Theme Accented) */}
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between text-left"
        data-testid="employee-kpi-requests"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary border border-primary/20 dark:border-primary/30 shadow-2xs">
              <Package className="size-5" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
                {EMPLOYEE_HISTORY_CONSTANTS.KPIS.REQUESTS.TAG}
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
                {EMPLOYEE_HISTORY_CONSTANTS.KPIS.REQUESTS.TITLE}
              </h3>
            </div>
          </div>

          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary border border-primary/20 dark:border-primary/30 font-mono">
            {kpi.requestRate}
          </span>
        </div>

        <div className="pt-4">
          <div className="flex items-baseline gap-2">
            <span className="font-bold sm:text-4xl tracking-tight text-slate-900 dark:text-white">
              {kpi.requests}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {EMPLOYEE_HISTORY_CONSTANTS.KPIS.REQUESTS.SUBTITLE}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Issue Reports Card (Amber Theme) */}
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between text-left"
        data-testid="employee-kpi-issues"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200/60 dark:border-amber-800/60 shadow-2xs">
              <AlertTriangle className="size-5" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
                {EMPLOYEE_HISTORY_CONSTANTS.KPIS.ISSUES.TAG}
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
                {EMPLOYEE_HISTORY_CONSTANTS.KPIS.ISSUES.TITLE}
              </h3>
            </div>
          </div>

          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/60 font-mono">
            {kpi.issueRate}
          </span>
        </div>

        <div className="pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-mono">
              {kpi.issues}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {EMPLOYEE_HISTORY_CONSTANTS.KPIS.ISSUES.SUBTITLE}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Hardware Returns & Allocations Card (Emerald Theme) */}
      <div
        className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between text-left"
        data-testid="employee-kpi-allocations"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200/60 dark:border-emerald-800/60 shadow-2xs">
              <RotateCcw className="size-5" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
                {EMPLOYEE_HISTORY_CONSTANTS.KPIS.ALLOCATIONS.TAG}
              </span>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white tracking-tight">
                {EMPLOYEE_HISTORY_CONSTANTS.KPIS.ALLOCATIONS.TITLE}
              </h3>
            </div>
          </div>

          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60 font-mono">
            {kpi.allocationRate}
          </span>
        </div>

        <div className="pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-mono">
              {kpi.allocations}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {EMPLOYEE_HISTORY_CONSTANTS.KPIS.ALLOCATIONS.SUBTITLE}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeHistoryKpiCards;
