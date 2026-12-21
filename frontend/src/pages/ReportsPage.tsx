import { useState, useTransition, useEffect } from 'react';
import { BarChart3 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';
import { ReportsFilterBar } from '@/components/reports/ReportsFilterBar';
import { ReportsKpiCards } from '@/components/reports/ReportsKpiCards';
import { AssetCategoryDistributionChart } from '@/components/reports/AssetCategoryDistributionChart';
import { AssetGrowthTrendChart } from '@/components/reports/AssetGrowthTrendChart';
import { TopDepartmentsChart } from '@/components/reports/TopDepartmentsChart';
import { GenerateReportModal } from '@/components/reports/GenerateReportModal';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorState } from '@/components/common/ErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { REPORTS_PAGE_CONSTANTS } from '@/pages/constants/ReportsPage.constants';

/**
 * @description: Reports and analytics page generating charts, distribution metrics, and exportable reports
 * @returns {React.ReactElement} Reports page component JSX
 */
export function ReportsPage() {
  const { t: translateReports } = useTranslation(REPORTS_PAGE_CONSTANTS.I18N_KEYS.REPORT_NAMESPACE);
  const [isPending, startTransition] = useTransition();
  const accessToken = useAuthStore((state) => state.accessToken);
  const assets = useAssetStore((state) => state.assets);
  const isAssetLoading = useAssetStore((state) => state.isLoading);
  const assetError = useAssetStore((state) => state.error);
  const fetchAssets = useAssetStore((state) => state.fetchAssets);
  const reloadAssets = useAssetStore((state) => state.reloadAssets);
  const openAddModal = useAssetStore((state) => state.openAddModal);

  const isEmpLoading = useEmployeeStore((state) => state.isLoading);
  const empError = useEmployeeStore((state) => state.error);
  const fetchEmployees = useEmployeeStore((state) => state.fetchEmployees);
  const reloadEmployees = useEmployeeStore((state) => state.reloadEmployees);

  useEffect(() => {
    if (!accessToken) return;
    if (useAssetStore.getState().assets.length === 0 && !useAssetStore.getState().isLoading) {
      void fetchAssets();
    }
    if (
      useEmployeeStore.getState().employees.length === 0 &&
      !useEmployeeStore.getState().isLoading
    ) {
      void fetchEmployees();
    }
  }, [accessToken, fetchAssets, fetchEmployees]);

  const [reportType, setReportType] = useState<string>(REPORTS_PAGE_CONSTANTS.DEFAULTS.REPORT_TYPE);
  const [timeRange, setTimeRange] = useState<string>(REPORTS_PAGE_CONSTANTS.DEFAULTS.TIME_RANGE);
  const [department, setDepartment] = useState<string>(REPORTS_PAGE_CONSTANTS.DEFAULTS.DEPARTMENT);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const isLoading = isAssetLoading || isEmpLoading;
  const error = assetError || empError;

  /**
   * @description: Retry fetching asset and employee records after network or store failure
   * @returns {void}
   */
  const handleRetry = () => {
    void reloadAssets();
    void reloadEmployees();
  };

  return (
    <div className="flex-1 p-5 sm:p-7 space-y-6 max-w-[1400px] w-full mx-auto animate-in fade-in duration-200 text-left">
      {/* Page Header */}
      <div className="flex items-start sm:items-center gap-3">
        <div className={REPORTS_PAGE_CONSTANTS.STYLES.HEADER_ICON_WRAPPER}>
          <BarChart3 className="size-6 sm:size-7" />
        </div>
        <div className="space-y-0.5 text-left">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {translateReports(REPORTS_PAGE_CONSTANTS.I18N_KEYS.TITLE, {
              defaultValue: REPORTS_PAGE_CONSTANTS.HEADER.TITLE,
            })}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            {translateReports(REPORTS_PAGE_CONSTANTS.I18N_KEYS.SUBTITLE, {
              defaultValue: REPORTS_PAGE_CONSTANTS.HEADER.SUBTITLE,
            })}
          </p>
        </div>
      </div>

      {/* Interactive Filter Bar */}
      <ReportsFilterBar
        reportType={reportType}
        setReportType={(val) => {
          startTransition(() => {
            setReportType(val);
          });
        }}
        timeRange={timeRange}
        setTimeRange={(val) => {
          startTransition(() => {
            setTimeRange(val);
          });
        }}
        department={department}
        setDepartment={(val) => {
          startTransition(() => {
            setDepartment(val);
          });
        }}
        onGenerateReport={() => setIsExportModalOpen(true)}
      />

      {/* 1. Loading State */}
      {isLoading && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-12 shadow-xs">
          <LoadingState
            icon={BarChart3}
            title={translateReports(REPORTS_PAGE_CONSTANTS.I18N_KEYS.LOADING_TITLE, {
              defaultValue: REPORTS_PAGE_CONSTANTS.LOADING.TITLE,
            })}
            description={translateReports(REPORTS_PAGE_CONSTANTS.I18N_KEYS.LOADING_DESCRIPTION, {
              defaultValue: REPORTS_PAGE_CONSTANTS.LOADING.DESCRIPTION,
            })}
            size={REPORTS_PAGE_CONSTANTS.LOADING.SIZE}
          />
        </div>
      )}

      {/* 2. Error State */}
      {!isLoading && error && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-12 shadow-xs">
          <ErrorState
            title={translateReports(REPORTS_PAGE_CONSTANTS.I18N_KEYS.ERROR_TITLE, {
              defaultValue: REPORTS_PAGE_CONSTANTS.ERROR_TITLE,
            })}
            message={error}
            onRetry={handleRetry}
          />
        </div>
      )}

      {/* 3. Empty State */}
      {!isLoading && !error && assets.length === 0 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-12 shadow-xs">
          <EmptyState
            icon={BarChart3}
            title={translateReports(REPORTS_PAGE_CONSTANTS.I18N_KEYS.EMPTY_TITLE, {
              defaultValue: REPORTS_PAGE_CONSTANTS.EMPTY.TITLE,
            })}
            description={translateReports(REPORTS_PAGE_CONSTANTS.I18N_KEYS.EMPTY_DESCRIPTION, {
              defaultValue: REPORTS_PAGE_CONSTANTS.EMPTY.DESCRIPTION,
            })}
            actionLabel={translateReports(REPORTS_PAGE_CONSTANTS.I18N_KEYS.EMPTY_ADD_ASSET, {
              defaultValue: REPORTS_PAGE_CONSTANTS.EMPTY.ACTION_LABEL,
            })}
            onAction={openAddModal}
          />
        </div>
      )}

      {/* 4. Success State (KPIs and Visualization Grid) */}
      {!isLoading && !error && assets.length > 0 && (
        <>
          {/* KPI Metrics Summary Row */}
          <ReportsKpiCards
            departmentFilter={department}
            timeRange={timeRange}
            reportType={reportType}
          />

          {/* Visual Analytics Grid (3 Charts Matching Reference Layout) */}
          <div
            className={cn(
              'grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch transition-opacity duration-200',
              isPending && 'opacity-65',
            )}
          >
            {/* Left: Asset Category Distribution (Donut Chart) */}
            <div className="lg:col-span-4 xl:col-span-3 flex flex-col">
              <AssetCategoryDistributionChart departmentFilter={department} />
            </div>

            {/* Center: Asset Growth Trend (Area / Line Chart) */}
            <div className="lg:col-span-8 xl:col-span-6 flex flex-col">
              <AssetGrowthTrendChart timeRange={timeRange} />
            </div>

            {/* Right: Top Departments Breakdown */}
            <div className="lg:col-span-12 xl:col-span-3 flex flex-col">
              <TopDepartmentsChart selectedDepartment={department} />
            </div>
          </div>
        </>
      )}

      {/* Export & Generate Report Dialog */}
      <GenerateReportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        reportType={reportType}
        timeRange={timeRange}
        department={department}
        onFilterChange={({ reportType: newRt, timeRange: newTr, department: newDept }) => {
          if (newRt) setReportType(newRt);
          if (newTr) setTimeRange(newTr);
          if (newDept) setDepartment(newDept);
        }}
      />
    </div>
  );
}

export default ReportsPage;
