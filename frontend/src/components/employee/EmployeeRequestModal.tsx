import React, { useEffect, useRef, useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { FormField, FormSelectField, FormTextareaField } from '@/components/common/FormField';
import { toast } from 'sonner';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useAuthStore } from '@/store/useAuthStore';
import { getAssetsForEmployee } from '@/utils/employeeAssetHelpers';
import { validateSessionForAction } from '@/utils/session';
import { extractApiErrorMessage } from '@/services/apiClient';
import {
  REQUEST_MODAL_MESSAGES,
  REQUEST_MODAL_TITLES,
  REQUEST_MODAL_LABELS,
  REQUEST_MODAL_PLACEHOLDERS,
  REQUEST_MODAL_BUTTONS,
  PRIORITY_OPTIONS,
  ISSUE_CATEGORIES,
  REQUEST_MODAL_CATEGORIES,
  REQUEST_MODAL_WORKFLOW_MODES,
  REQUEST_MODAL_SESSION_ACTIONS,
  REQUEST_MODAL_ASSET_STATUSES,
  REQUEST_MODAL_REQUEST_TYPES,
  REQUEST_MODAL_UI,
} from '@/components/employee/constants/EmployeeRequestModal.constants';
import {
  newAssetRequestSchema,
  reportIssueSchema,
  type NewAssetRequestFormData,
  type ReportIssueFormData,
} from '@/schemas/employeeRequest.schema';
import type {
  EmployeeRequestType,
  EmployeeRequestPriority,
  EmployeeRequestWorkflowMode,
} from '@/types/employeePortal';
import type { Asset } from '@/types/asset';
import { cn } from '@/lib/utils';
import {
  Send,
  Wrench,
  PackagePlus,
  Search,
  AlertTriangle,
  Laptop,
  Smartphone,
  Monitor,
  HardDrive,
  Keyboard,
  Box,
  Check,
  X,
  ChevronDown,
  Layers,
  Activity,
  FileText,
  Tag,
  Info,
} from 'lucide-react';

const CATEGORY_FILTER_OPTIONS = [
  {
    label: 'All Categories',
    value: REQUEST_MODAL_CATEGORIES.ALL,
    icon: <Box className="size-4 text-slate-500" />,
  },
  {
    label: REQUEST_MODAL_CATEGORIES.LAPTOP,
    value: REQUEST_MODAL_CATEGORIES.LAPTOP,
    icon: <Laptop className="size-4 text-primary" />,
  },
  {
    label: REQUEST_MODAL_CATEGORIES.MONITOR,
    value: REQUEST_MODAL_CATEGORIES.MONITOR,
    icon: <Monitor className="size-4 text-indigo-500" />,
  },
  {
    label: REQUEST_MODAL_CATEGORIES.MOBILE,
    value: REQUEST_MODAL_CATEGORIES.MOBILE,
    icon: <Smartphone className="size-4 text-emerald-500" />,
  },
  {
    label: REQUEST_MODAL_CATEGORIES.DESKTOP,
    value: REQUEST_MODAL_CATEGORIES.DESKTOP,
    icon: <HardDrive className="size-4 text-purple-500" />,
  },
  {
    label: REQUEST_MODAL_CATEGORIES.ACCESSORIES,
    value: REQUEST_MODAL_CATEGORIES.ACCESSORIES,
    icon: <Keyboard className="size-4 text-amber-500" />,
  },
];

const getCategoryIcon = (category: string) => {
  switch (category) {
    case REQUEST_MODAL_CATEGORIES.LAPTOP:
      return Laptop;
    case REQUEST_MODAL_CATEGORIES.MOBILE:
      return Smartphone;
    case REQUEST_MODAL_CATEGORIES.MONITOR:
      return Monitor;
    case REQUEST_MODAL_CATEGORIES.DESKTOP:
      return HardDrive;
    case REQUEST_MODAL_CATEGORIES.ACCESSORIES:
      return Keyboard;
    default:
      return Box;
  }
};

/**
 * @description: Single employee 'Report and Request' modal dialog following the common component
 * architecture, form structure, and validation conventions of AddAssetModal.
 * Features two tabbed workflows:
 * 1. "Request New Asset" (search and choose from available unallocated hardware pool)
 * 2. "Report Issue (Allocated Asset)" (select from assigned equipment and report damage)
 * Strictly adheres to no default or pre-filled form fields, with rigorous Zod schema validation.
 */
export const EmployeeRequestModal: React.FC = () => {
  const {
    isRequestModalOpen,
    closeRequestModal,
    selectedAssetForRequest,
    requestWorkflowMode,
    setRequestWorkflowMode,
    createRequest,
    availableAssets: storeAvailableAssets,
    myAssets: storeMyAssets,
    fetchEmployeeAssets,
  } = useEmployeePortalStore();

  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const allAssets = useAssetStore((state) => state.assets);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Active workflow mode tab
  const [activeTab, setActiveTab] = useState<EmployeeRequestWorkflowMode>(
    REQUEST_MODAL_WORKFLOW_MODES.NEW_ASSET,
  );

  // Custom asset selector dropdown state
  const [availableSearch, setAvailableSearch] = useState('');
  const [selectedAvailableAsset, setSelectedAvailableAsset] = useState<Asset | null>(null);
  const [isAssetDropdownOpen, setIsAssetDropdownOpen] = useState(false);
  const assetSelectorRef = useRef<HTMLDivElement>(null);
  const assetSearchInputRef = useRef<HTMLInputElement>(null);

  // ── Tab 1: Request New Asset Form (React Hook Form + Zod) ────
  const newAssetForm = useForm<NewAssetRequestFormData>({
    resolver: zodResolver(newAssetRequestSchema),
    defaultValues: {
      availableAssetId: '',
      category: REQUEST_MODAL_CATEGORIES.ALL,
      title: '',
      priority: '',
      description: '',
    },
  });

  // ── Tab 2: Report Issue Form (React Hook Form + Zod) ─────────
  const reportIssueForm = useForm<ReportIssueFormData>({
    resolver: zodResolver(reportIssueSchema),
    defaultValues: {
      allocatedAssetId: '',
      issueCategory: '',
      title: '',
      priority: '',
      description: '',
    },
  });

  const selectedCategory = newAssetForm.watch('category') || REQUEST_MODAL_CATEGORIES.ALL;

  // Pool of available unallocated assets (live from backend /assets/available, fallback to store for tests)
  const availableAssets = useMemo(() => {
    if (storeAvailableAssets.length > 0) {
      return storeAvailableAssets;
    }
    return allAssets.filter((asset) => {
      const isAvailable =
        asset.status === REQUEST_MODAL_ASSET_STATUSES.AVAILABLE ||
        (!asset.assignedTo &&
          asset.status !== REQUEST_MODAL_ASSET_STATUSES.RETIRED &&
          asset.status !== REQUEST_MODAL_ASSET_STATUSES.LOST);
      return isAvailable;
    });
  }, [storeAvailableAssets, allAssets]);

  // Dynamically filtered available assets by category and in-dropdown search query
  const filteredAvailableAssets = useMemo(() => {
    return availableAssets.filter((asset) => {
      if (
        selectedCategory !== REQUEST_MODAL_CATEGORIES.ALL &&
        asset.category !== selectedCategory
      ) {
        return false;
      }
      if (availableSearch.trim()) {
        const query = availableSearch.trim().toLowerCase();
        const matchesName = asset.name.toLowerCase().includes(query);
        const matchesModel = Boolean(asset.model && asset.model.toLowerCase().includes(query));
        const matchesId = asset.assetId.toLowerCase().includes(query);
        const matchesSerial = asset.serialNumber.toLowerCase().includes(query);
        return matchesName || matchesModel || matchesId || matchesSerial;
      }
      return true;
    });
  }, [availableAssets, selectedCategory, availableSearch]);

  // Allocated assets for the logged-in employee
  const allocatedAssets = useMemo(
    () => (storeMyAssets.length > 0 ? storeMyAssets : getAssetsForEmployee(user)),
    [storeMyAssets, user],
  );

  // Allocated asset options for the project's reusable custom Select
  const allocatedAssetOptions = useMemo(() => {
    return allocatedAssets.map((asset) => {
      const Icon = getCategoryIcon(asset.category);
      return {
        label: `${asset.name} (${asset.assetId}) - ${asset.model || asset.category}`,
        value: asset.id,
        icon: <Icon className="size-4 text-amber-600 dark:text-amber-400 shrink-0" />,
        description: `Location: ${asset.location || REQUEST_MODAL_UI.DEFAULT_LOCATION} • Serial: ${asset.serialNumber || REQUEST_MODAL_UI.SERIAL_FALLBACK}`,
      };
    });
  }, [allocatedAssets]);

  // Issue category options
  const issueCategoryOptions = useMemo(() => {
    return ISSUE_CATEGORIES.map((category) => ({
      label: category,
      value: category,
      icon: <AlertTriangle className="size-3.5 text-amber-500 shrink-0" />,
    }));
  }, []);

  // Synchronize modal state on opening
  useEffect(() => {
    if (isRequestModalOpen) {
      if (accessToken) {
        void fetchEmployeeAssets();
      }
      setActiveTab(requestWorkflowMode);

      // Reset Tab 1 form
      newAssetForm.reset({
        availableAssetId: '',
        category: REQUEST_MODAL_CATEGORIES.ALL,
        title: '',
        priority: '',
        description: '',
      });
      setSelectedAvailableAsset(null);
      setAvailableSearch('');
      setIsAssetDropdownOpen(false);

      // Reset Tab 2 form
      if (selectedAssetForRequest) {
        setActiveTab(REQUEST_MODAL_WORKFLOW_MODES.REPORT_ISSUE);
        reportIssueForm.reset({
          allocatedAssetId: selectedAssetForRequest.id,
          issueCategory: '',
          title: '',
          priority: '',
          description: '',
        });
      } else {
        reportIssueForm.reset({
          allocatedAssetId: '',
          issueCategory: '',
          title: '',
          priority: '',
          description: '',
        });
      }
    }
  }, [
    isRequestModalOpen,
    accessToken,
    fetchEmployeeAssets,
    requestWorkflowMode,
    selectedAssetForRequest,
    newAssetForm,
    reportIssueForm,
  ]);

  // Click outside and escape handler for custom asset dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (assetSelectorRef.current && !assetSelectorRef.current.contains(event.target as Node)) {
        setIsAssetDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isAssetDropdownOpen) {
        setIsAssetDropdownOpen(false);
      }
    };

    if (isAssetDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      requestAnimationFrame(() => {
        assetSearchInputRef.current?.focus();
      });
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAssetDropdownOpen]);

  if (!isRequestModalOpen || !user) return null;

  // ── Form Submissions ──────────────────────────────────────────
  const onSubmitNewAsset = async (data: NewAssetRequestFormData) => {
    if (isSubmitting) return;
    if (!validateSessionForAction(REQUEST_MODAL_SESSION_ACTIONS.CREATE_ASSET_REQUEST)) {
      return;
    }

    const asset =
      selectedAvailableAsset ||
      availableAssets.find(
        (assetItem) =>
          assetItem.id === data.availableAssetId || assetItem.assetId === data.availableAssetId,
      );

    if (!asset) {
      newAssetForm.setError('availableAssetId', {
        type: 'manual',
        message: REQUEST_MODAL_UI.SELECT_AVAILABLE_ASSET_ERROR,
      });
      return;
    }

    const requestType: EmployeeRequestType =
      asset.category === REQUEST_MODAL_CATEGORIES.ACCESSORIES
        ? REQUEST_MODAL_REQUEST_TYPES.ACCESSORY
        : REQUEST_MODAL_REQUEST_TYPES.NEW_HARDWARE;

    setIsSubmitting(true);
    try {
      const newReq = await createRequest(
        {
          type: requestType,
          workflowMode: REQUEST_MODAL_WORKFLOW_MODES.NEW_ASSET,
          title: data.title.trim(),
          description: data.description.trim(),
          priority: data.priority as EmployeeRequestPriority,
          assetId: asset.id || asset.assetId,
          assetName: `${asset.name} (${asset.model || asset.category})`,
        },
        {
          id: user.id,
          name: user.name,
          email: user.email,
          employeeId: user.employeeId,
          department: user.department,
        },
      );

      toast.success(REQUEST_MODAL_UI.REQUEST_SUBMITTED_SUCCESS(newReq.requestId));
      closeRequestModal();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to submit asset request.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const onErrorNewAsset = () => {
    toast.error(REQUEST_MODAL_MESSAGES.VALIDATION_ERROR);
  };

  const onSubmitReportIssue = async (data: ReportIssueFormData) => {
    if (isSubmitting) return;
    if (!validateSessionForAction(REQUEST_MODAL_SESSION_ACTIONS.REPORT_ISSUE)) {
      return;
    }

    const matchedAsset = allocatedAssets.find(
      (assetItem) =>
        assetItem.id === data.allocatedAssetId || assetItem.assetId === data.allocatedAssetId,
    );

    setIsSubmitting(true);
    try {
      const newReq = await createRequest(
        {
          type: REQUEST_MODAL_REQUEST_TYPES.MAINTENANCE,
          workflowMode: REQUEST_MODAL_WORKFLOW_MODES.REPORT_ISSUE,
          issueCategory: data.issueCategory,
          title: data.title.trim(),
          description: `${REQUEST_MODAL_UI.REPORT_CATEGORY_PREFIX}${data.issueCategory}${REQUEST_MODAL_UI.REPORT_CATEGORY_SUFFIX}${data.description.trim()}`,
          priority: data.priority as EmployeeRequestPriority,
          assetId: matchedAsset?.id || matchedAsset?.assetId || data.allocatedAssetId,
          assetName: matchedAsset?.name || REQUEST_MODAL_UI.DEFAULT_HARDWARE_NAME,
        },
        {
          id: user.id,
          name: user.name,
          email: user.email,
          employeeId: user.employeeId,
          department: user.department,
        },
      );

      toast.success(REQUEST_MODAL_UI.REPORT_SUBMITTED_SUCCESS(newReq.requestId));
      closeRequestModal();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to submit issue report.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const onErrorReportIssue = () => {
    toast.error(REQUEST_MODAL_UI.REPORT_ISSUE_REQUIRED_ERROR);
  };

  const handleTabChange = (mode: EmployeeRequestWorkflowMode) => {
    setActiveTab(mode);
    setRequestWorkflowMode(mode);
    setIsAssetDropdownOpen(false);
  };

  const SelectedIcon = selectedAvailableAsset
    ? getCategoryIcon(selectedAvailableAsset.category)
    : Box;

  return (
    <Dialog open={isRequestModalOpen} onOpenChange={closeRequestModal}>
      <DialogContent
        onClose={closeRequestModal}
        className="max-w-xl sm:max-w-[700px] max-h-[92vh] overflow-y-auto"
      >
        {/* Header structure matching AddAssetModal */}
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-primary border border-indigo-100 dark:border-indigo-900/50 shadow-2xs">
              {activeTab === REQUEST_MODAL_WORKFLOW_MODES.NEW_ASSET ? (
                <PackagePlus className="size-5" />
              ) : (
                <Wrench className="size-5 text-amber-500" />
              )}
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white">
                {REQUEST_MODAL_TITLES.MAIN_TITLE}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {REQUEST_MODAL_TITLES.MAIN_DESCRIPTION}
              </DialogDescription>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-2 gap-2 mt-4 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/60">
            <button
              type="button"
              onClick={() => handleTabChange(REQUEST_MODAL_WORKFLOW_MODES.NEW_ASSET)}
              className={cn(
                'flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                activeTab === REQUEST_MODAL_WORKFLOW_MODES.NEW_ASSET
                  ? 'bg-white dark:bg-slate-900 text-primary shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <PackagePlus className="size-4" />
              <span>{REQUEST_MODAL_TITLES.REQUEST_TAB}</span>
            </button>

            <button
              type="button"
              onClick={() => handleTabChange(REQUEST_MODAL_WORKFLOW_MODES.REPORT_ISSUE)}
              className={cn(
                'flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer',
                activeTab === REQUEST_MODAL_WORKFLOW_MODES.REPORT_ISSUE
                  ? 'bg-white dark:bg-slate-900 text-primary shadow-xs'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <AlertTriangle className="size-4 text-amber-500" />
              <span>{REQUEST_MODAL_TITLES.REPORT_TAB}</span>
            </button>
          </div>
        </DialogHeader>

        {/* ============================================================== */}
        {/* TAB 1: REQUEST NEW ASSET FROM AVAILABLE HARDWARE POOL           */}
        {/* ============================================================== */}
        {activeTab === REQUEST_MODAL_WORKFLOW_MODES.NEW_ASSET && (
          <form
            noValidate
            id="new-asset-form"
            onSubmit={(event) => {
              void newAssetForm.handleSubmit(onSubmitNewAsset, onErrorNewAsset)(event);
            }}
            className="space-y-4 pt-1"
          >
            {/* Category Filter Dropdown using FormSelectField */}
            <FormSelectField
              name="category"
              control={newAssetForm.control}
              label={REQUEST_MODAL_LABELS.CATEGORY_FILTER}
              labelIcon={<Layers className="size-3.5 text-slate-400" />}
              options={CATEGORY_FILTER_OPTIONS}
              placeholder={REQUEST_MODAL_PLACEHOLDERS.CATEGORY}
              id="request-category-filter"
              data-testid="request-category-filter"
              helperText={REQUEST_MODAL_UI.AVAILABLE_COUNT_HELPER(
                filteredAvailableAssets.length,
                availableAssets.length,
              )}
            />

            {/* Custom Asset Selector with Embedded Search & Circular Radio Indicators */}
            <FormField
              name="availableAssetId"
              control={newAssetForm.control}
              label={REQUEST_MODAL_LABELS.AVAILABLE_ASSET}
              labelIcon={<Search className="size-3.5 text-slate-400" />}
              required
              render={({ field, hasError }) => (
                <div ref={assetSelectorRef} className="relative w-full text-left">
                  {/* Selectable Field Trigger */}
                  <button
                    id="available-asset-trigger"
                    data-testid="available-asset-trigger"
                    type="button"
                    role="combobox"
                    aria-expanded={isAssetDropdownOpen}
                    aria-haspopup="listbox"
                    aria-label={REQUEST_MODAL_LABELS.AVAILABLE_ASSET}
                    onClick={() => setIsAssetDropdownOpen((prev) => !prev)}
                    className={cn(
                      'flex h-10 w-full items-center justify-between rounded-xl border bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200 shadow-2xs transition-all cursor-pointer',
                      hasError
                        ? 'border-red-400 focus-visible:ring-red-400/20'
                        : isAssetDropdownOpen
                          ? 'border-primary ring-2 ring-primary/20'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700',
                    )}
                  >
                    {selectedAvailableAsset ? (
                      <div className="flex items-center gap-2.5 min-w-0 flex-1 text-left">
                        <div className="p-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-primary shrink-0">
                          <SelectedIcon className="size-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs text-foreground truncate">
                              {selectedAvailableAsset.name}
                            </span>
                            <span className="font-mono text-[10px] font-medium px-1.5 py-0.2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                              {selectedAvailableAsset.assetId}
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {selectedAvailableAsset.model
                              ? `${selectedAvailableAsset.model} • `
                              : ''}
                            {selectedAvailableAsset.category} • Location:{' '}
                            {selectedAvailableAsset.location || REQUEST_MODAL_UI.DEFAULT_LOCATION}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <span className="flex items-center gap-2 text-slate-400 truncate">
                        <Box className="size-4 text-slate-400 shrink-0" />
                        <span className="truncate">
                          {REQUEST_MODAL_PLACEHOLDERS.AVAILABLE_ASSET}
                        </span>
                      </span>
                    )}

                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      {selectedAvailableAsset && (
                        <span
                          role="button"
                          tabIndex={0}
                          aria-label={REQUEST_MODAL_UI.CLEAR_SELECTION_ARIA}
                          onClick={(event) => {
                            event.stopPropagation();
                            setSelectedAvailableAsset(null);
                            field.onChange('');
                          }}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.stopPropagation();
                              event.preventDefault();
                              setSelectedAvailableAsset(null);
                              field.onChange('');
                            }
                          }}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <X className="size-3.5" />
                        </span>
                      )}
                      <ChevronDown
                        className={cn(
                          'size-4 text-slate-400 shrink-0 transition-transform duration-200',
                          isAssetDropdownOpen && 'rotate-180 text-primary',
                        )}
                      />
                    </div>
                  </button>

                  {/* Dropdown Menu Container with Embedded Search Bar */}
                  {isAssetDropdownOpen && (
                    <div
                      role="listbox"
                      aria-label={REQUEST_MODAL_UI.AVAILABLE_LISTBOX_ARIA}
                      className="absolute left-0 right-0 top-full mt-1.5 z-50 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                    >
                      {/* In-Dropdown Search Bar */}
                      <div className="p-2.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/70">
                        <div className="relative">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none" />
                          <input
                            ref={assetSearchInputRef}
                            type="text"
                            value={availableSearch}
                            onChange={(event) => setAvailableSearch(event.target.value)}
                            placeholder={REQUEST_MODAL_PLACEHOLDERS.SEARCH_ASSETS}
                            aria-label={REQUEST_MODAL_PLACEHOLDERS.SEARCH_ASSETS}
                            className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                            onClick={(event) => event.stopPropagation()}
                            onKeyDown={(event) => {
                              if (event.key === 'Escape') {
                                event.preventDefault();
                                setIsAssetDropdownOpen(false);
                              }
                            }}
                          />
                          {availableSearch && (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setAvailableSearch('');
                                assetSearchInputRef.current?.focus();
                              }}
                              aria-label={REQUEST_MODAL_UI.CLEAR_SEARCH_ARIA}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer"
                            >
                              <X className="size-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Asset Items List with Radio Selection Indicators */}
                      <div className="max-h-56 overflow-y-auto p-1.5 space-y-1 divide-y divide-slate-100/60 dark:divide-slate-800/40">
                        {filteredAvailableAssets.length === 0 ? (
                          <div className="p-6 text-center text-muted-foreground">
                            <Box className="size-6 mx-auto mb-1 opacity-50" />
                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                              {REQUEST_MODAL_UI.NO_ASSETS_TITLE}
                            </p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              {REQUEST_MODAL_UI.NO_ASSETS_DESCRIPTION}
                            </p>
                          </div>
                        ) : (
                          filteredAvailableAssets.map((asset) => {
                            const Icon = getCategoryIcon(asset.category);
                            const isSelected = selectedAvailableAsset?.id === asset.id;

                            return (
                              <div
                                key={asset.id}
                                role="option"
                                aria-selected={isSelected}
                                tabIndex={0}
                                data-testid={`asset-option-${asset.assetId}`}
                                onClick={() => {
                                  setSelectedAvailableAsset(asset);
                                  field.onChange(asset.id);
                                  setIsAssetDropdownOpen(false);
                                }}
                                onKeyDown={(event) => {
                                  if (event.key === 'Enter' || event.key === ' ') {
                                    event.preventDefault();
                                    setSelectedAvailableAsset(asset);
                                    field.onChange(asset.id);
                                    setIsAssetDropdownOpen(false);
                                  }
                                }}
                                className={cn(
                                  'w-full p-2.5 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer group pt-2.5',
                                  isSelected
                                    ? 'bg-primary/10 dark:bg-primary/20 font-medium'
                                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60',
                                )}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <div
                                    className={cn(
                                      'p-2 rounded-lg shrink-0 transition-transform group-hover:scale-105',
                                      isSelected
                                        ? 'bg-primary text-white shadow-xs'
                                        : 'bg-indigo-50 dark:bg-indigo-950/60 text-primary',
                                    )}
                                  >
                                    <Icon className="size-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span
                                        className={cn(
                                          'font-semibold text-xs truncate transition-colors',
                                          isSelected
                                            ? 'text-primary'
                                            : 'text-foreground group-hover:text-primary',
                                        )}
                                      >
                                        {asset.name}
                                      </span>
                                      <span className="font-mono text-[10px] font-medium px-1.5 py-0.2 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60">
                                        {asset.assetId}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                                      {asset.model ? `${asset.model} • ` : ''}
                                      {asset.category} • Location:{' '}
                                      {asset.location || REQUEST_MODAL_UI.DEFAULT_LOCATION}
                                    </p>
                                  </div>
                                </div>

                                {/* Circular Radio Selection Indicator */}
                                <div
                                  aria-label={
                                    isSelected
                                      ? REQUEST_MODAL_UI.RADIO_SELECTED_ARIA
                                      : REQUEST_MODAL_UI.RADIO_UNSELECTED_ARIA
                                  }
                                  className={cn(
                                    'size-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all',
                                    isSelected
                                      ? 'border-primary bg-primary text-white shadow-2xs'
                                      : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 group-hover:border-primary',
                                  )}
                                >
                                  {isSelected && <Check className="size-3 stroke-[3]" />}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            />

            {/* Request Subject / Title using standard FormField */}
            <FormField
              name="title"
              control={newAssetForm.control}
              label={REQUEST_MODAL_LABELS.REQUEST_TITLE}
              labelIcon={<Tag className="size-3.5 text-slate-400" />}
              placeholder={REQUEST_MODAL_PLACEHOLDERS.REQUEST_TITLE}
              required
            />

            {/* Urgency / Priority Level using FormField */}
            <FormField
              name="priority"
              control={newAssetForm.control}
              label={REQUEST_MODAL_LABELS.PRIORITY}
              labelIcon={<Activity className="size-3.5 text-slate-400" />}
              required
              helperText={REQUEST_MODAL_UI.SELECT_PRIORITY_HELPER}
              render={({ field }) => (
                <div className="grid grid-cols-4 gap-2">
                  {PRIORITY_OPTIONS.map((priorityOption) => {
                    const isSelected = field.value === priorityOption.value;
                    return (
                      <button
                        key={priorityOption.value}
                        type="button"
                        onClick={() => {
                          field.onChange(priorityOption.value);
                        }}
                        className={cn(
                          'h-9 py-2 px-2.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer text-center',
                          isSelected
                            ? 'border-primary bg-primary text-white shadow-xs'
                            : `${priorityOption.color} border-slate-200 dark:border-slate-800`,
                        )}
                      >
                        {priorityOption.label}
                      </button>
                    );
                  })}
                </div>
              )}
            />

            {/* Business Justification & Requirements using FormTextareaField */}
            <FormTextareaField
              name="description"
              control={newAssetForm.control}
              rows={3}
              label={REQUEST_MODAL_LABELS.JUSTIFICATION}
              labelIcon={<FileText className="size-3.5 text-slate-400" />}
              placeholder={REQUEST_MODAL_PLACEHOLDERS.JUSTIFICATION}
              required
            />

            {/* Footer matching AddAssetModal */}
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeRequestModal}
                className="h-9 text-xs rounded-md cursor-pointer"
              >
                {REQUEST_MODAL_BUTTONS.CANCEL}
              </Button>
              <Button
                type="submit"
                disabled={newAssetForm.formState.isSubmitting}
                className="h-9 bg-primary hover:bg-primary/90 text-white text-xs font-medium px-5 rounded-md shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Send className="size-3.5" />
                <span>{REQUEST_MODAL_BUTTONS.SUBMIT_REQUEST}</span>
              </Button>
            </DialogFooter>
          </form>
        )}

        {/* ============================================================== */}
        {/* TAB 2: REPORT ISSUE WITH CURRENTLY ALLOCATED HARDWARE          */}
        {/* ============================================================== */}
        {activeTab === REQUEST_MODAL_WORKFLOW_MODES.REPORT_ISSUE && (
          <form
            noValidate
            id="report-issue-form"
            onSubmit={(event) => {
              void reportIssueForm.handleSubmit(onSubmitReportIssue, onErrorReportIssue)(event);
            }}
            className="space-y-4 pt-1"
          >
            {/* Select Assigned Asset using standard FormSelectField */}
            {allocatedAssets.length === 0 ? (
              <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2.5">
                <Info className="size-4 shrink-0 text-amber-600" />
                <span>{REQUEST_MODAL_UI.NO_ALLOCATED_ASSETS_WARNING}</span>
              </div>
            ) : (
              <FormSelectField
                name="allocatedAssetId"
                control={reportIssueForm.control}
                label={REQUEST_MODAL_LABELS.ASSIGNED_ASSET}
                labelIcon={<Laptop className="size-3.5 text-slate-400" />}
                options={allocatedAssetOptions}
                placeholder={REQUEST_MODAL_PLACEHOLDERS.ASSIGNED_ASSET}
                id="report-assigned-asset-select"
                data-testid="report-assigned-asset-select"
                searchable={allocatedAssets.length > 3}
                searchPlaceholder={REQUEST_MODAL_PLACEHOLDERS.SEARCH_ASSIGNED}
                helperText={REQUEST_MODAL_UI.ASSIGNED_COUNT_HELPER(allocatedAssets.length)}
                required
              />
            )}

            {/* Issue Classification Category using FormSelectField */}
            <FormSelectField
              name="issueCategory"
              control={reportIssueForm.control}
              label={REQUEST_MODAL_LABELS.ISSUE_CATEGORY}
              labelIcon={<AlertTriangle className="size-3.5 text-slate-400" />}
              options={issueCategoryOptions}
              placeholder={REQUEST_MODAL_PLACEHOLDERS.ISSUE_CATEGORY}
              id="report-issue-category-select"
              data-testid="report-issue-category-select"
              required
            />

            {/* Issue Summary / Subject using FormField */}
            <FormField
              name="title"
              control={reportIssueForm.control}
              label={REQUEST_MODAL_LABELS.ISSUE_TITLE}
              labelIcon={<Tag className="size-3.5 text-slate-400" />}
              placeholder={REQUEST_MODAL_PLACEHOLDERS.ISSUE_TITLE}
              required
            />

            {/* Urgency / Priority Level using FormField */}
            <FormField
              name="priority"
              control={reportIssueForm.control}
              label={REQUEST_MODAL_LABELS.PRIORITY}
              labelIcon={<Activity className="size-3.5 text-slate-400" />}
              required
              helperText={REQUEST_MODAL_UI.SELECT_PRIORITY_HELPER}
              render={({ field }) => (
                <div className="grid grid-cols-4 gap-2">
                  {PRIORITY_OPTIONS.map((priorityOption) => {
                    const isSelected = field.value === priorityOption.value;
                    return (
                      <button
                        key={priorityOption.value}
                        type="button"
                        onClick={() => {
                          field.onChange(priorityOption.value);
                        }}
                        className={cn(
                          'h-9 py-2 px-2.5 rounded-lg border text-xs font-semibold transition-all cursor-pointer text-center',
                          isSelected
                            ? 'border-primary bg-primary text-white shadow-xs'
                            : `${priorityOption.color} border-slate-200 dark:border-slate-800`,
                        )}
                      >
                        {priorityOption.label}
                      </button>
                    );
                  })}
                </div>
              )}
            />

            {/* Damage & Symptom Description using FormTextareaField */}
            <FormTextareaField
              name="description"
              control={reportIssueForm.control}
              rows={3}
              label={REQUEST_MODAL_LABELS.DAMAGE_DESCRIPTION}
              labelIcon={<FileText className="size-3.5 text-slate-400" />}
              placeholder={REQUEST_MODAL_PLACEHOLDERS.DAMAGE_DESCRIPTION}
              required
            />

            {/* Footer matching AddAssetModal */}
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={closeRequestModal}
                className="h-9 text-xs rounded-md cursor-pointer"
              >
                {REQUEST_MODAL_BUTTONS.CANCEL}
              </Button>
              <Button
                type="submit"
                disabled={reportIssueForm.formState.isSubmitting}
                className="h-9 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium px-5 rounded-md shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <AlertTriangle className="size-3.5" />
                <span>{REQUEST_MODAL_BUTTONS.SUBMIT_REPORT}</span>
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EmployeeRequestModal;
