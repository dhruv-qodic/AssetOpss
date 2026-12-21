import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  RotateCcw,
  AlertCircle,
  Laptop,
  Smartphone,
  Monitor,
  HardDrive,
  Keyboard,
  Box,
  Hash,
  Calendar,
} from 'lucide-react';
import type { Asset } from '@/types/asset';
import { formatDate } from '@/utils/date';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useActivityStore } from '@/store/useActivityStore';
import { toast } from 'sonner';
import { EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS } from '@/components/employee/constants/EmployeeReturnAssetModal.constants';
import { EMPLOYEE_ASSET_CATEGORIES } from '@/components/employee/constants/employee.constants';

/**
 * Props for EmployeeReturnAssetModal component
 * @property {Asset | null} asset - Hardware asset record targeted for return
 * @property {boolean} isOpen - Whether return modal dialog is open
 * @property {() => void} onClose - Callback invoked to close return dialog
 * @property {() => void} [onSuccess] - Optional callback invoked after successful return
 */
export interface EmployeeReturnAssetModalProps {
  asset: Asset | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

/**
 * @description: Resolves icon component based on hardware device category
 * @param {string} category - Asset category string
 * @returns {React.ElementType} Lucide icon component
 */
const getCategoryIcon = (category: string) => {
  switch (category) {
    case EMPLOYEE_ASSET_CATEGORIES.LAPTOP:
      return Laptop;
    case EMPLOYEE_ASSET_CATEGORIES.MOBILE:
      return Smartphone;
    case EMPLOYEE_ASSET_CATEGORIES.MONITOR:
      return Monitor;
    case EMPLOYEE_ASSET_CATEGORIES.DESKTOP:
      return HardDrive;
    case EMPLOYEE_ASSET_CATEGORIES.ACCESSORIES:
      return Keyboard;
    default:
      return Box;
  }
};

/**
 * @description: Confirmation dialog for employees returning allocated company equipment.
 * Once confirmed, updates the asset status to 'Available', clears assignment, and returns it to the general asset pool.
 */
export const EmployeeReturnAssetModal: React.FC<EmployeeReturnAssetModalProps> = ({
  asset,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const user = useAuthStore((state) => state.user);

  if (!asset || !isOpen) return null;

  const Icon = getCategoryIcon(asset.category);

  const handleConfirmReturn = () => {
    setIsSubmitting(true);
    try {
      // 1. Deallocate asset in useAssetStore (updates status to 'Available' and clears assignedTo)
      const success = useAssetStore.getState().deallocateAsset(asset.id);

      if (!success) {
        toast.error(EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.TOAST_ERROR_SESSION);
        setIsSubmitting(false);
        return;
      }

      // 2. Unassign from useEmployeeStore
      if (user) {
        useEmployeeStore.getState().unassignAssetFromEmployee(user.id, asset.id);
        useEmployeeStore.getState().unassignAssetFromEmployee(user.id, asset.assetId);
        if (user.employeeId) {
          useEmployeeStore.getState().unassignAssetFromEmployee(user.employeeId, asset.id);
          useEmployeeStore.getState().unassignAssetFromEmployee(user.employeeId, asset.assetId);
        }
      }

      // 3. Log activity in useActivityStore
      useActivityStore.getState().logActivity({
        type: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.TYPE,
        category: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.CATEGORY,
        actionType: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.ACTION_TYPE,
        action: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.ACTION,
        title: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.TITLE(asset.name),
        description: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.DESCRIPTION(
          user?.name || EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.DEFAULT_STAFF,
          asset.assetId,
        ),
        entityName: `${asset.name} (${asset.assetId})`,
        entityId: asset.assetId,
        entityType: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.ENTITY_TYPE,
        actor: {
          name: user?.name || EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.DEFAULT_EMPLOYEE,
          email: user?.email || EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.DEFAULT_EMAIL,
          role: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.ACTOR_ROLE,
          avatarInitials: user?.name
            ? user.name.slice(0, 2).toUpperCase()
            : EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.DEFAULT_INITIALS,
        },
        department: user?.department || asset.location,
        location: asset.location,
        statusBadge: {
          label: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.BADGE,
          variant: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.STATUS_BADGE_VARIANT,
        },
        badge: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.BADGE,
        badgeClass: EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.ACTIVITY.BADGE_CLASS,
        isUnread: true,
        metadata: {
          assetId: asset.assetId,
          employeeId: user?.employeeId || user?.id || '',
          employeeEmail: user?.email || '',
          serialNumber: asset.serialNumber,
        },
      });

      toast.success(EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.TOAST_SUCCESS(asset.name, asset.assetId));

      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Failed to return asset:', error);
      toast.error(EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.TOAST_ERROR_UNEXPECTED);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && !isSubmitting && onClose()}>
      <DialogContent className="sm:max-w-[500px] p-6 text-left rounded-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary">
              <RotateCcw className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-base sm:text-lg font-bold text-foreground">
                {EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.TITLE}
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground mt-0.5">
                {EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.SUBTITLE}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Asset Details Preview */}
        <div className="space-y-3 pt-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-primary dark:text-primary">
                <Icon className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-foreground truncate text-xs sm:text-sm">
                  {asset.name}
                </h4>
                <p className="text-[11px] text-muted-foreground truncate">{asset.model}</p>
              </div>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-foreground">
                {asset.assetId}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[11px] text-muted-foreground">
              {asset.serialNumber && (
                <div className="flex items-center gap-1.5 truncate">
                  <Hash className="size-3 text-slate-400" />
                  <span className="font-mono truncate">{asset.serialNumber}</span>
                </div>
              )}
              {asset.assignedTo?.assignedDate && (
                <div className="flex items-center gap-1.5 justify-end truncate">
                  <Calendar className="size-3 text-slate-400" />
                  <span className="truncate">{formatDate(asset.assignedTo.assignedDate)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Warning / Informational Callout */}
          <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/60 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="size-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold text-[11px]">
                {EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.NOTICE_TITLE}
              </p>
              <p className="text-[11px] leading-relaxed text-amber-700 dark:text-amber-300/90">
                Once returned, this device will no longer be assigned to your profile. Its status
                will automatically update to <strong>Available</strong> in the system so that Admins
                and Managers can allocate it to other employees.
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="pt-4 flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
            className="text-xs h-9 px-4 cursor-pointer"
          >
            {EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.CANCEL_BUTTON}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handleConfirmReturn}
            disabled={isSubmitting}
            className="text-xs h-9 px-4 bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-1.5 cursor-pointer shadow-xs font-semibold"
          >
            <RotateCcw className="size-3.5" />
            <span>
              {isSubmitting
                ? EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.SUBMITTING_BUTTON
                : EMPLOYEE_RETURN_ASSET_MODAL_CONSTANTS.CONFIRM_BUTTON}
            </span>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
