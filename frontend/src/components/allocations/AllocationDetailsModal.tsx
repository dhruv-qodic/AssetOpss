import React, { useState } from 'react';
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
import type { Asset } from '@/types/asset';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useOptimisticAssets } from '@/context/OptimisticAssetContext';
import { usePermission } from '@/hooks/usePermission';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';
import { AssetDeviceIcon } from '@/components/assets/AssetDeviceIcon';
import { AssetStatusBadge } from '@/components/assets/AssetStatusBadge';
import { formatDate } from '@/utils/date';
import { getInitials } from '@/utils/string';
import {
  resolveAssignedEmployee,
  resolveEmployeeName,
  resolveDepartment,
  resolveEmployeeCode,
} from '@/utils/allocation';
import { copyToClipboard } from '@/utils/qrCode';
import {
  Calendar,
  Building2,
  Mail,
  Copy,
  ExternalLink,
  UserMinus,
  RefreshCw,
  MapPin,
  Hash,
  Check,
  Tag,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  ALLOCATION_DETAILS_MODAL_CONSTANTS,
  ALLOCATION_DETAILS_MODAL_CONFIG,
} from '@/components/allocations/constants/AllocationDetailsModal.constants';

/**
 * Props for AllocationDetailsModal component
 * @property {Asset | null} asset - Allocated asset entity to display or null if closed
 * @property {string} [allocationId] - Optional formatted allocation identifier
 * @property {boolean} isOpen - Whether modal dialog is currently visible
 * @property {() => void} onClose - Callback invoked to dismiss dialog
 */
export interface AllocationDetailsModalProps {
  asset: Asset | null;
  allocationId?: string;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * @description: Displays detailed modal view of an asset-employee allocation record with navigation to respective detail pages and quick actions
 * @param {AllocationDetailsModalProps} props - Component properties containing allocation item, open state, and close callback
 * @returns {JSX.Element | null} Allocation detail modal JSX
 */
export const AllocationDetailsModal: React.FC<AllocationDetailsModalProps> = ({
  asset,
  allocationId,
  isOpen,
  onClose,
}) => {
  const { t: translateEmployees } = useTranslation('employee');
  const { t: translateAssets } = useTranslation('asset');
  const navigate = useSafeNavigate();

  const [copied, setCopied] = useState(false);
  const employees = useEmployeeStore((state) => state.employees);
  const openAllocateModal = useAssetStore((state) => state.openAllocateModal);
  const { optimisticDeallocate } = useOptimisticAssets();
  const { hasPermission } = usePermission();
  const canAllocate = hasPermission(ALLOCATION_DETAILS_MODAL_CONFIG.PERMISSION_ALLOCATE);

  if (!asset) return null;

  const assignedEmp = resolveAssignedEmployee(asset, employees);
  const employeeName = resolveEmployeeName(asset, assignedEmp);
  const department = resolveDepartment(asset, assignedEmp);
  const employeeCode = resolveEmployeeCode(asset, assignedEmp);
  const allocatedDate = formatDate(
    asset.assignedTo?.assignedDate || asset.createdAt,
    ALLOCATION_DETAILS_MODAL_CONFIG.DATE_FORMAT,
  );

  const displayId =
    allocationId ||
    (asset.assetId
      ? `${ALLOCATION_DETAILS_MODAL_CONFIG.ID_PREFIX}${asset.assetId.replace(/\D/g, '')}`
      : ALLOCATION_DETAILS_MODAL_CONFIG.DEFAULT_ID);

  /**
   * @description: Copies the current allocation identifier to the user's clipboard
   * @returns {Promise<void>}
   */
  const handleCopyId = async () => {
    const success = await copyToClipboard(displayId);
    if (success) {
      setCopied(true);
      toast.success(ALLOCATION_DETAILS_MODAL_CONSTANTS.COPY_SUCCESS);
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error(ALLOCATION_DETAILS_MODAL_CONSTANTS.COPY_ERROR);
    }
  };

  /**
   * @description: Navigates to the individual asset detail page and closes modal
   * @returns {void}
   */
  const handleNavigateAsset = () => {
    onClose();
    void navigate(`${ALLOCATION_DETAILS_MODAL_CONFIG.ROUTES.ASSETS}/${asset.assetId || asset.id}`);
  };

  /**
   * @description: Navigates to the assigned employee's profile page and closes modal
   * @returns {void}
   */
  const handleNavigateEmployee = () => {
    const targetEmpId =
      assignedEmp?.employeeId ||
      assignedEmp?.id ||
      asset.assignedTo?.employeeId ||
      asset.assignedTo?.id;
    if (targetEmpId) {
      onClose();
      void navigate(`${ALLOCATION_DETAILS_MODAL_CONFIG.ROUTES.EMPLOYEES}/${targetEmpId}`);
    }
  };

  /**
   * @description: Opens the reallocation modal for the selected asset
   * @returns {void}
   */
  const handleReallocate = () => {
    onClose();
    openAllocateModal(asset);
  };

  /**
   * @description: Deallocates the asset from the employee optimistically and displays confirmation toast
   * @returns {void}
   */
  const handleDeallocate = () => {
    onClose();
    void optimisticDeallocate(asset.id, asset.assignedTo?.id);
    toast.success(ALLOCATION_DETAILS_MODAL_CONSTANTS.TOASTS.DEALLOCATED(asset.name));
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        data-testid={ALLOCATION_DETAILS_MODAL_CONFIG.TEST_ID}
        className="max-w-xl w-full p-0 overflow-hidden rounded-2xl border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl"
      >
        {/* Accent Bar */}
        <div className="h-1.5 w-full bg-primary" />

        <div className="p-5 sm:p-6 space-y-5 text-left">
          {/* Header */}
          <DialogHeader className="space-y-1.5 text-left">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-md border border-primary/20">
                  {displayId}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    void handleCopyId();
                  }}
                  className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  title={ALLOCATION_DETAILS_MODAL_CONFIG.COPY_ARIA_LABEL}
                  aria-label={ALLOCATION_DETAILS_MODAL_CONFIG.COPY_ARIA_LABEL}
                >
                  {copied ? (
                    <Check className="size-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Calendar className="size-3.5 text-slate-400 shrink-0" />
                <span>{allocatedDate}</span>
              </div>
            </div>

            <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 dark:text-white pt-1">
              {ALLOCATION_DETAILS_MODAL_CONSTANTS.TITLE}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
              {ALLOCATION_DETAILS_MODAL_CONSTANTS.SUBTITLE}
            </DialogDescription>
          </DialogHeader>

          {/* Asset Card */}
          <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {ALLOCATION_DETAILS_MODAL_CONSTANTS.SECTIONS.ASSET}
              </span>
              <button
                type="button"
                onClick={handleNavigateAsset}
                className="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{ALLOCATION_DETAILS_MODAL_CONSTANTS.BUTTONS.VIEW_ASSET}</span>
                <ExternalLink className="size-3" />
              </button>
            </div>

            <div className="flex items-start gap-3">
              <AssetDeviceIcon category={asset.category} name={asset.name} className="size-10" />
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {asset.name}
                  </h4>
                  <AssetStatusBadge status={asset.status} />
                </div>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <Hash className="size-3 text-slate-400" />
                    <span className="font-mono text-slate-700 dark:text-slate-300 font-medium">
                      {asset.assetId}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Tag className="size-3 text-slate-400" />
                    <span>
                      {translateAssets(`categories.${asset.category}`, {
                        defaultValue: asset.category,
                      })}
                    </span>
                  </div>
                  {asset.location && (
                    <div className="flex items-center gap-1.5 col-span-2">
                      <MapPin className="size-3 text-slate-400" />
                      <span>
                        {translateAssets(`locations.${asset.location}`, {
                          defaultValue: asset.location,
                        })}
                      </span>
                    </div>
                  )}
                  {asset.serialNumber && (
                    <div className="col-span-2 text-[11px] font-mono text-slate-400">
                      {ALLOCATION_DETAILS_MODAL_CONFIG.SERIAL_PREFIX}
                      {asset.serialNumber}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Employee Card */}
          <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                {ALLOCATION_DETAILS_MODAL_CONSTANTS.SECTIONS.EMPLOYEE}
              </span>
              {(assignedEmp || asset.assignedTo) && (
                <button
                  type="button"
                  onClick={handleNavigateEmployee}
                  className="text-xs font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <span>{ALLOCATION_DETAILS_MODAL_CONSTANTS.BUTTONS.VIEW_EMPLOYEE}</span>
                  <ExternalLink className="size-3" />
                </button>
              )}
            </div>

            <div className="flex items-start gap-3">
              <div className="size-10 rounded-full flex items-center justify-center text-xs font-bold shrink-0 bg-primary text-primary-foreground shadow-2xs">
                {getInitials(employeeName)}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {employeeName}
                  </h4>
                  {assignedEmp && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/60">
                      {assignedEmp.status}
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                  <div className="flex items-center gap-1.5">
                    <Hash className="size-3 text-slate-400" />
                    <span className="font-mono text-slate-700 dark:text-slate-300 font-medium">
                      {employeeCode}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Building2 className="size-3 text-slate-400" />
                    <span className="truncate">
                      {translateEmployees(`departments.${department}`, {
                        defaultValue: department,
                      })}
                    </span>
                  </div>
                  {assignedEmp?.email && (
                    <div className="flex items-center gap-1.5 col-span-2 truncate">
                      <Mail className="size-3 text-slate-400 shrink-0" />
                      <span className="truncate">{assignedEmp.email}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <DialogFooter className="p-4 sm:p-5 bg-slate-50/60 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between w-full gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-9 text-xs cursor-pointer"
          >
            {ALLOCATION_DETAILS_MODAL_CONSTANTS.BUTTONS.CLOSE}
          </Button>

          <div className="flex items-center gap-2">
            {canAllocate && asset.assignedTo && (
              <Button
                type="button"
                variant="outline"
                onClick={handleDeallocate}
                className="h-9 text-xs text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900 hover:bg-amber-50 dark:hover:bg-amber-950/40 flex items-center gap-1.5 cursor-pointer"
              >
                <UserMinus className="size-3.5" />
                <span>{ALLOCATION_DETAILS_MODAL_CONSTANTS.BUTTONS.DEALLOCATE}</span>
              </Button>
            )}

            {canAllocate && (
              <Button
                type="button"
                onClick={handleReallocate}
                className="h-9 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="size-3.5" />
                <span>{ALLOCATION_DETAILS_MODAL_CONSTANTS.BUTTONS.REALLOCATE}</span>
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AllocationDetailsModal;
