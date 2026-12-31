import { useState, useMemo, useEffect } from 'react';
import { FileText, Plus, Clock, CheckCircle2, Laptop, ShieldCheck, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { extractApiErrorMessage } from '@/services/apiClient';
import { useThemeStore } from '@/store/useThemeStore';
import { THEME_COLORS } from '@/constant/theme';
import type {
  EmployeeAssetRequest,
  EmployeeRequestStatus,
  EmployeeRequestPriority,
} from '@/types/employeePortal';
import { EmployeeRequestCard } from '@/components/employee/EmployeeRequestCard';
import {
  EmployeeRequestTable,
  type RequestSortField,
  type SortDirection,
} from '@/components/employee/EmployeeRequestTable';
import {
  EmployeeRequestFiltersBar,
  type EmployeeRequestFilters,
} from '@/components/employee/EmployeeRequestFiltersBar';
import { matchesDateRange } from '@/components/employee/constants/EmployeeRequestFiltersBar.constants';
import type { EmployeeRequestMultiFilters } from '@/components/employee/EmployeeRequestFilterDropdown';
import { Pagination } from '@/components/common/Pagination';
import { EmployeeRequestDetailModal } from '@/components/employee/EmployeeRequestDetailModal';
import { DeleteRequestConfirmModal } from '@/components/employee/DeleteRequestConfirmModal';
import {
  EMPLOYEE_REQUESTS_PAGE_CONSTANTS,
  EMPLOYEE_REQUESTS_STATUS_TABS,
} from '@/pages/constants/EmployeeRequestsPage.constants';

const STATUS_TABS = EMPLOYEE_REQUESTS_STATUS_TABS;

/**
 * Mini sparkline curve visualization
 */
const SparklineCurve: React.FC<{
  color: string;
  gradientId: string;
  trend?: 'up' | 'flat' | 'down';
}> = ({ color, gradientId, trend = 'up' }) => {
  const pathD =
    trend === 'up'
      ? 'M 2,22 C 20,22 25,16 45,16 C 65,16 75,6 98,3'
      : trend === 'flat'
        ? 'M 2,15 C 25,15 35,12 55,15 C 75,18 85,14 98,14'
        : 'M 2,5 C 25,5 40,15 60,17 C 80,19 85,24 98,25';

  const fillD = `${pathD} L 98,28 L 2,28 Z`;

  return (
    <svg className="w-20 h-6 overflow-visible" viewBox="0 0 100 28" fill="none">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <path d={fillD} fill={`url(#${gradientId})`} />
      <path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/**
 * @description: Displays employee requests and reports matching the redesign specifications:
 * - Header banner with icon, title, subtitle, and "+ New Request ->" button
 * - 4 Top KPI Stat Cards with custom accent borders, values, trend badges, and sparklines
 * - Status filter pills with dynamic count badges synchronized with the filters
 * - Reusable dropdowns & comprehensive filters bar (Status, Type, Priority, Date, Workflow Kind, Search)
 * - Table Header Alignment: Standardized single-row headers that never wrap onto multiple lines
 * - Sleek custom theme scrollbar styled to project primary theme colors
 * - Icon-only action buttons (View Details & Delete) with tooltips
 * - Common reusable Pagination component for both Table and Grid views
 */
export default function EmployeeRequestsPage() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const requests = useEmployeePortalStore((state) => state.requests);
  const hasFetchedRequests = useEmployeePortalStore((state) => state.hasFetchedRequests);
  const isLoadingRequests = useEmployeePortalStore((state) => state.isLoadingRequests);
  const fetchMyRequests = useEmployeePortalStore((state) => state.fetchMyRequests);
  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);
  const deleteRequest = useEmployeePortalStore((state) => state.deleteRequest);

  useEffect(() => {
    if (accessToken && !hasFetchedRequests && !isLoadingRequests) {
      void fetchMyRequests();
    }
  }, [accessToken, hasFetchedRequests, isLoadingRequests, fetchMyRequests]);
  const themeColor = useThemeStore((state) => state.themeColor);

  const currentThemeColorHex = useMemo(() => {
    return THEME_COLORS.find((opt) => opt.value === themeColor)?.color ?? '#155DFC';
  }, [themeColor]);

  // Filters State
  const [filters, setFilters] = useState<EmployeeRequestFilters>({
    search: '',
    status: 'ALL',
    type: 'ALL',
    priority: 'ALL',
    dateRange: 'ALL',
    startDate: '',
    endDate: '',
    workflowMode: 'ALL',
    categories: [],
    statuses: [],
    priorities: [],
  });

  // Sorting and Display State
  const [sortField, setSortField] = useState<RequestSortField | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal States
  const [selectedRequestForDetails, setSelectedRequestForDetails] =
    useState<EmployeeAssetRequest | null>(null);
  const [requestToDelete, setRequestToDelete] = useState<EmployeeAssetRequest | null>(null);

  /**
   * @description: Open delete confirmation modal for specific request
   * @param {EmployeeAssetRequest} req - Target request record to delete
   * @returns {void}
   */
  const handleOpenDeleteModal = (req: EmployeeAssetRequest) => {
    setRequestToDelete(req);
  };

  /**
   * @description: Confirm deletion of selected request and show toast notification
   * @returns {void}
   */
  const handleConfirmDelete = async () => {
    if (!requestToDelete) return;
    const req = requestToDelete;
    const isIssue = req.workflowMode === 'REPORT_ISSUE' || req.type === 'MAINTENANCE';
    try {
      await deleteRequest(req.id);
      toast.success(EMPLOYEE_REQUESTS_PAGE_CONSTANTS.TOAST.DELETE_SUCCESS(isIssue, req.requestId));
      setRequestToDelete(null);
      if (selectedRequestForDetails?.id === req.id) {
        setSelectedRequestForDetails(null);
      }
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to delete request.'));
    }
  };

  // Filter requests to current authenticated employee
  const userRequests = useMemo(() => {
    if (!user) return [];
    const cleanEmail = user.email.trim().toLowerCase();
    const cleanEmpId = user.employeeId?.trim().toLowerCase();
    return requests.filter(
      (requestItem) =>
        (cleanEmail && requestItem.employeeEmail.trim().toLowerCase() === cleanEmail) ||
        (cleanEmpId && requestItem.employeeId.trim().toLowerCase() === cleanEmpId) ||
        requestItem.employeeName.trim().toLowerCase() === user.name.trim().toLowerCase(),
    );
  }, [requests, user]);

  // Apply filters across all relevant fields
  const filteredRequests = useMemo(() => {
    return userRequests.filter((req) => {
      // 1. Status Filter (Multi-select from popup + Single select from pills)
      const activeStatuses =
        filters.statuses && filters.statuses.length > 0
          ? filters.statuses
          : filters.status !== 'ALL'
            ? [filters.status]
            : [];

      if (activeStatuses.length > 0) {
        const matchesAnyStatus = activeStatuses.some((st) => {
          if (st === 'RESOLVED') {
            return req.status === 'RESOLVED' || req.status === 'COMPLETED' || req.isResolved;
          }
          if (st === 'ACTION_TAKEN') {
            return (
              req.status === 'ACTION_TAKEN' ||
              req.status === 'IN_PROGRESS' ||
              req.status === 'APPROVED' ||
              req.isActionTaken
            );
          }
          if (st === 'REVIEWED') {
            return req.status === 'REVIEWED' || req.isReviewed;
          }
          return req.status === st;
        });

        if (!matchesAnyStatus) {
          return false;
        }
      }

      // 2. Category / Type Filter (Multi-select from popup + Single select)
      const activeCategories =
        filters.categories && filters.categories.length > 0
          ? filters.categories
          : filters.type !== 'ALL'
            ? [filters.type]
            : [];

      if (activeCategories.length > 0) {
        if (!activeCategories.includes(req.type)) {
          return false;
        }
      }

      // 3. Priority Filter (Multi-select from popup + Single select)
      const activePriorities =
        filters.priorities && filters.priorities.length > 0
          ? filters.priorities
          : filters.priority !== 'ALL'
            ? [filters.priority]
            : [];

      if (activePriorities.length > 0) {
        if (!activePriorities.includes(req.priority)) {
          return false;
        }
      }

      // 4. Date Range Filter
      if (
        (filters.dateRange !== 'ALL' || filters.startDate || filters.endDate) &&
        !matchesDateRange(req.createdAt, filters.dateRange, filters.startDate, filters.endDate)
      ) {
        return false;
      }

      // 5. Workflow Kind Filter
      if (filters.workflowMode !== 'ALL') {
        const isIssue = req.workflowMode === 'REPORT_ISSUE' || req.type === 'MAINTENANCE';
        if (filters.workflowMode === 'REPORT_ISSUE' && !isIssue) {
          return false;
        }
        if (filters.workflowMode === 'NEW_ASSET' && isIssue) {
          return false;
        }
      }

      // 6. Search Filter
      if (filters.search.trim()) {
        const query = filters.search.trim().toLowerCase();
        const matchesTitle = req.title.toLowerCase().includes(query);
        const matchesId = req.requestId.toLowerCase().includes(query);
        const matchesDesc = req.description.toLowerCase().includes(query);
        const matchesAsset = req.assetName?.toLowerCase().includes(query) ?? false;
        const matchesCategory = req.issueCategory?.toLowerCase().includes(query) ?? false;
        const matchesDept = req.department.toLowerCase().includes(query);

        return (
          matchesTitle || matchesId || matchesDesc || matchesAsset || matchesCategory || matchesDept
        );
      }

      return true;
    });
  }, [userRequests, filters]);

  // Apply sorting
  const sortedRequests = useMemo(() => {
    if (!sortField) return filteredRequests;

    return [...filteredRequests].sort((firstRequest, secondRequest) => {
      let comparison: number;
      switch (sortField) {
        case 'requestId':
          comparison = firstRequest.requestId.localeCompare(secondRequest.requestId);
          break;
        case 'title':
          comparison = firstRequest.title.localeCompare(secondRequest.title);
          break;
        case 'priority': {
          const priorityRank: Record<EmployeeRequestPriority, number> = {
            CRITICAL: 4,
            HIGH: 3,
            MEDIUM: 2,
            LOW: 1,
          };
          comparison =
            (priorityRank[firstRequest.priority] || 0) -
            (priorityRank[secondRequest.priority] || 0);
          break;
        }
        case 'status':
          comparison = firstRequest.status.localeCompare(secondRequest.status);
          break;
        case 'createdAt':
        default: {
          const timeA = new Date(firstRequest.createdAt).getTime() || 0;
          const timeB = new Date(secondRequest.createdAt).getTime() || 0;
          comparison = timeA - timeB;
          break;
        }
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });
  }, [filteredRequests, sortField, sortDirection]);

  // Pagination calculation
  const totalFiltered = sortedRequests.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = totalFiltered === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, totalFiltered);
  const paginatedRequests = sortedRequests.slice((safePage - 1) * pageSize, safePage * pageSize);

  /**
   * @description: Set or toggle column sorting field and ascending/descending order
   * @param {RequestSortField} field - Field to sort by
   * @returns {void}
   */
  const handleSort = (field: RequestSortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'createdAt' ? 'desc' : 'asc');
    }
  };

  /**
   * @description: Reset all request filters back to default values
   * @returns {void}
   */
  const handleResetFilters = () => {
    setFilters({
      search: '',
      status: 'ALL',
      type: 'ALL',
      priority: 'ALL',
      dateRange: 'ALL',
      startDate: '',
      endDate: '',
      workflowMode: 'ALL',
      categories: [],
      statuses: [],
      priorities: [],
    });
    setCurrentPage(1);
  };

  /**
   * @description: Apply multi-facet filter parameters selected from filter dropdown
   * @param {EmployeeRequestMultiFilters} multi - Selected filter values
   * @returns {void}
   */
  const handleApplyMultiFilters = (multi: EmployeeRequestMultiFilters) => {
    setFilters((prev) => ({
      ...prev,
      categories: multi.categories,
      statuses: multi.statuses,
      priorities: multi.priorities,
      dateRange: multi.dateRange,
      startDate: multi.startDate,
      endDate: multi.endDate,
      workflowMode: multi.workflowMode,
      status: multi.statuses.length === 1 ? multi.statuses[0] : 'ALL',
      type: multi.categories.length === 1 ? multi.categories[0] : 'ALL',
      priority: multi.priorities.length === 1 ? multi.priorities[0] : 'ALL',
    }));
    setCurrentPage(1);
  };

  // Status counts for pills and stat cards
  const totalCount = userRequests.length;
  const pendingCount = userRequests.filter(
    (requestItem) => requestItem.status === 'PENDING',
  ).length;
  const reviewedCount = userRequests.filter(
    (requestItem) =>
      requestItem.status === 'REVIEWED' ||
      (requestItem.isReviewed && !requestItem.isActionTaken && !requestItem.isResolved),
  ).length;
  const actionCount = userRequests.filter(
    (requestItem) =>
      requestItem.status === 'ACTION_TAKEN' ||
      requestItem.status === 'IN_PROGRESS' ||
      requestItem.status === 'APPROVED' ||
      (requestItem.isActionTaken && !requestItem.isResolved),
  ).length;
  const resolvedCount = userRequests.filter(
    (requestItem) =>
      requestItem.status === 'RESOLVED' ||
      requestItem.status === 'COMPLETED' ||
      requestItem.isResolved,
  ).length;
  const rejectedCount = userRequests.filter(
    (requestItem) => requestItem.status === 'REJECTED' || requestItem.isRejected,
  ).length;

  /**
   * @description: Calculate request count for given status pill tab
   * @param {EmployeeRequestStatus | 'ALL'} val - Status filter or 'ALL'
   * @returns {number} Count of requests matching status
   */
  const getTabCount = (val: EmployeeRequestStatus | 'ALL') => {
    switch (val) {
      case 'ALL':
        return totalCount;
      case 'PENDING':
        return pendingCount;
      case 'REVIEWED':
        return reviewedCount;
      case 'ACTION_TAKEN':
        return actionCount;
      case 'RESOLVED':
        return resolvedCount;
      case 'REJECTED':
        return rejectedCount;
      default:
        return 0;
    }
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-7 space-y-6 max-w-[1400px] w-full mx-auto animate-in fade-in duration-200 text-left">
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="flex items-center gap-4">
          <div className="size-13 sm:size-14 rounded-2xl bg-primary flex items-center justify-center text-primary-foreground shadow-md shadow-primary/20 shrink-0">
            <FileText className="size-7" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {EMPLOYEE_REQUESTS_PAGE_CONSTANTS.HEADER.TITLE}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {EMPLOYEE_REQUESTS_PAGE_CONSTANTS.HEADER.SUBTITLE}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openRequestModal()}
          className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs sm:text-sm font-semibold h-10 px-5 rounded-xl shadow-xs inline-flex items-center gap-2 cursor-pointer transition-all hover:shadow-md hover:shadow-primary/20 active:scale-[0.98] shrink-0 self-start sm:self-auto"
        >
          <Plus className="size-4" />
          <span>{EMPLOYEE_REQUESTS_PAGE_CONSTANTS.HEADER.NEW_REQUEST_BUTTON}</span>
          <ArrowRight className="size-4 ml-0.5" />
        </button>
      </div>

      {/* 2. Top Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Requests Logged */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs border-l-4 border-l-primary relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Laptop className="size-5" />
              </div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {totalCount}
              </span>
            </div>
            <span className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400">
              {totalCount > 0
                ? EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.TOTAL.BADGE_LOGGED(totalCount)
                : EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.TOTAL.BADGE_ZERO}
            </span>
          </div>

          <div className="flex items-end justify-between mt-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.TOTAL.TITLE}
            </span>
            <div className="flex flex-col items-end">
              <SparklineCurve
                color={currentThemeColorHex}
                gradientId="spark-primary"
                trend={totalCount > 0 ? 'up' : 'flat'}
              />
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                {totalCount > 0
                  ? EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.TOTAL.SUBTEXT_ACTIVE
                  : EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.TOTAL.SUBTEXT_ZERO}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Pending IT Review */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs border-l-4 border-l-amber-500 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Clock className="size-5" />
              </div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {pendingCount}
              </span>
            </div>
            <span className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
              {pendingCount > 0
                ? EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.PENDING.BADGE_PENDING(pendingCount)
                : EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.PENDING.BADGE_ZERO}
            </span>
          </div>

          <div className="flex items-end justify-between mt-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.PENDING.TITLE}
            </span>
            <div className="flex flex-col items-end">
              <SparklineCurve
                color="#f59e0b"
                gradientId="spark-amber"
                trend={pendingCount > 0 ? 'up' : 'flat'}
              />
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                {pendingCount > 0
                  ? EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.PENDING.SUBTEXT_ACTIVE
                  : EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.PENDING.SUBTEXT_ZERO}
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Action Taken In Progress */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs border-l-4 border-l-emerald-500 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="size-5" />
              </div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {actionCount}
              </span>
            </div>
            <span className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
              {actionCount > 0
                ? EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.ACTION.BADGE_ACTIVE(actionCount)
                : EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.ACTION.BADGE_ZERO}
            </span>
          </div>

          <div className="flex items-end justify-between mt-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.ACTION.TITLE}
            </span>
            <div className="flex flex-col items-end">
              <SparklineCurve
                color="#10b981"
                gradientId="spark-green"
                trend={actionCount > 0 ? 'up' : 'flat'}
              />
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                {actionCount > 0
                  ? EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.ACTION.SUBTEXT_ACTIVE
                  : EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.ACTION.SUBTEXT_ZERO}
              </span>
            </div>
          </div>
        </div>

        {/* Card 4: Resolved & Closed */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs border-l-4 border-l-purple-500 relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                <ShieldCheck className="size-5" />
              </div>
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {resolvedCount}
              </span>
            </div>
            <span className="inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
              {resolvedCount > 0
                ? EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.RESOLVED.BADGE_CLOSED(resolvedCount)
                : EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.RESOLVED.BADGE_ZERO}
            </span>
          </div>

          <div className="flex items-end justify-between mt-4">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.RESOLVED.TITLE}
            </span>
            <div className="flex flex-col items-end">
              <SparklineCurve
                color="#8b5cf6"
                gradientId="spark-purple"
                trend={resolvedCount > 0 ? 'up' : 'flat'}
              />
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                {resolvedCount > 0
                  ? EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.RESOLVED.SUBTEXT_ACTIVE
                  : EMPLOYEE_REQUESTS_PAGE_CONSTANTS.STAT_CARDS.RESOLVED.SUBTEXT_ZERO}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Status Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 select-none">
        {STATUS_TABS.map((tab) => {
          const isActive = filters.status === tab.value;
          const count = getTabCount(tab.value);

          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setFilters((prev) => ({
                  ...prev,
                  status: tab.value,
                  statuses: tab.value === 'ALL' ? [] : [tab.value],
                }));
                setCurrentPage(1);
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all cursor-pointer shrink-0 ${
                isActive
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  isActive
                    ? 'bg-primary-foreground/20 text-primary-foreground'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* 4. Comprehensive Reusable Filters & Dropdowns Toolbar */}
      <EmployeeRequestFiltersBar
        filters={filters}
        onSearchChange={(search) => {
          setFilters((prev) => ({ ...prev, search }));
          setCurrentPage(1);
        }}
        onStatusChange={(status) => {
          setFilters((prev) => ({ ...prev, status }));
          setCurrentPage(1);
        }}
        onTypeChange={(type) => {
          setFilters((prev) => ({ ...prev, type }));
          setCurrentPage(1);
        }}
        onPriorityChange={(priority) => {
          setFilters((prev) => ({ ...prev, priority }));
          setCurrentPage(1);
        }}
        onDateRangeChange={(dateRange) => {
          setFilters((prev) => ({ ...prev, dateRange }));
          setCurrentPage(1);
        }}
        onWorkflowModeChange={(workflowMode) => {
          setFilters((prev) => ({ ...prev, workflowMode }));
          setCurrentPage(1);
        }}
        onApplyMultiFilters={handleApplyMultiFilters}
        onResetFilters={handleResetFilters}
        totalFiltered={totalFiltered}
        totalCount={totalCount}
        pageSize={pageSize}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setCurrentPage(1);
        }}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {/* 5. Requests Content (Table or Grid) */}
      {userRequests.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-12 sm:p-16 text-center space-y-4 shadow-xs">
          <div className="size-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto text-primary">
            <FileText className="size-8" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h3 className="text-lg font-bold text-foreground">
              {EMPLOYEE_REQUESTS_PAGE_CONSTANTS.EMPTY_STATES.NO_REQUESTS_TITLE}
            </h3>
            <p className="text-xs text-muted-foreground">
              {EMPLOYEE_REQUESTS_PAGE_CONSTANTS.EMPTY_STATES.NO_REQUESTS_DESCRIPTION}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => openRequestModal()}
            className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-9 px-4 gap-1.5 cursor-pointer shadow-xs font-semibold"
          >
            <Plus className="size-3.5" />
            <span>{EMPLOYEE_REQUESTS_PAGE_CONSTANTS.EMPTY_STATES.SUBMIT_FIRST_REQUEST}</span>
          </Button>
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-12 text-center space-y-3 shadow-xs">
          <div className="size-14 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
            <FileText className="size-7" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">
              {EMPLOYEE_REQUESTS_PAGE_CONSTANTS.EMPTY_STATES.NO_MATCH_TITLE}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              {EMPLOYEE_REQUESTS_PAGE_CONSTANTS.EMPTY_STATES.NO_MATCH_DESCRIPTION}
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetFilters}
            className="text-xs h-9 cursor-pointer"
          >
            {EMPLOYEE_REQUESTS_PAGE_CONSTANTS.EMPTY_STATES.RESET_FILTERS}
          </Button>
        </div>
      ) : viewMode === 'table' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <EmployeeRequestTable
            requests={paginatedRequests}
            onViewDetails={(requestItem) => setSelectedRequestForDetails(requestItem)}
            onDeleteRequest={handleOpenDeleteModal}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
          />

          {/* Common Reusable Pagination Component */}
          {totalFiltered > 0 && (
            <Pagination
              totalFiltered={totalFiltered}
              startIndex={startIndex}
              endIndex={endIndex}
              totalPages={totalPages}
              currentPage={safePage}
              onPageChange={(page) => setCurrentPage(page)}
              entityLabel="requests"
            />
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {paginatedRequests.map((req) => (
              <EmployeeRequestCard
                key={req.id}
                request={req}
                onViewDetails={(requestItem) => setSelectedRequestForDetails(requestItem)}
                onDelete={handleOpenDeleteModal}
              />
            ))}
          </div>

          {/* Common Reusable Pagination for Grid view */}
          {totalFiltered > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
              <Pagination
                totalFiltered={totalFiltered}
                startIndex={startIndex}
                endIndex={endIndex}
                totalPages={totalPages}
                currentPage={safePage}
                onPageChange={(page) => setCurrentPage(page)}
                entityLabel="requests"
              />
            </div>
          )}
        </div>
      )}

      {/* 6. Request Details Modal */}
      <EmployeeRequestDetailModal
        request={selectedRequestForDetails}
        isOpen={Boolean(selectedRequestForDetails)}
        onClose={() => setSelectedRequestForDetails(null)}
        onDelete={(req) => {
          setSelectedRequestForDetails(null);
          handleOpenDeleteModal(req);
        }}
      />

      {/* 7. Delete Confirmation Modal */}
      <DeleteRequestConfirmModal
        isOpen={Boolean(requestToDelete)}
        request={requestToDelete}
        onClose={() => setRequestToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
