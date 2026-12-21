import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import {
  ALLOCATE_ASSET_I18N_NAMESPACES,
  ALLOCATE_ASSET_TRANSLATION_KEYS,
  ALLOCATE_ASSET_STATUSES,
  ALLOCATE_ASSET_SESSION_ACTIONS,
  ALLOCATE_ASSET_DEFAULTS,
  ALLOCATE_ASSET_REQUEST_STATUSES,
  ALLOCATE_ASSET_TITLES,
  ALLOCATE_ASSET_LABELS,
  ALLOCATE_ASSET_PLACEHOLDERS,
  ALLOCATE_ASSET_MESSAGES,
  ALLOCATE_ASSET_BUTTONS,
} from '@/components/assets/constants/AllocateAssetModel.constants';
import { AssetDeviceIcon } from '@/components/assets/AssetDeviceIcon';
import type { Employee } from '@/types/employee';
import type { AssignedEmployee } from '@/types/asset';
import { validateSessionForAction } from '@/utils/session';
import { useOptimisticAssets } from '@/context/OptimisticAssetContext';
import {
  UserPlus,
  Search,
  Check,
  Building2,
  MapPin,
  UserCheck,
  PackageCheck,
  ArrowRight,
  Loader2,
} from 'lucide-react';

/**
 * @description: Modal dialog for assigning available hardware assets to selected employees
 * @returns {JSX.Element} Allocation modal component JSX
 */
export const AllocateAssetModal: React.FC = () => {
  const { t: translateAssets } = useTranslation(ALLOCATE_ASSET_I18N_NAMESPACES.ASSET);
  const { t: translateAllocations } = useTranslation(ALLOCATE_ASSET_I18N_NAMESPACES.ALLOCATION);
  const { t: translateEmployees } = useTranslation(ALLOCATE_ASSET_I18N_NAMESPACES.EMPLOYEE);
  const isAllocateModalOpen = useAssetStore((state) => state.isAllocateModalOpen);
  const selectedAsset = useAssetStore((state) => state.selectedAsset);
  const selectedEmployeeForAllocation = useAssetStore(
    (state) => state.selectedEmployeeForAllocation,
  );
  const linkedRequestIdForAllocation = useAssetStore((state) => state.linkedRequestIdForAllocation);
  const selectedAssetIds = useAssetStore((state) => state.selectedAssetIds);
  const clearSelectedAssets = useAssetStore((state) => state.clearSelectedAssets);
  const assets = useAssetStore((state) => state.assets);
  const closeModals = useAssetStore((state) => state.closeModals);
  const { optimisticAllocate } = useOptimisticAssets();

  const employees = useEmployeeStore((state) => state.employees);
  const isEmployeesLoading = useEmployeeStore((state) => state.isLoading);
  const fetchEmployees = useEmployeeStore((state) => state.fetchEmployees);
  const fetchAssets = useAssetStore((state) => state.fetchAssets);
  const unassignAssetFromEmployee = useEmployeeStore((state) => state.unassignAssetFromEmployee);

  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [assetSearchQuery, setAssetSearchQuery] = useState('');
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [empSearchQuery, setEmpSearchQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isBulkMode = !selectedAsset && selectedAssetIds.length > 0;

  /**
   * @description: Reset local modal state, ensure selection state integrity, and close modal
   */
  const handleClose = () => {
    if (isSubmitting) return;
    setSelectedAssetId(null);
    setSelectedEmp(null);
    setAssetSearchQuery('');
    setEmpSearchQuery('');

    // Ensure store selection state does not leak partially committed / already-allocated assets
    const store = useAssetStore.getState();
    const currentAssets = store.assets;
    const currentSelectedIds = store.selectedAssetIds;
    if (currentSelectedIds.length > 0) {
      const validSelectedIds = currentSelectedIds.filter((assetId) => {
        const foundAsset = currentAssets.find((asset) => asset.id === assetId);
        return foundAsset && foundAsset.status === ALLOCATE_ASSET_STATUSES.AVAILABLE;
      });
      if (validSelectedIds.length !== currentSelectedIds.length) {
        store.setSelectedAssetIds(validSelectedIds);
      }
    }

    closeModals();
  };

  /**
   * @description: Filter all assets whose status is 'Available'
   * @returns {Asset[]} Array of available assets
   */
  const availableAssets = useMemo(() => {
    const list = assets.filter((asset) => asset.status === ALLOCATE_ASSET_STATUSES.AVAILABLE);
    // If a specific asset was passed to the modal and is not already in the available list, include it
    if (
      selectedAsset &&
      selectedAsset.status !== ALLOCATE_ASSET_STATUSES.LOST &&
      selectedAsset.status !== ALLOCATE_ASSET_STATUSES.RETIRED &&
      !list.some((asset) => asset.id === selectedAsset.id)
    ) {
      return [selectedAsset, ...list];
    }
    return list;
  }, [assets, selectedAsset]);

  // Fetch employees (and assets if needed) when modal opens so data is populated even if user hasn't visited Employees page
  useEffect(() => {
    if (!isAllocateModalOpen) return;
    if (useEmployeeStore.getState().employees.length === 0 && !useEmployeeStore.getState().isLoading) {
      void fetchEmployees();
    }
    if (useAssetStore.getState().assets.length === 0 && !useAssetStore.getState().isLoading) {
      void fetchAssets();
    }
  }, [isAllocateModalOpen, fetchEmployees, fetchAssets]);

  // Reset/Initialize state on modal open or close
  useEffect(() => {
    if (isAllocateModalOpen) {
      setIsSubmitting(false);
      setAssetSearchQuery('');
      setEmpSearchQuery('');

      if (selectedAsset) {
        setSelectedAssetId(selectedAsset.id);
      } else if (!isBulkMode && availableAssets.length > 0) {
        setSelectedAssetId(availableAssets[0].id);
      } else {
        setSelectedAssetId(null);
      }

      if (selectedEmployeeForAllocation) {
        setSelectedEmp(selectedEmployeeForAllocation);
      } else {
        setSelectedEmp(null);
      }
    } else {
      setIsSubmitting(false);
      setSelectedAssetId(null);
      setSelectedEmp(null);
      setAssetSearchQuery('');
      setEmpSearchQuery('');
    }
  }, [
    isAllocateModalOpen,
    selectedAsset,
    isBulkMode,
    availableAssets,
    selectedEmployeeForAllocation,
  ]);

  /**
   * @description: Filter available assets by search query
   * @returns {Asset[]} Array of filtered available assets
   */
  const filteredAvailableAssets = useMemo(() => {
    if (!assetSearchQuery.trim()) return availableAssets;
    const query = assetSearchQuery.toLowerCase().trim();
    return availableAssets.filter((asset) => {
      return (
        asset.name.toLowerCase().includes(query) ||
        asset.assetId.toLowerCase().includes(query) ||
        asset.category.toLowerCase().includes(query) ||
        (asset.model && asset.model.toLowerCase().includes(query)) ||
        (asset.location && asset.location.toLowerCase().includes(query)) ||
        (asset.serialNumber && asset.serialNumber.toLowerCase().includes(query))
      );
    });
  }, [availableAssets, assetSearchQuery]);

  /**
   * @description: Filter employees by search query
   * @returns {Employee[]} Array of filtered employees
   */
  const filteredEmployees = useMemo(() => {
    let list = employees;
    if (
      selectedEmployeeForAllocation &&
      !list.some(
        (employee) =>
          employee.id === selectedEmployeeForAllocation.id ||
          (employee.email &&
            employee.email.toLowerCase() === selectedEmployeeForAllocation.email.toLowerCase()),
      )
    ) {
      list = [selectedEmployeeForAllocation, ...list];
    }
    if (!empSearchQuery.trim()) return list;
    const query = empSearchQuery.toLowerCase().trim();
    return list.filter((emp) => {
      const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
      return (
        fullName.includes(query) ||
        emp.employeeId.toLowerCase().includes(query) ||
        emp.department.toLowerCase().includes(query) ||
        emp.position.toLowerCase().includes(query) ||
        emp.email.toLowerCase().includes(query)
      );
    });
  }, [employees, empSearchQuery, selectedEmployeeForAllocation]);

  /**
   * @description: Target assets to allocate: supports single asset or bulk multiple assets
   * @returns {Asset[]} Array of target assets
   */
  const targetAssets = useMemo(() => {
    if (isBulkMode) {
      return assets.filter((asset) => selectedAssetIds.includes(asset.id));
    }
    if (selectedAssetId) {
      const found =
        assets.find((asset) => asset.id === selectedAssetId) ||
        (selectedAsset?.id === selectedAssetId ? selectedAsset : undefined);
      if (found) return [found];
    }
    if (selectedAsset) {
      return [selectedAsset];
    }
    return [];
  }, [selectedAsset, isBulkMode, assets, selectedAssetIds, selectedAssetId]);

  /**
   * @description: Handle the allocation of one or more assets to an employee
   * @returns {void}
   */
  const handleAllocate = () => {
    if (targetAssets.length === 0 || !selectedEmp || isSubmitting) return;
    if (!validateSessionForAction(ALLOCATE_ASSET_SESSION_ACTIONS.ALLOCATE_ASSET)) {
      return;
    }

    setIsSubmitting(true);
    const assignedDate = new Date().toISOString().split('T')[0];
    const assignedEmployeeData: AssignedEmployee = {
      id: selectedEmp.id,
      name: `${selectedEmp.firstName} ${selectedEmp.lastName}`.trim(),
      employeeId: selectedEmp.employeeId,
      email: selectedEmp.email,
      avatar: selectedEmp.avatar,
      department: selectedEmp.department,
      position: selectedEmp.position,
      assignedDate,
    };

    const promises: Promise<boolean>[] = [];

    for (const asset of targetAssets) {
      if (asset.assignedTo?.id && asset.assignedTo.id !== selectedEmp.id) {
        unassignAssetFromEmployee(asset.assignedTo.id, asset.id);
      }
      promises.push(optimisticAllocate(asset.id, assignedEmployeeData));
    }

    // Automatically resolve the linked request ticket (or matching pending request for this employee/asset)
    const adminUser = useAuthStore.getState().user;
    const adminActor = {
      name: adminUser?.name
        ? `${adminUser.name} (${adminUser.role})`
        : ALLOCATE_ASSET_DEFAULTS.ADMIN_ACTOR_NAME,
      id: adminUser?.id,
    };

    const requests = useEmployeePortalStore.getState().requests;
    const targetRequestId = linkedRequestIdForAllocation;
    const matchingRequest = requests.find((record) => {
      if (targetRequestId) {
        return record.id === targetRequestId || record.requestId === targetRequestId;
      }
      const isEmployeeMatch =
        (selectedEmp.email &&
          record.employeeEmail.toLowerCase() === selectedEmp.email.toLowerCase()) ||
        (selectedEmp.employeeId &&
          record.employeeId.toLowerCase() === selectedEmp.employeeId.toLowerCase());
      const isAssetMatch = targetAssets.some((targetAsset) => {
        if (record.assetId) {
          const cleanReqAssetId = record.assetId.trim().toLowerCase();
          return (
            targetAsset.id.toLowerCase() === cleanReqAssetId ||
            targetAsset.assetId.toLowerCase() === cleanReqAssetId
          );
        }
        if (record.assetName) {
          return targetAsset.name.toLowerCase().includes(record.assetName.toLowerCase());
        }
        return false;
      });
      const isOpen =
        record.status !== ALLOCATE_ASSET_REQUEST_STATUSES.RESOLVED &&
        record.status !== ALLOCATE_ASSET_REQUEST_STATUSES.REJECTED &&
        record.status !== ALLOCATE_ASSET_REQUEST_STATUSES.COMPLETED;
      return isEmployeeMatch && isAssetMatch && isOpen;
    });

    if (matchingRequest) {
      const assetLabel = targetAssets.map((asset) => asset.name).join(', ');
      useEmployeePortalStore
        .getState()
        .markAsResolved(
          matchingRequest.id,
          adminActor,
          ALLOCATE_ASSET_MESSAGES.REQUISITION_RESOLVED_NOTE(
            assetLabel,
            `${selectedEmp.firstName} ${selectedEmp.lastName}`,
          ),
        );
    }

    if (targetAssets.length === 1) {
      toast.success(
        translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.TOAST_ALLOCATED, {
          assetName: targetAssets[0].name,
          employeeName: `${selectedEmp.firstName} ${selectedEmp.lastName}`,
          defaultValue: ALLOCATE_ASSET_MESSAGES.ALLOCATE_SUCCESS(
            targetAssets[0].name,
            `${selectedEmp.firstName} ${selectedEmp.lastName}`,
          ),
        }),
      );
    } else {
      toast.success(
        ALLOCATE_ASSET_MESSAGES.BULK_ALLOCATE_SUCCESS(
          targetAssets.length,
          `${selectedEmp.firstName} ${selectedEmp.lastName}`,
        ),
      );
    }

    if (isBulkMode) {
      clearSelectedAssets();
    }
    closeModals();

    void Promise.allSettled(promises)
      .then((results) => {
        const anyFailed = results.some(
          (result) => result.status === ALLOCATE_ASSET_STATUSES.REJECTED || !result.value,
        );
        if (anyFailed && isBulkMode) {
          // If any allocations failed, reconcile selection state with assets that are still available
          const store = useAssetStore.getState();
          const currentAssets = store.assets;
          const currentSelectedIds = store.selectedAssetIds;
          const validSelectedIds = currentSelectedIds.filter((assetId) => {
            const foundAsset = currentAssets.find((asset) => asset.id === assetId);
            return foundAsset && foundAsset.status === ALLOCATE_ASSET_STATUSES.AVAILABLE;
          });
          store.setSelectedAssetIds(validSelectedIds);
        }
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  return (
    <Dialog
      open={isAllocateModalOpen}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) {
          handleClose();
        }
      }}
      closeOnEscape={!isSubmitting}
    >
      <DialogContent
        onClose={isSubmitting ? undefined : handleClose}
        closeOnEscape={!isSubmitting}
        className="max-w-4xl lg:max-w-5xl w-full max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 border border-emerald-100 dark:border-emerald-900/50 shadow-2xs">
              <UserPlus className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white">
                {translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.TITLE, {
                  defaultValue: ALLOCATE_ASSET_TITLES.MODAL_TITLE,
                })}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.SUBTITLE, {
                  defaultValue: ALLOCATE_ASSET_TITLES.MODAL_DESCRIPTION,
                })}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-2 text-left">
          {/* Side-by-Side 2-Column Grid with Center Divider */}
          <div className="flex flex-col md:flex-row gap-6 items-stretch">
            {/* Left Column: Available Assets List or Bulk Selected Assets */}
            <div className="flex-1 min-w-0 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <PackageCheck className="size-3.5 text-primary" />
                  <span>
                    {isBulkMode
                      ? ALLOCATE_ASSET_LABELS.SELECTED_ASSETS
                      : translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.SELECT_ASSET_LABEL, {
                          defaultValue: ALLOCATE_ASSET_LABELS.AVAILABLE_ASSETS,
                        })}
                  </span>
                  <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  {isBulkMode ? targetAssets.length : availableAssets.length}{' '}
                  {isBulkMode
                    ? ALLOCATE_ASSET_LABELS.SELECTED_SUFFIX
                    : translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.AVAILABLE_SUFFIX, {
                        defaultValue: ALLOCATE_ASSET_LABELS.AVAILABLE_SUFFIX,
                      })}
                </span>
              </div>

              {isBulkMode ? (
                <div
                  role="listbox"
                  aria-label={ALLOCATE_ASSET_LABELS.SELECTED_ASSETS}
                  className="space-y-2 max-h-72 overflow-y-auto p-2"
                >
                  {targetAssets.map((asset) => (
                    <div
                      key={asset.id}
                      className="p-3 rounded-xl border border-primary bg-indigo-50/70 dark:bg-indigo-950/50 shadow-2xs ring-1 ring-primary flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <AssetDeviceIcon category={asset.category} name={asset.name} />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                              {asset.name}
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                              {asset.assetId}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate flex items-center gap-1.5 mt-0.5">
                            <span>
                              {translateAssets(
                                `${ALLOCATE_ASSET_TRANSLATION_KEYS.CATEGORY_PREFIX}${asset.category}`,
                                {
                                  defaultValue: asset.category,
                                },
                              )}
                            </span>
                            {asset.location && (
                              <>
                                <span>•</span>
                                <span className="flex items-center gap-0.5">
                                  <MapPin className="size-3 text-slate-400" />
                                  {translateAssets(
                                    `${ALLOCATE_ASSET_TRANSLATION_KEYS.LOCATION_PREFIX}${asset.location}`,
                                    {
                                      defaultValue: asset.location,
                                    },
                                  )}
                                </span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          {translateAssets(
                            `${ALLOCATE_ASSET_TRANSLATION_KEYS.STATUS_PREFIX}${asset.status}`,
                            {
                              defaultValue: asset.status,
                            },
                          )}
                        </span>
                        <div className="size-5 rounded-full bg-primary border border-primary text-white flex items-center justify-center">
                          <Check className="size-3 stroke-[3]" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  {/* Asset Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                    <Input
                      value={assetSearchQuery}
                      onChange={(event) => setAssetSearchQuery(event.target.value)}
                      placeholder={translateAssets(
                        ALLOCATE_ASSET_TRANSLATION_KEYS.SELECT_ASSET_PLACEHOLDER,
                        {
                          defaultValue: ALLOCATE_ASSET_PLACEHOLDERS.SEARCH_ASSETS,
                        },
                      )}
                      className="pl-9 h-9 text-xs sm:text-sm rounded-xl bg-white dark:bg-slate-900"
                    />
                  </div>

                  {/* Available Assets Scrollable List */}
                  <div
                    role="listbox"
                    aria-label={translateAssets(
                      ALLOCATE_ASSET_TRANSLATION_KEYS.SELECT_ASSET_LABEL,
                      {
                        defaultValue: ALLOCATE_ASSET_LABELS.AVAILABLE_ASSETS,
                      },
                    )}
                    className="space-y-2 max-h-72 overflow-y-auto p-2"
                  >
                    {filteredAvailableAssets.length > 0 ? (
                      filteredAvailableAssets.map((asset) => {
                        const isSelected = selectedAssetId === asset.id;
                        return (
                          <div
                            key={asset.id}
                            role="option"
                            aria-selected={isSelected}
                            tabIndex={0}
                            onClick={() => setSelectedAssetId(asset.id)}
                            onKeyDown={(event) => {
                              if (event.key === 'Enter' || event.key === ' ') {
                                event.preventDefault();
                                setSelectedAssetId(asset.id);
                              }
                            }}
                            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                              isSelected
                                ? 'border-primary bg-indigo-50/70 dark:bg-indigo-950/50 shadow-2xs ring-1 ring-primary'
                                : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <AssetDeviceIcon category={asset.category} name={asset.name} />
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                                    {asset.name}
                                  </span>
                                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                                    {asset.assetId}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium truncate flex items-center gap-1.5 mt-0.5">
                                  <span>
                                    {translateAssets(
                                      `${ALLOCATE_ASSET_TRANSLATION_KEYS.CATEGORY_PREFIX}${asset.category}`,
                                      {
                                        defaultValue: asset.category,
                                      },
                                    )}
                                  </span>
                                  {asset.location && (
                                    <>
                                      <span>•</span>
                                      <span className="flex items-center gap-0.5">
                                        <MapPin className="size-3 text-slate-400" />
                                        {translateAssets(
                                          `${ALLOCATE_ASSET_TRANSLATION_KEYS.LOCATION_PREFIX}${asset.location}`,
                                          {
                                            defaultValue: asset.location,
                                          },
                                        )}
                                      </span>
                                    </>
                                  )}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                                {translateAssets(
                                  `${ALLOCATE_ASSET_TRANSLATION_KEYS.STATUS_PREFIX}${asset.status}`,
                                  {
                                    defaultValue: asset.status,
                                  },
                                )}
                              </span>
                              <div
                                className={`size-5 rounded-full border flex items-center justify-center transition-colors ${
                                  isSelected
                                    ? 'bg-primary border-primary text-white'
                                    : 'border-slate-300 dark:border-slate-700 bg-transparent'
                                }`}
                              >
                                {isSelected && <Check className="size-3 stroke-[3]" />}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                        {availableAssets.length === 0
                          ? translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.NO_AVAILABLE_ASSETS, {
                              defaultValue: ALLOCATE_ASSET_MESSAGES.NO_AVAILABLE_ASSETS,
                            })
                          : translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.NO_MATCHING_ASSETS, {
                              defaultValue: ALLOCATE_ASSET_MESSAGES.NO_MATCHING_ASSETS,
                            })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            {/* Vertical Center Divider */}
            <div className="hidden md:block w-px bg-slate-200/90 dark:bg-slate-800 self-stretch shrink-0" />

            {/* Right Column: Employees List */}
            <div className="flex-1 min-w-0 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <UserCheck className="size-3.5 text-primary" />
                  <span>
                    {translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.SELECT_EMPLOYEE_LABEL, {
                      defaultValue: ALLOCATE_ASSET_LABELS.EMPLOYEES,
                    })}
                  </span>
                  <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  {employees.length}{' '}
                  {translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.PERSONNEL_SUFFIX, {
                    defaultValue: ALLOCATE_ASSET_LABELS.PERSONNEL_SUFFIX,
                  })}
                </span>
              </div>

              {/* Employee Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                <Input
                  value={empSearchQuery}
                  onChange={(event) => setEmpSearchQuery(event.target.value)}
                  placeholder={translateAssets(
                    ALLOCATE_ASSET_TRANSLATION_KEYS.SELECT_EMPLOYEE_PLACEHOLDER,
                    {
                      defaultValue: ALLOCATE_ASSET_PLACEHOLDERS.SEARCH_EMPLOYEES,
                    },
                  )}
                  className="pl-9 h-9 text-xs sm:text-sm rounded-xl bg-white dark:bg-slate-900"
                />
              </div>

              {/* Employee Scrollable List */}
              <div
                role="listbox"
                aria-label={translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.SELECT_EMPLOYEE_LABEL, {
                  defaultValue: ALLOCATE_ASSET_LABELS.EMPLOYEES,
                })}
                className="space-y-2 max-h-72 overflow-y-auto p-2"
              >
                {filteredEmployees.length > 0 ? (
                  filteredEmployees.map((emp) => {
                    const isSelected = selectedEmp?.id === emp.id;
                    const fullName = `${emp.firstName} ${emp.lastName}`.trim();
                    return (
                      <div
                        key={emp.id}
                        role="option"
                        aria-selected={isSelected}
                        tabIndex={0}
                        onClick={() => setSelectedEmp(emp)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            setSelectedEmp(emp);
                          }
                        }}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none ${
                          isSelected
                            ? 'border-primary bg-indigo-50/70 dark:bg-indigo-950/50 shadow-2xs ring-1 ring-primary'
                            : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="size-9 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0 select-none">
                            {emp.firstName.trim().charAt(0).toUpperCase() ||
                              fullName.trim().charAt(0).toUpperCase() ||
                              ALLOCATE_ASSET_DEFAULTS.AVATAR_INITIAL}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {fullName}
                              </p>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                                {emp.employeeId}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {emp.position} • <Building2 className="inline size-3 mb-0.5" />{' '}
                              {translateEmployees(
                                `${ALLOCATE_ASSET_TRANSLATION_KEYS.DEPARTMENT_PREFIX}${emp.department}`,
                                {
                                  defaultValue: emp.department,
                                },
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] text-slate-400 flex items-center gap-1">
                            <MapPin className="size-3" />
                            {translateAssets(
                              `${ALLOCATE_ASSET_TRANSLATION_KEYS.LOCATION_PREFIX}${emp.location}`,
                              {
                                defaultValue: emp.location,
                              },
                            )}
                          </span>
                          <div
                            className={`size-5 rounded-full border flex items-center justify-center transition-colors ${
                              isSelected
                                ? 'bg-primary border-primary text-white'
                                : 'border-slate-300 dark:border-slate-700 bg-transparent'
                            }`}
                          >
                            {isSelected && <Check className="size-3 stroke-[3]" />}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : isEmployeesLoading ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center gap-2">
                    <Loader2 className="size-4 animate-spin text-primary" />
                    <span>Loading employees...</span>
                  </div>
                ) : (
                  <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                    {translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.NO_MATCHING_EMPLOYEES, {
                      defaultValue: ALLOCATE_ASSET_MESSAGES.NO_MATCHING_EMPLOYEES,
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Allocation Preview Banner */}
          {targetAssets.length > 0 && selectedEmp && (
            <div className="p-3 bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900/50 rounded-xl flex items-center justify-between text-xs animate-in fade-in duration-200">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-slate-500 dark:text-slate-400">
                  {translateAllocations(ALLOCATE_ASSET_TRANSLATION_KEYS.ALLOCATING_PREFIX, {
                    defaultValue: ALLOCATE_ASSET_LABELS.ALLOCATING_PREFIX,
                  })}
                </span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {targetAssets.length === 1
                    ? targetAssets[0].name
                    : ALLOCATE_ASSET_LABELS.ASSETS_COUNT(targetAssets.length)}
                </span>
                {targetAssets.length === 1 && (
                  <span className="font-mono text-[10px] text-slate-500">
                    ({targetAssets[0].assetId})
                  </span>
                )}
                <ArrowRight className="size-3 text-indigo-500 shrink-0" />
                <span className="font-semibold text-primary dark:text-indigo-300 truncate">
                  {selectedEmp.firstName} {selectedEmp.lastName}
                </span>
                <span className="text-slate-400">({selectedEmp.department})</span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 shrink-0">
                {translateAllocations(ALLOCATE_ASSET_TRANSLATION_KEYS.READY_TO_ALLOCATE, {
                  defaultValue: ALLOCATE_ASSET_LABELS.READY_TO_ALLOCATE,
                })}
              </span>
            </div>
          )}
        </div>

        <DialogFooter className="pt-3">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={isSubmitting}
            className="h-9 text-xs rounded-md"
          >
            {translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.CANCEL_BUTTON, {
              defaultValue: ALLOCATE_ASSET_BUTTONS.CANCEL,
            })}
          </Button>
          <Button
            type="button"
            onClick={handleAllocate}
            disabled={isSubmitting || targetAssets.length === 0 || !selectedEmp}
            className="h-9 bg-primary hover:bg-primary text-white text-xs font-medium px-5 rounded-md shadow-xs cursor-pointer disabled:opacity-50 flex items-center gap-2"
          >
            {isSubmitting && <Loader2 className="size-3.5 animate-spin" />}
            {isSubmitting
              ? targetAssets.length > 1
                ? ALLOCATE_ASSET_BUTTONS.ALLOCATING_BULK
                : ALLOCATE_ASSET_BUTTONS.ALLOCATING_SINGLE
              : targetAssets.length > 1
                ? ALLOCATE_ASSET_BUTTONS.ALLOCATE_BULK(targetAssets.length)
                : translateAssets(ALLOCATE_ASSET_TRANSLATION_KEYS.SUBMIT_BUTTON, {
                    defaultValue: ALLOCATE_ASSET_BUTTONS.ALLOCATE,
                  })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AllocateAssetModal;
