import { Navigate } from 'react-router-dom';
import { Sparkles, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { EmployeeDashboardStats } from '@/components/employee/EmployeeDashboardStats';
import { EmployeeQuickActions } from '@/components/employee/EmployeeQuickActions';
import { EmployeeAssetDistributionChart } from '@/components/employee/EmployeeAssetDistributionChart';
import { EmployeeRequestActivityChart } from '@/components/employee/EmployeeRequestActivityChart';
import { EmployeeDashboardAssets } from '@/components/employee/EmployeeDashboardAssets';
import { EmployeeDashboardRequests } from '@/components/employee/EmployeeDashboardRequests';
import { EMPLOYEE_DASHBOARD_PAGE_CONSTANTS } from '@/pages/constants/EmployeeDashboardPage.constants';

/**
 * @description: Root Employee Portal Dashboard page providing personalized greetings, KPI summary cards, interactive quick actions, visual equipment and requisition analytics charts, and detailed 4-row scrollable views for assigned assets and request tickets
 * @returns {React.ReactElement} Employee dashboard page view JSX
 */
export default function EmployeeDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);

  // Protect against non-employee access
  if (user && user.role !== 'EMPLOYEE') {
    return <Navigate to="/" replace />;
  }

  const firstName = user?.name
    ? user.name.split(' ')[0]
    : EMPLOYEE_DASHBOARD_PAGE_CONSTANTS.HERO.FALLBACK_NAME;

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-7 space-y-6 max-w-[1400px] w-full mx-auto animate-in fade-in duration-200 text-left">
      {/* 1. Hero / Personalized Welcome Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 sm:p-7 text-white shadow-md border border-slate-800">
        <div className="absolute right-0 top-0 -mt-6 -mr-6 size-48 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
        <div className="absolute right-32 bottom-0 -mb-8 size-40 rounded-full bg-primary/10 blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary/20 text-white border border-primary/30">
                <Sparkles className="size-3" />
                {EMPLOYEE_DASHBOARD_PAGE_CONSTANTS.HERO.BADGE}
              </span>
              {user?.department && (
                <span className="text-xs text-slate-400 font-medium">
                  {EMPLOYEE_DASHBOARD_PAGE_CONSTANTS.HERO.DEPARTMENT_SUFFIX(user.department)}
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {EMPLOYEE_DASHBOARD_PAGE_CONSTANTS.HERO.GREETING(firstName)}
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              {EMPLOYEE_DASHBOARD_PAGE_CONSTANTS.HERO.DESCRIPTION}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Button
              type="button"
              onClick={() => openRequestModal(undefined, 'NEW_ASSET')}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs sm:text-sm h-10 px-4 rounded-xl shadow-md shadow-primary/25 flex items-center gap-2 cursor-pointer transition-all"
            >
              <Plus className="size-4" />
              <span>{EMPLOYEE_DASHBOARD_PAGE_CONSTANTS.HERO.SUBMIT_BUTTON}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* 2. Top Summary KPI Stat Cards */}
      <EmployeeDashboardStats />

      {/* 3. Interactive Quick Actions */}
      <EmployeeQuickActions />

      {/* 4. Equipment & Request Analytics Charts (2 Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Left Column — Equipment Breakdown Donut Chart */}
        <EmployeeAssetDistributionChart />

        {/* Right Column — Requisition & Ticket Activity Bar Chart */}
        <EmployeeRequestActivityChart />
      </div>

      {/* 5. Main Content (2 Columns on large screens) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Column — Assigned Assets */}
        <EmployeeDashboardAssets />

        {/* Right Column — Asset Requests */}
        <EmployeeDashboardRequests />
      </div>
    </div>
  );
}
