import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ClipboardList,
  Search,
  LayoutGrid,
  List,
  Clock,
  CheckCircle2,
  XCircle,
  PackagePlus,
  Wrench,
  X,
  Sparkles,
  Check,
  Eye,
  PackageCheck,
  Copy,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { Pagination } from '@/components/common/Pagination';
import { Select, type SelectOption } from '@/components/ui/select';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  STICKY_ACTION_HEADER_CLASS,
  STICKY_ACTION_CELL_CLASS,
} from '@/components/ui/table';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { useAuthStore } from '@/store/useAuthStore';
import { extractApiErrorMessage } from '@/services/apiClient';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { CreateMaintenanceTicketModal } from '@/components/maintenance/CreateMaintenanceTicketModal';
import type {
  EmployeeAssetRequest,
  EmployeeRequestStatus,
  EmployeeRequestPriority,
  EmployeeRequestWorkflowMode,
} from '@/types/employeePortal';
import {
  isRequestReviewed,
  isRequestActionTaken,
  isRequestResolved,
  hasMaintenanceTicketForRequest,
  isRequestTargetAssetAllocated,
} from '@/types/employeePortal';
import { formatDate } from '@/utils/date';
import { RequestLifecycleIndicators } from '@/components/common/RequestLifecycleIndicators';
import { AdminRequestActionModal } from '@/components/requests/AdminRequestActionModal';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  FILTER_ALL,
  VIEW_MODES,
  REQUEST_STATUS_VALUES,
  REQUEST_WORKFLOW_MODES,
  REQUEST_TYPES,
  ASSET_STATUS_VALUES,
  ACTOR_DEFAULTS,
  EMPLOYEE_FALLBACK_DEFAULTS,
  ASSET_REQUESTS_PAGE_CONFIG,
  ASSET_REQUESTS_PAGE_CONSTANTS,
  REQUEST_STATUS_FILTER_TABS_CONFIG,
  REQUEST_WORKFLOW_MODE_OPTIONS_CONFIG,
  REQUEST_PRIORITY_OPTIONS_CONFIG,
  mapRequestPriorityToMaintenance,
  getPriorityBadge,
  getStatusBadge,
  type FilterAll,
  type ViewMode,
} from '@/pages/constants/AssetRequestsPage.constants';

/**
 * @description: Dedicated Admin & Manager page under Asset section displaying employee requisitions
 * and damage reports. Provides interactive status progression (Reviewed, Action Taken, Resolved)
 * updating the employee portal in real time.
 * @returns {JSX.Element} Asset Requests administration page
 */
export default function AssetRequestsPage() {
  const requestTranslation = useTranslation(ASSET_REQUESTS_PAGE_CONFIG.TRANSLATION_NAMESPACE);
  const translateRequest = requestTranslation.t;
  const requests = useEmployeePortalStore((state) => state.requests);
  const fetchAllRequests = useEmployeePortalStore((state) => state.fetchAllRequests);
  const markAsReviewed = useEmployeePortalStore((state) => state.markAsReviewed);
  const rejectRequest = useEmployeePortalStore((state) => state.rejectRequest);
  const currentUser = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    if (accessToken) {
      void fetchAllRequests();
    }
  }, [accessToken, fetchAllRequests]);
  const openAllocateModal = useAssetStore((state) => state.openAllocateModal);
  const maintenanceTickets = useMaintenanceStore((state) => state.tickets);
  const allAssets = useAssetStore((state) => state.assets);

  const statusFilterTabs = useMemo(
    () =>
      REQUEST_STATUS_FILTER_TABS_CONFIG.map((tab) => ({
        label: translateRequest(tab.translationKey, { defaultValue: tab.defaultValue }),
        value: tab.value,
        icon: tab.icon,
      })),
    [translateRequest],
  );

  const workflowModeOptions: SelectOption[] = useMemo(
    () =>
      REQUEST_WORKFLOW_MODE_OPTIONS_CONFIG.map((option) => ({
        label: translateRequest(option.translationKey, { defaultValue: option.defaultValue }),
        value: option.value,
      })),
    [translateRequest],
  );

  const priorityOptions: SelectOption[] = useMemo(
    () =>
      REQUEST_PRIORITY_OPTIONS_CONFIG.map((option) => ({
        label: translateRequest(option.translationKey, { defaultValue: option.defaultValue }),
        value: option.value,
      })),
    [translateRequest],
  );

  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<EmployeeRequestStatus | FilterAll>(
    FILTER_ALL,
  );
  const [selectedMode, setSelectedMode] = useState<EmployeeRequestWorkflowMode | FilterAll>(
    FILTER_ALL,
  );
  const [selectedPriority, setSelectedPriority] = useState<EmployeeRequestPriority | FilterAll>(
    FILTER_ALL,
  );
  const [viewMode, setViewMode] = useState<ViewMode>(VIEW_MODES.TABLE);
  const [selectedRequestForAction, setSelectedRequestForAction] =
    useState<EmployeeAssetRequest | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = ASSET_REQUESTS_PAGE_CONFIG.PAGE_SIZE;

  /**
   * @description: Copy request ID to clipboard and show brief toast confirmation
   * @param {React.MouseEvent} event - Mouse click event
   * @param {string} reqId - Request ID to copy
   * @returns {void}
   */
  const handleCopyId = (event: React.MouseEvent, reqId: string) => {
    event.stopPropagation();
    void navigator.clipboard.writeText(reqId);
    setCopiedId(reqId);
    toast.success(
      translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.TOASTS.KEY_COPIED, {
        requestId: reqId,
        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.TOASTS.COPIED(reqId),
      }),
    );
    setTimeout(() => setCopiedId(null), ASSET_REQUESTS_PAGE_CONFIG.COPIED_RESET_TIMEOUT_MS);
  };

  // If the currently inspected request is deleted elsewhere in the system, automatically dismiss the action modal
  useEffect(() => {
    if (selectedRequestForAction) {
      const stillExists = requests.some(
        (requestItem) =>
          requestItem.id === selectedRequestForAction.id ||
          requestItem.requestId === selectedRequestForAction.requestId,
      );
      if (!stillExists) {
        setSelectedRequestForAction(null);
      }
    }
  }, [requests, selectedRequestForAction]);

  // Filter requests
  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      // Status filter
      if (selectedStatus !== FILTER_ALL) {
        if (selectedStatus === REQUEST_STATUS_VALUES.RESOLVED) {
          if (
            req.status !== REQUEST_STATUS_VALUES.RESOLVED &&
            req.status !== REQUEST_STATUS_VALUES.COMPLETED &&
            !req.isResolved
          ) {
            return false;
          }
        } else if (selectedStatus === REQUEST_STATUS_VALUES.ACTION_TAKEN) {
          if (
            req.status !== REQUEST_STATUS_VALUES.ACTION_TAKEN &&
            req.status !== REQUEST_STATUS_VALUES.IN_PROGRESS &&
            req.status !== REQUEST_STATUS_VALUES.APPROVED &&
            !req.isActionTaken
          ) {
            return false;
          }
        } else if (selectedStatus === REQUEST_STATUS_VALUES.REVIEWED) {
          if (req.status !== REQUEST_STATUS_VALUES.REVIEWED && !req.isReviewed) {
            return false;
          }
        } else if (req.status !== selectedStatus) {
          return false;
        }
      }

      // Workflow Mode filter
      if (selectedMode !== FILTER_ALL && req.workflowMode !== selectedMode) {
        return false;
      }

      // Priority filter
      if (selectedPriority !== FILTER_ALL && req.priority !== selectedPriority) {
        return false;
      }

      // Search keyword filter
      if (search.trim()) {
        const query = search.trim().toLowerCase();
        const matchesTitle = req.title.toLowerCase().includes(query);
        const matchesId = req.requestId.toLowerCase().includes(query);
        const matchesEmployee = req.employeeName.toLowerCase().includes(query);
        const matchesEmail = req.employeeEmail.toLowerCase().includes(query);
        const matchesDept = req.department.toLowerCase().includes(query);
        const matchesAsset = req.assetName?.toLowerCase().includes(query) ?? false;
        const matchesAssetId = req.assetId?.toLowerCase().includes(query) ?? false;

        return (
          matchesTitle ||
          matchesId ||
          matchesEmployee ||
          matchesEmail ||
          matchesDept ||
          matchesAsset ||
          matchesAssetId
        );
      }

      return true;
    });
  }, [requests, selectedStatus, selectedMode, selectedPriority, search]);

  // Reset to first page when search or filter criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedStatus, selectedMode, selectedPriority]);

  // Pagination calculation
  const totalFiltered = filteredRequests.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = totalFiltered === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, totalFiltered);
  const paginatedRequests = useMemo(() => {
    return filteredRequests.slice((safePage - 1) * pageSize, safePage * pageSize);
  }, [filteredRequests, safePage, pageSize]);

  // Counts for KPI Stat Cards
  const totalCount = requests.length;
  const pendingCount = requests.filter(
    (requestItem) => requestItem.status === REQUEST_STATUS_VALUES.PENDING,
  ).length;
  const actionCount = requests.filter(
    (requestItem) =>
      requestItem.status === REQUEST_STATUS_VALUES.ACTION_TAKEN ||
      requestItem.status === REQUEST_STATUS_VALUES.IN_PROGRESS ||
      requestItem.status === REQUEST_STATUS_VALUES.APPROVED ||
      requestItem.status === REQUEST_STATUS_VALUES.REVIEWED,
  ).length;
  const resolvedCount = requests.filter(
    (requestItem) =>
      requestItem.status === REQUEST_STATUS_VALUES.RESOLVED ||
      requestItem.status === REQUEST_STATUS_VALUES.COMPLETED ||
      requestItem.isResolved,
  ).length;

  /**
   * @description: Open maintenance ticket modal pre-populated with request details
   * @param {React.MouseEvent} event - Mouse click event
   * @param {EmployeeAssetRequest} request - Employee asset request record
   * @returns {void}
   */
  const handleCreateMaintenanceTicket = (
    event: React.MouseEvent,
    request: EmployeeAssetRequest,
  ) => {
    event.stopPropagation();

    const currentAssets = useAssetStore.getState().assets;
    let targetAsset: (typeof currentAssets)[0] | undefined;
    if (request.assetId) {
      const cleanAssetId = request.assetId.trim().toLowerCase();
      targetAsset = currentAssets.find(
        (asset) =>
          asset.id.toLowerCase() === cleanAssetId || asset.assetId.toLowerCase() === cleanAssetId,
      );
    }
    if (!targetAsset && request.assetName) {
      const cleanAssetName = request.assetName.trim().toLowerCase();
      targetAsset = currentAssets.find(
        (asset) =>
          asset.name.toLowerCase() === cleanAssetName ||
          cleanAssetName.startsWith(asset.name.toLowerCase()) ||
          asset.name.toLowerCase().startsWith(cleanAssetName),
      );
    }

    useMaintenanceStore.getState().openCreateModal(targetAsset?.id || request.assetId, {
      title: request.title,
      description: request.description,
      priority: mapRequestPriorityToMaintenance(request.priority),
      linkedRequestId: request.id,
    });
  };

  /**
   * @description: Quickly mark request as reviewed and automatically spawn maintenance ticket if issue
   * @param {React.MouseEvent} event - Mouse click event
   * @param {EmployeeAssetRequest} request - Employee asset request record
   * @returns {void}
   */
  const handleQuickReview = async (event: React.MouseEvent, request: EmployeeAssetRequest) => {
    event.stopPropagation();
    const adminActor = {
      name: currentUser?.name
        ? `${currentUser.name} (${currentUser.role})`
        : ACTOR_DEFAULTS.DEFAULT_TITLE,
      id: currentUser?.id,
    };
    try {
      await markAsReviewed(
        request.id,
        adminActor,
        translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.TOASTS.KEY_REVIEW_NOTE, {
          defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.TOASTS.REVIEW_NOTE,
        }),
      );
      toast.success(
        translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.TOASTS.KEY_REVIEWED, {
          requestId: request.requestId,
          defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.TOASTS.REVIEWED(request.requestId),
        }),
      );

      if (
        request.workflowMode === REQUEST_WORKFLOW_MODES.REPORT_ISSUE ||
        request.type === REQUEST_TYPES.MAINTENANCE
      ) {
        handleCreateMaintenanceTicket(event, request);
      }
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to mark request as reviewed.'));
    }
  };

  /**
   * @description: Directly open asset allocation modal linking target request and employee
   * @param {React.MouseEvent} event - Mouse click event
   * @param {EmployeeAssetRequest} request - Employee asset request record
   * @returns {void}
   */
  const handleDirectAllocate = (event: React.MouseEvent, request: EmployeeAssetRequest) => {
    event.stopPropagation();

    const currentAssets = useAssetStore.getState().assets;
    let targetAsset: (typeof currentAssets)[0] | undefined;
    if (request.assetId) {
      const cleanAssetId = request.assetId.trim().toLowerCase();
      targetAsset = currentAssets.find(
        (asset) =>
          asset.id.toLowerCase() === cleanAssetId || asset.assetId.toLowerCase() === cleanAssetId,
      );
    }
    if (!targetAsset && request.assetName) {
      const cleanAssetName = request.assetName.trim().toLowerCase();
      targetAsset = currentAssets.find(
        (asset) =>
          asset.name.toLowerCase() === cleanAssetName ||
          cleanAssetName.startsWith(asset.name.toLowerCase()) ||
          asset.name.toLowerCase().startsWith(cleanAssetName),
      );
    }

    if (!targetAsset) {
      targetAsset = currentAssets.find((asset) => asset.status === ASSET_STATUS_VALUES.AVAILABLE);
    }

    const allEmployees = useEmployeeStore.getState().employees;
    let targetEmployee = allEmployees.find(
      (emp) =>
        (request.employeeEmail &&
          emp.email.toLowerCase() === request.employeeEmail.toLowerCase()) ||
        (request.employeeId &&
          (emp.id === request.employeeId ||
            emp.employeeId.toLowerCase() === request.employeeId.toLowerCase())) ||
        `${emp.firstName} ${emp.lastName}`.trim().toLowerCase() ===
          request.employeeName.trim().toLowerCase(),
    );

    if (!targetEmployee) {
      const nameParts = (request.employeeName || EMPLOYEE_FALLBACK_DEFAULTS.UNKNOWN_NAME)
        .trim()
        .split(' ');
      const firstName = nameParts[0] || EMPLOYEE_FALLBACK_DEFAULTS.FIRST_NAME;
      const lastName = nameParts.slice(1).join(' ') || EMPLOYEE_FALLBACK_DEFAULTS.LAST_NAME;
      targetEmployee = {
        id: request.employeeUserId || request.employeeId || `${EMPLOYEE_FALLBACK_DEFAULTS.ID_PREFIX}${Date.now()}`,
        employeeId:
          request.employeeId || `${EMPLOYEE_FALLBACK_DEFAULTS.EMPLOYEE_ID_PREFIX}${Date.now()}`,
        firstName,
        lastName,
        email: request.employeeEmail || '',
        phone: '',
        department: request.department || EMPLOYEE_FALLBACK_DEFAULTS.DEPARTMENT,
        position: EMPLOYEE_FALLBACK_DEFAULTS.POSITION,
        type: EMPLOYEE_FALLBACK_DEFAULTS.TYPE,
        location: EMPLOYEE_FALLBACK_DEFAULTS.LOCATION,
        assignedAssets: [],
        status: EMPLOYEE_FALLBACK_DEFAULTS.STATUS,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    openAllocateModal(targetAsset || null, targetEmployee, request.id);
  };

  /**
   * @description: Directly reject the employee asset request with administrator notice
   * @param {React.MouseEvent} event - Mouse click event
   * @param {EmployeeAssetRequest} request - Employee asset request record
   * @returns {void}
   */
  const handleDirectReject = async (event: React.MouseEvent, request: EmployeeAssetRequest) => {
    event.stopPropagation();
    const adminActor = {
      name: currentUser?.name
        ? `${currentUser.name} (${currentUser.role})`
        : ACTOR_DEFAULTS.DEFAULT_TITLE,
      id: currentUser?.id,
    };
    try {
      await rejectRequest(
        request.id,
        adminActor,
        translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.TOASTS.KEY_RESOLUTION_DEFAULT_NOTE, {
          defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.TOASTS.RESOLUTION_DEFAULT_NOTE,
        }),
      );
      toast.error(
        translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.TOASTS.KEY_REJECTED, {
          requestId: request.requestId,
          defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.TOASTS.REJECTED(request.requestId),
        }),
      );
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to reject request.'));
    }
  };

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-7 space-y-6 max-w-[1500px] w-full mx-auto animate-in fade-in duration-200 text-left">
      {/* 1. Header */}
      <PageHeader
        title={translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.HEADER.KEY_TITLE, {
          defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.HEADER.TITLE,
        })}
        subtitle={translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.HEADER.KEY_SUBTITLE, {
          defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.HEADER.SUBTITLE,
        })}
        icon={ClipboardList}
        className="pb-2 border-b border-slate-200/80 dark:border-slate-800/80"
      />

      {/* 2. Top Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.TOTAL.KEY_TITLE, {
            defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.TOTAL.TITLE,
          })}
          value={totalCount}
          badge={translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.TOTAL.KEY_SUFFIX, {
            count: totalCount,
            defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.TOTAL.SUFFIX(totalCount),
          })}
          badgeBg="bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300 font-semibold"
          icon={ClipboardList}
          iconBg="bg-blue-500/10 text-[#155DFC] dark:bg-blue-500/20 dark:text-blue-400"
          barColor="from-[#155DFC] to-blue-400"
          description={translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.TOTAL.KEY_DESCRIPTION, {
            defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.TOTAL.DESCRIPTION,
          })}
          onClick={() => setSelectedStatus(FILTER_ALL)}
          className={cn(
            'cursor-pointer transition-all duration-300 hover:shadow-lg',
            selectedStatus === FILTER_ALL
              ? 'ring-2 ring-[#155DFC] border-[#155DFC]/40 shadow-sm shadow-[#155DFC]/10'
              : 'hover:border-slate-300 dark:hover:border-slate-700',
          )}
        />

        <StatCard
          title={translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.PENDING.KEY_TITLE, {
            defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.PENDING.TITLE,
          })}
          value={pendingCount}
          badge={
            pendingCount > 0
              ? `${totalCount > 0 ? Math.round((pendingCount / totalCount) * 100) : 0}% • ${translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.PENDING.KEY_ACTION_REQUIRED, { defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.PENDING.ACTION_REQUIRED })}`
              : translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.PENDING.KEY_ALL_CLEAR, {
                  defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.PENDING.ALL_CLEAR,
                })
          }
          badgeBg={
            pendingCount > 0
              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300 font-semibold'
              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }
          icon={Clock}
          iconBg="bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400"
          barColor="from-amber-500 to-amber-300"
          description={translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.PENDING.KEY_DESCRIPTION, {
            defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.PENDING.DESCRIPTION,
          })}
          onClick={() =>
            setSelectedStatus((prev) =>
              prev === REQUEST_STATUS_VALUES.PENDING ? FILTER_ALL : REQUEST_STATUS_VALUES.PENDING,
            )
          }
          className={cn(
            'cursor-pointer transition-all duration-300 hover:shadow-lg',
            selectedStatus === REQUEST_STATUS_VALUES.PENDING
              ? 'ring-2 ring-amber-500 border-amber-400/60 shadow-sm shadow-amber-500/10'
              : 'hover:border-slate-300 dark:hover:border-slate-700',
          )}
        />

        <StatCard
          title={translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.ACTION.KEY_TITLE, {
            defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.ACTION.TITLE,
          })}
          value={actionCount}
          badge={
            actionCount > 0
              ? `${totalCount > 0 ? Math.round((actionCount / totalCount) * 100) : 0}% • ${translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.ACTION.KEY_ACTIVE, { defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.ACTION.ACTIVE })}`
              : translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.ACTION.KEY_FULFILLMENT_ACTIVE, {
                  defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.ACTION.FULFILLMENT_ACTIVE,
                })
          }
          badgeBg="bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 font-semibold"
          icon={Sparkles}
          iconBg="bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400"
          barColor="from-indigo-500 to-purple-400"
          description={translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.ACTION.KEY_DESCRIPTION, {
            defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.ACTION.DESCRIPTION,
          })}
          onClick={() =>
            setSelectedStatus((prev) =>
              prev === REQUEST_STATUS_VALUES.ACTION_TAKEN
                ? FILTER_ALL
                : REQUEST_STATUS_VALUES.ACTION_TAKEN,
            )
          }
          className={cn(
            'cursor-pointer transition-all duration-300 hover:shadow-lg',
            selectedStatus === REQUEST_STATUS_VALUES.ACTION_TAKEN
              ? 'ring-2 ring-indigo-500 border-indigo-400/60 shadow-sm shadow-indigo-500/10'
              : 'hover:border-slate-300 dark:hover:border-slate-700',
          )}
        />

        <StatCard
          title={translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.RESOLVED.KEY_TITLE, {
            defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.RESOLVED.TITLE,
          })}
          value={resolvedCount}
          badge={
            resolvedCount > 0
              ? `${totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0}% • ${translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.RESOLVED.KEY_RESOLVED, { defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.RESOLVED.RESOLVED })}`
              : translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.KPI.RESOLVED.KEY_COMPLETED, {
                  defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.RESOLVED.COMPLETED,
                })
          }
          badgeBg="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 font-semibold"
          icon={CheckCircle2}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400"
          barColor="from-emerald-500 to-emerald-400"
          description={translateRequest(
            ASSET_REQUESTS_PAGE_CONSTANTS.KPI.RESOLVED.KEY_DESCRIPTION,
            {
              defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.KPI.RESOLVED.DESCRIPTION,
            },
          )}
          onClick={() =>
            setSelectedStatus((prev) =>
              prev === REQUEST_STATUS_VALUES.RESOLVED ? FILTER_ALL : REQUEST_STATUS_VALUES.RESOLVED,
            )
          }
          className={cn(
            'cursor-pointer transition-all duration-300 hover:shadow-lg',
            selectedStatus === REQUEST_STATUS_VALUES.RESOLVED
              ? 'ring-2 ring-emerald-500 border-emerald-400/60 shadow-sm shadow-emerald-500/10'
              : 'hover:border-slate-300 dark:hover:border-slate-700',
          )}
        />
      </div>

      {/* 3. Toolbar & Filters */}
      <div className="space-y-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/60 overflow-x-auto select-none">
          {statusFilterTabs.map((tab) => {
            const isSelected = selectedStatus === tab.value;
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setSelectedStatus(tab.value)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-[#155DFC] text-white shadow-xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/50 dark:hover:bg-slate-700/50'
                }`}
              >
                <TabIcon className="size-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Second Row: Search, Workflow Mode, Priority, and View Toggle */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={translateRequest(
                ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.KEY_SEARCH_PLACEHOLDER,
                {
                  defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.SEARCH_PLACEHOLDER,
                },
              )}
              aria-label={translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.KEY_SEARCH_ARIA, {
                defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.SEARCH_ARIA,
              })}
              className="pl-9 pr-8 text-xs h-9 rounded-xl border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/60"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={translateRequest(
                  ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.KEY_CLEAR_SEARCH,
                  {
                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.CLEAR_SEARCH,
                  },
                )}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Mode Selector */}
            <div className="w-[190px]">
              <Select
                value={selectedMode}
                onValueChange={(val) =>
                  setSelectedMode(val as EmployeeRequestWorkflowMode | FilterAll)
                }
                options={workflowModeOptions}
                aria-label={translateRequest(
                  ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.KEY_WORKFLOW_MODE_ARIA,
                  {
                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.WORKFLOW_MODE_ARIA,
                  },
                )}
                className="h-9 text-xs"
              />
            </div>

            {/* Priority Selector */}
            <div className="w-[150px]">
              <Select
                value={selectedPriority}
                onValueChange={(val) =>
                  setSelectedPriority(val as EmployeeRequestPriority | FilterAll)
                }
                options={priorityOptions}
                aria-label={translateRequest(
                  ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.KEY_PRIORITY_ARIA,
                  {
                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.PRIORITY_ARIA,
                  },
                )}
                className="h-9 text-xs"
              />
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/60 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode(VIEW_MODES.TABLE)}
                aria-label={translateRequest(
                  ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.KEY_TABLE_VIEW_ARIA,
                  {
                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.TABLE_VIEW_ARIA,
                  },
                )}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === VIEW_MODES.TABLE
                    ? 'bg-white dark:bg-slate-900 text-[#155DFC] shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <List className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode(VIEW_MODES.GRID)}
                aria-label={translateRequest(
                  ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.KEY_GRID_VIEW_ARIA,
                  {
                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.FILTERS.GRID_VIEW_ARIA,
                  },
                )}
                className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                  viewMode === VIEW_MODES.GRID
                    ? 'bg-white dark:bg-slate-900 text-[#155DFC] shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <LayoutGrid className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Requests List / Table */}
      {filteredRequests.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-12 text-center space-y-3 shadow-xs">
          <div className="size-14 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
            <ClipboardList className="size-7" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">
              {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.EMPTY.KEY_TITLE, {
                defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.EMPTY.TITLE,
              })}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.EMPTY.KEY_DESCRIPTION, {
                defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.EMPTY.DESCRIPTION,
              })}
            </p>
          </div>
          {(search ||
            selectedStatus !== FILTER_ALL ||
            selectedMode !== FILTER_ALL ||
            selectedPriority !== FILTER_ALL) && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch('');
                setSelectedStatus(FILTER_ALL);
                setSelectedMode(FILTER_ALL);
                setSelectedPriority(FILTER_ALL);
                setCurrentPage(1);
              }}
              className="text-xs h-9 cursor-pointer"
            >
              {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.EMPTY.KEY_RESET_FILTERS, {
                defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.EMPTY.RESET_FILTERS,
              })}
            </Button>
          )}
        </div>
      ) : viewMode === VIEW_MODES.TABLE ? (
        <TooltipProvider delay={150}>
          <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="overflow-x-auto theme-scrollbar">
              <Table className="w-full text-left text-xs">
                <TableHeader>
                  <TableRow className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-800/80 text-muted-foreground font-semibold uppercase tracking-wider text-[11px]">
                    <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider whitespace-nowrap text-left">
                      {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.KEY_REQUEST_ID, {
                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.REQUEST_ID,
                      })}
                    </TableHead>
                    <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider whitespace-nowrap text-left">
                      {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.KEY_REQUESTER, {
                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.REQUESTER,
                      })}
                    </TableHead>
                    <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider whitespace-nowrap text-left">
                      {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.KEY_MODE, {
                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.MODE,
                      })}
                    </TableHead>
                    <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider whitespace-nowrap text-left">
                      {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.KEY_SUBJECT, {
                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.SUBJECT,
                      })}
                    </TableHead>
                    <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider whitespace-nowrap text-left">
                      {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.KEY_HARDWARE, {
                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.HARDWARE,
                      })}
                    </TableHead>
                    <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider whitespace-nowrap text-left">
                      {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.KEY_PRIORITY, {
                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.PRIORITY,
                      })}
                    </TableHead>
                    <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider whitespace-nowrap text-left min-w-[220px]">
                      {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.KEY_INDICATORS, {
                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.INDICATORS,
                      })}
                    </TableHead>
                    <TableHead className="py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider whitespace-nowrap text-left">
                      {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.KEY_STATUS, {
                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.STATUS,
                      })}
                    </TableHead>
                    <TableHead
                      className={cn(
                        'py-3.5 px-4 font-bold text-slate-700 dark:text-slate-300 text-xs uppercase tracking-wider whitespace-nowrap text-right pr-6',
                        STICKY_ACTION_HEADER_CLASS,
                      )}
                    >
                      {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.KEY_ACTIONS, {
                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COLUMNS.ACTIONS,
                      })}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedRequests.map((req) => {
                    const statusConfig = getStatusBadge(req.status, translateRequest);
                    const StatusIcon = statusConfig.icon;
                    const isReviewed = isRequestReviewed(req);
                    const isActionTaken = isRequestActionTaken(req);
                    const isResolved = isRequestResolved(req);
                    const isRejected =
                      req.status === REQUEST_STATUS_VALUES.REJECTED || req.isRejected;
                    const isCopied = copiedId === req.requestId;
                    const isIssueReport =
                      req.workflowMode === REQUEST_WORKFLOW_MODES.REPORT_ISSUE ||
                      req.type === REQUEST_TYPES.MAINTENANCE;
                    const hasMaintenanceTicket =
                      isIssueReport &&
                      hasMaintenanceTicketForRequest(req, maintenanceTickets, allAssets);

                    return (
                      <TableRow
                        key={req.id}
                        onClick={() => setSelectedRequestForAction(req)}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group border-b border-slate-100 dark:border-slate-800/60"
                      >
                        {/* ID */}
                        <TableCell className="py-3.5 px-4 whitespace-nowrap text-left font-mono font-bold text-foreground">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-primary dark:text-blue-400 font-mono font-bold text-xs border border-slate-200/60 dark:border-slate-700/60">
                              {req.requestId}
                            </span>
                            <Tooltip>
                              <TooltipTrigger
                                type="button"
                                onClick={(event) => handleCopyId(event, req.requestId)}
                                aria-label={translateRequest(
                                  ASSET_REQUESTS_PAGE_CONSTANTS.COPY.KEY_COPY_ARIA,
                                  {
                                    id: req.requestId,
                                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COPY.COPY_ARIA(
                                      req.requestId,
                                    ),
                                  },
                                )}
                                className="p-1 rounded-md text-slate-400 hover:text-primary hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              >
                                {isCopied ? (
                                  <Check className="size-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="size-3.5" />
                                )}
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs font-medium shadow-md">
                                {isCopied
                                  ? translateRequest(
                                      ASSET_REQUESTS_PAGE_CONSTANTS.COPY.KEY_COPIED,
                                      {
                                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COPY.COPIED,
                                      },
                                    )
                                  : translateRequest(
                                      ASSET_REQUESTS_PAGE_CONSTANTS.COPY.KEY_COPY_ID,
                                      {
                                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COPY.COPY_ID,
                                      },
                                    )}
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </TableCell>

                        {/* Requester */}
                        <TableCell className="py-3.5 px-4 text-left whitespace-nowrap">
                          <div>
                            <span className="font-semibold text-slate-900 dark:text-slate-100 block group-hover:text-primary transition-colors text-xs sm:text-sm">
                              {req.employeeName}
                            </span>
                            <span className="text-[11px] text-muted-foreground block">
                              {req.department} • {req.employeeEmail}
                            </span>
                          </div>
                        </TableCell>

                        {/* Workflow Mode */}
                        <TableCell className="py-3.5 px-4 text-left whitespace-nowrap">
                          {req.workflowMode === REQUEST_WORKFLOW_MODES.NEW_ASSET ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                              <PackagePlus className="size-3" />
                              <span>
                                {translateRequest(
                                  ASSET_REQUESTS_PAGE_CONSTANTS.BADGES.KEY_NEW_ASSET,
                                  {
                                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.BADGES.NEW_ASSET,
                                  },
                                )}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                              <Wrench className="size-3" />
                              <span>
                                {translateRequest(
                                  ASSET_REQUESTS_PAGE_CONSTANTS.BADGES.KEY_ISSUE_REPORT,
                                  {
                                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.BADGES.ISSUE_REPORT,
                                  },
                                )}
                              </span>
                            </span>
                          )}
                        </TableCell>

                        {/* Subject */}
                        <TableCell className="py-3.5 px-4 max-w-xs sm:max-w-sm text-left">
                          <span className="font-semibold text-slate-900 dark:text-slate-100 block truncate group-hover:text-primary transition-colors text-xs sm:text-sm">
                            {req.title}
                          </span>
                          <span className="text-[11px] text-muted-foreground truncate block">
                            {req.description}
                          </span>
                        </TableCell>

                        {/* Target Hardware */}
                        <TableCell className="py-3.5 px-4 text-left whitespace-nowrap">
                          <div className="min-w-0">
                            <span className="font-medium text-slate-800 dark:text-slate-200 truncate block text-xs">
                              {req.assetName ||
                                translateRequest(
                                  ASSET_REQUESTS_PAGE_CONSTANTS.BADGES.KEY_GENERAL_WORKSPACE,
                                  {
                                    defaultValue:
                                      ASSET_REQUESTS_PAGE_CONSTANTS.BADGES.GENERAL_WORKSPACE,
                                  },
                                )}
                            </span>
                            {req.assetId && (
                              <span className="font-mono text-[10px] text-muted-foreground block">
                                {translateRequest(
                                  ASSET_REQUESTS_PAGE_CONSTANTS.BADGES.KEY_TAG_PREFIX,
                                  {
                                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.BADGES.TAG_PREFIX,
                                  },
                                )}
                                {req.assetId}
                              </span>
                            )}
                          </div>
                        </TableCell>

                        {/* Priority */}
                        <TableCell className="py-3.5 px-4 text-left whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getPriorityBadge(
                              req.priority,
                            )}`}
                          >
                            {translateRequest(`priorities.${req.priority}`, {
                              defaultValue: req.priority,
                            })}
                          </span>
                        </TableCell>

                        {/* Real-time Indicators */}
                        <TableCell className="py-3.5 px-4 min-w-[220px] text-left">
                          <RequestLifecycleIndicators request={req} size="sm" variant="stepper" />
                        </TableCell>

                        {/* Status */}
                        <TableCell className="py-3.5 px-4 text-left whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${statusConfig.className}`}
                          >
                            <StatusIcon className="size-2.5" />
                            {statusConfig.label}
                          </span>
                        </TableCell>

                        {/* Admin Actions */}
                        <TableCell
                          className={cn(
                            'py-3.5 px-4 text-right whitespace-nowrap pr-6',
                            STICKY_ACTION_CELL_CLASS,
                          )}
                        >
                          <div
                            className="flex items-center justify-end gap-1.5"
                            onClick={(event) => event.stopPropagation()}
                          >
                            {!isResolved && !isRejected && (
                              <>
                                {isIssueReport ? (
                                  !hasMaintenanceTicket && (
                                    <Tooltip>
                                      <TooltipTrigger
                                        type="button"
                                        onClick={(event) =>
                                          handleCreateMaintenanceTicket(event, req)
                                        }
                                        aria-label={translateRequest(
                                          ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_CREATE_TICKET,
                                          {
                                            defaultValue:
                                              ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.CREATE_TICKET,
                                          },
                                        )}
                                        className="size-8 rounded-xl bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-2xs flex items-center justify-center transition-all group/action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                                      >
                                        <Wrench className="size-4 transition-transform group-hover/action:scale-110" />
                                      </TooltipTrigger>
                                      <TooltipContent
                                        side="top"
                                        className="text-xs font-medium shadow-md"
                                      >
                                        {translateRequest(
                                          ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_CREATE_TICKET,
                                          {
                                            defaultValue:
                                              ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.CREATE_TICKET,
                                          },
                                        )}
                                      </TooltipContent>
                                    </Tooltip>
                                  )
                                ) : !isRequestTargetAssetAllocated(req, allAssets) ? (
                                  <Tooltip>
                                    <TooltipTrigger
                                      type="button"
                                      onClick={(event) => handleDirectAllocate(event, req)}
                                      aria-label={translateRequest(
                                        ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_ALLOCATE,
                                        {
                                          defaultValue:
                                            ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.ALLOCATE,
                                        },
                                      )}
                                      className="size-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-2xs flex items-center justify-center transition-all group/action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                                    >
                                      <PackageCheck className="size-4 transition-transform group-hover/action:scale-110" />
                                    </TooltipTrigger>
                                    <TooltipContent
                                      side="top"
                                      className="text-xs font-medium shadow-md"
                                    >
                                      {translateRequest(
                                        ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_ALLOCATE,
                                        {
                                          defaultValue:
                                            ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.ALLOCATE,
                                        },
                                      )}
                                    </TooltipContent>
                                  </Tooltip>
                                ) : null}

                                {!isActionTaken && !hasMaintenanceTicket && (
                                  <Tooltip>
                                    <TooltipTrigger
                                      type="button"
                                      onClick={(event) => handleDirectReject(event, req)}
                                      aria-label={translateRequest(
                                        ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_REJECT,
                                        {
                                          defaultValue:
                                            ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.REJECT,
                                        },
                                      )}
                                      className="size-8 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-800 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:border-rose-300 dark:hover:border-rose-800 cursor-pointer shadow-2xs flex items-center justify-center transition-all group/action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                                    >
                                      <XCircle className="size-4 transition-transform group-hover/action:scale-110" />
                                    </TooltipTrigger>
                                    <TooltipContent
                                      side="top"
                                      className="text-xs font-medium shadow-md"
                                    >
                                      {translateRequest(
                                        ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_REJECT,
                                        {
                                          defaultValue:
                                            ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.REJECT,
                                        },
                                      )}
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                              </>
                            )}

                            {!isReviewed && !isResolved && !isRejected && (
                              <Tooltip>
                                <TooltipTrigger
                                  type="button"
                                  onClick={(event) => handleQuickReview(event, req)}
                                  aria-label={translateRequest(
                                    ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_REVIEW,
                                    {
                                      defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.REVIEW,
                                    },
                                  )}
                                  className="size-8 rounded-xl bg-[#155DFC] hover:bg-[#0D4ECC] text-white cursor-pointer shadow-2xs flex items-center justify-center transition-all group/action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                >
                                  <Check className="size-4 transition-transform group-hover/action:scale-110" />
                                </TooltipTrigger>
                                <TooltipContent
                                  side="top"
                                  className="text-xs font-medium shadow-md"
                                >
                                  {translateRequest(
                                    ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_REVIEW,
                                    {
                                      defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.REVIEW,
                                    },
                                  )}
                                </TooltipContent>
                              </Tooltip>
                            )}

                            <Tooltip>
                              <TooltipTrigger
                                type="button"
                                onClick={() => setSelectedRequestForAction(req)}
                                aria-label={translateRequest(
                                  ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_MANAGE,
                                  {
                                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.MANAGE,
                                  },
                                )}
                                className="size-8 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:text-primary hover:border-primary/50 hover:bg-blue-50/50 dark:hover:bg-slate-700/80 dark:hover:text-blue-400 cursor-pointer shadow-2xs flex items-center justify-center transition-all group/action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                              >
                                <Eye className="size-4 transition-transform group-hover/action:scale-110" />
                              </TooltipTrigger>
                              <TooltipContent side="top" className="text-xs font-medium shadow-md">
                                {translateRequest(
                                  ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_MANAGE,
                                  {
                                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.MANAGE,
                                  },
                                )}
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {totalFiltered > 0 && (
              <Pagination
                totalFiltered={totalFiltered}
                startIndex={startIndex}
                endIndex={endIndex}
                totalPages={totalPages}
                currentPage={safePage}
                onPageChange={(page) => setCurrentPage(page)}
                entityLabel={translateRequest(
                  ASSET_REQUESTS_PAGE_CONSTANTS.PAGINATION.KEY_ENTITY_LABEL,
                  {
                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.PAGINATION.ENTITY_LABEL,
                  },
                )}
              />
            )}
          </div>
        </TooltipProvider>
      ) : (
        /* Grid Cards View */
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {paginatedRequests.map((req) => {
              const statusConfig = getStatusBadge(req.status, translateRequest);
              const StatusIcon = statusConfig.icon;
              const isReviewed = isRequestReviewed(req);
              const isActionTaken = isRequestActionTaken(req);
              const isResolved = isRequestResolved(req);
              const isRejected = req.status === REQUEST_STATUS_VALUES.REJECTED || req.isRejected;
              const isCopied = copiedId === req.requestId;
              const isIssueReport =
                req.workflowMode === REQUEST_WORKFLOW_MODES.REPORT_ISSUE ||
                req.type === REQUEST_TYPES.MAINTENANCE;
              const hasMaintenanceTicket =
                isIssueReport && hasMaintenanceTicketForRequest(req, maintenanceTickets, allAssets);

              return (
                <div
                  key={req.id}
                  onClick={() => setSelectedRequestForAction(req)}
                  className="group relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between text-left hover:-translate-y-1 cursor-pointer"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2.5 rounded-xl bg-blue-500/10 text-[#155DFC] dark:bg-blue-500/20 dark:text-blue-400">
                          {req.workflowMode === REQUEST_WORKFLOW_MODES.NEW_ASSET ? (
                            <PackagePlus className="size-4" />
                          ) : (
                            <Wrench className="size-4 text-amber-500" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-xs font-bold text-foreground">
                              {req.requestId}
                            </span>
                            <button
                              type="button"
                              onClick={(event) => handleCopyId(event, req.requestId)}
                              aria-label={translateRequest(
                                ASSET_REQUESTS_PAGE_CONSTANTS.COPY.KEY_COPY_ARIA,
                                {
                                  id: req.requestId,
                                  defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COPY.COPY_ARIA(
                                    req.requestId,
                                  ),
                                },
                              )}
                              title={
                                isCopied
                                  ? translateRequest(
                                      ASSET_REQUESTS_PAGE_CONSTANTS.COPY.KEY_COPIED,
                                      {
                                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COPY.COPIED,
                                      },
                                    )
                                  : translateRequest(
                                      ASSET_REQUESTS_PAGE_CONSTANTS.COPY.KEY_COPY_ID,
                                      {
                                        defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.COPY.COPY_ID,
                                      },
                                    )
                              }
                              className="p-0.5 rounded text-slate-400 hover:text-primary transition-colors cursor-pointer"
                            >
                              {isCopied ? (
                                <Check className="size-3 text-emerald-600" />
                              ) : (
                                <Copy className="size-3" />
                              )}
                            </button>
                          </div>
                          <p className="text-[11px] text-muted-foreground">{req.employeeName}</p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusConfig.className}`}
                        >
                          <StatusIcon className="size-2.5" />
                          {statusConfig.label}
                        </span>
                        <span
                          className={`inline-flex items-center px-1.5 py-0.2 rounded text-[9.5px] font-medium border ${getPriorityBadge(
                            req.priority,
                          )}`}
                        >
                          {translateRequest(`priorities.${req.priority}`, {
                            defaultValue: req.priority,
                          })}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3.5 space-y-1">
                      <h3 className="text-sm font-bold text-foreground group-hover:text-[#155DFC] transition-colors line-clamp-1">
                        {req.title}
                      </h3>
                      <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                        {req.description}
                      </p>
                    </div>

                    {req.assetName && (
                      <div className="mt-2 text-[11px] text-muted-foreground truncate">
                        <span className="font-medium text-foreground">
                          {translateRequest(
                            ASSET_REQUESTS_PAGE_CONSTANTS.BADGES.KEY_HARDWARE_PREFIX,
                            {
                              defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.BADGES.HARDWARE_PREFIX,
                            },
                          )}
                        </span>
                        {req.assetName} {req.assetId && `(${req.assetId})`}
                      </div>
                    )}

                    {/* Real-time Indicators */}
                    <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800">
                      <RequestLifecycleIndicators request={req} />
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-muted-foreground">
                    <span className="font-mono text-[10px]">{formatDate(req.createdAt)}</span>

                    <div
                      className="flex items-center gap-1.5"
                      onClick={(event) => event.stopPropagation()}
                    >
                      {!isResolved && !isRejected && (
                        <>
                          {isIssueReport ? (
                            !hasMaintenanceTicket && (
                              <Button
                                type="button"
                                size="sm"
                                onClick={(event) => handleCreateMaintenanceTicket(event, req)}
                                className="h-7 px-2.5 text-xs bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-xs font-semibold gap-1"
                              >
                                <Wrench className="size-3" />
                                <span>
                                  {translateRequest(
                                    ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_CREATE_TICKET,
                                    {
                                      defaultValue:
                                        ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.CREATE_TICKET,
                                    },
                                  )}
                                </span>
                              </Button>
                            )
                          ) : !isRequestTargetAssetAllocated(req, allAssets) ? (
                            <Button
                              type="button"
                              size="sm"
                              onClick={(event) => handleDirectAllocate(event, req)}
                              className="h-7 px-2.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer shadow-xs font-semibold gap-1"
                            >
                              <PackageCheck className="size-3" />
                              <span>
                                {translateRequest(
                                  ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_ALLOCATE,
                                  {
                                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.ALLOCATE,
                                  },
                                )}
                              </span>
                            </Button>
                          ) : null}

                          {!isActionTaken && !hasMaintenanceTicket && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={(event) => handleDirectReject(event, req)}
                              className="h-7 px-2 text-xs text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer shadow-xs font-semibold gap-1"
                            >
                              <XCircle className="size-3" />
                              <span>
                                {translateRequest(
                                  ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_REJECT,
                                  {
                                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.REJECT,
                                  },
                                )}
                              </span>
                            </Button>
                          )}
                        </>
                      )}

                      {!isReviewed && !isResolved && !isRejected && (
                        <Button
                          type="button"
                          size="sm"
                          onClick={(event) => handleQuickReview(event, req)}
                          className="h-7 px-2.5 text-xs bg-[#155DFC] hover:bg-[#0D4ECC] text-white cursor-pointer shadow-xs font-semibold gap-1"
                        >
                          <Check className="size-3" />
                          <span>
                            {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_REVIEW, {
                              defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.REVIEW,
                            })}
                          </span>
                        </Button>
                      )}

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedRequestForAction(req)}
                        className="h-7 px-2 text-xs text-[#155DFC] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer gap-1"
                      >
                        <Eye className="size-3.5" />
                        <span>
                          {translateRequest(ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.KEY_MANAGE, {
                            defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.ACTIONS.MANAGE,
                          })}
                        </span>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {totalFiltered > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
              <Pagination
                totalFiltered={totalFiltered}
                startIndex={startIndex}
                endIndex={endIndex}
                totalPages={totalPages}
                currentPage={safePage}
                onPageChange={(page) => setCurrentPage(page)}
                entityLabel={translateRequest(
                  ASSET_REQUESTS_PAGE_CONSTANTS.PAGINATION.KEY_ENTITY_LABEL,
                  {
                    defaultValue: ASSET_REQUESTS_PAGE_CONSTANTS.PAGINATION.ENTITY_LABEL,
                  },
                )}
              />
            </div>
          )}
        </div>
      )}

      {/* 5. Detail & Interactive Action Modal */}
      <AdminRequestActionModal
        request={selectedRequestForAction}
        isOpen={Boolean(selectedRequestForAction)}
        onClose={() => setSelectedRequestForAction(null)}
      />

      {/* 6. Maintenance Ticket Creation Modal */}
      <CreateMaintenanceTicketModal />
    </div>
  );
}
