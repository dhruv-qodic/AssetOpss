import React from 'react';
import { X, UserPlus, UserMinus, Trash2, CheckSquare, RefreshCw, Archive } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { toast } from 'sonner';
import { validateSessionForAction } from '@/utils/session';
import { usePermission } from '@/hooks/usePermission';
import { useOptimisticAssets } from '@/context/OptimisticAssetContext';
import { useAssetStore } from '@/store/useAssetStore';
import { ASSET_STATUS_CONFIG } from '@/constant/asset.constants';
import { cn } from '@/lib/utils';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import {
  ASSET_BULK_ACTION_MESSAGES,
  BULK_STATUS_OPTIONS,
  ASSET_BULK_ROLES,
  ASSET_BULK_PERMISSIONS,
} from '@/components/assets/constants/AssetBulkActionBar.constants';
import type { Asset, AssetStatus } from '@/types/asset';

/**
 * Props for AssetBulkActionBar component
 * @property {number} selectedCount - Count of currently selected assets
 * @property {() => void} onClearSelection - Callback invoked to clear current selection
 * @property {Asset[]} [selectedAssets] - Array of selected asset objects
 * @property {() => void} [onBulkAllocate] - Callback for bulk allocation action
 * @property {() => void | Promise<void>} [onBulkDeallocate] - Callback for bulk deallocation action
 * @property {() => void | Promise<void>} [onBulkRetire] - Callback for bulk retire action
 * @property {() => void | Promise<void>} [onBulkDelete] - Callback for bulk deletion action
 * @property {(status: AssetStatus) => void | Promise<void>} [onBulkStatusChange] - Callback for changing status of multiple assets
 */
export interface AssetBulkActionBarProps {
  selectedCount: number;
  onClearSelection: () => void;
  selectedAssets?: Asset[];
  onBulkAllocate?: () => void;
  onBulkDeallocate?: () => void | Promise<void>;
  onBulkRetire?: () => void | Promise<void>;
  onBulkDelete?: () => void | Promise<void>;
  onBulkStatusChange?: (status: AssetStatus) => void | Promise<void>;
}

/**
 * @description: Bulk action tab displayed when one or more assets are selected in the Asset Table
 * @param {AssetBulkActionBarProps} props - Component properties containing selectedCount, onClearSelection callback, and optional actions
 * @returns {JSX.Element | null} Bulk action tab JSX
 */
export const AssetBulkActionBar: React.FC<AssetBulkActionBarProps> = ({
  selectedCount,
  onClearSelection,
  selectedAssets = [],
  onBulkAllocate,
  onBulkDeallocate,
  onBulkRetire,
  onBulkDelete,
  onBulkStatusChange,
}) => {
  const { t: translateAssets } = useTranslation('asset');

  const { userRole, hasPermission } = usePermission();
  const canChangeStatus =
    (userRole === ASSET_BULK_ROLES.ADMIN || userRole === ASSET_BULK_ROLES.MANAGER) &&
    hasPermission(ASSET_BULK_PERMISSIONS.EDIT_ASSET);
  const canRetire =
    (userRole === ASSET_BULK_ROLES.ADMIN || userRole === ASSET_BULK_ROLES.MANAGER) &&
    hasPermission(ASSET_BULK_PERMISSIONS.EDIT_ASSET);
  const canDelete =
    userRole === ASSET_BULK_ROLES.ADMIN && hasPermission(ASSET_BULK_PERMISSIONS.DELETE_ASSET);

  const {
    optimisticBulkUpdateStatus,
    optimisticBulkDeallocate,
    optimisticBulkRetire,
    optimisticBulkDelete,
  } = useOptimisticAssets();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  const openAllocateModal = useAssetStore((state) => state.openAllocateModal);

  if (selectedCount <= 0) {
    return null;
  }

  const handleAllocate = () => {
    const storeAssets = useAssetStore.getState().assets;
    const storeSelectedIds = useAssetStore.getState().selectedAssetIds;
    const targetAssets =
      selectedAssets.length > 0
        ? selectedAssets
        : storeAssets.filter((asset) => storeSelectedIds.includes(asset.id));

    const hasUnavailable = targetAssets.some((asset) => asset.status !== 'Available');
    if (hasUnavailable) {
      const errorMessage =
        targetAssets.length > 1
          ? translateAssets('bulkActions.allocateStatusErrorPlural', {
              defaultValue: ASSET_BULK_ACTION_MESSAGES.ALLOCATE_STATUS_ERROR_PLURAL,
            })
          : translateAssets('bulkActions.allocateStatusError', {
              defaultValue: ASSET_BULK_ACTION_MESSAGES.ALLOCATE_STATUS_ERROR,
            });
      toast.error(errorMessage);
      return;
    }

    if (onBulkAllocate) {
      onBulkAllocate();
    } else {
      openAllocateModal();
    }
  };

  /**
   * @description: Deallocates all selected assets in bulk if and only if all are currently Allocated
   */
  const handleDeallocate = async () => {
    const storeAssets = useAssetStore.getState().assets;
    const storeSelectedIds = useAssetStore.getState().selectedAssetIds;
    const targetAssets =
      selectedAssets.length > 0
        ? selectedAssets
        : storeAssets.filter((asset) => storeSelectedIds.includes(asset.id));

    const hasNonAllocated = targetAssets.some((asset) => asset.status !== 'Allocated');
    if (hasNonAllocated) {
      const errorMessage =
        targetAssets.length > 1
          ? translateAssets('bulkActions.deallocateStatusErrorPlural', {
              defaultValue: ASSET_BULK_ACTION_MESSAGES.DEALLOCATE_STATUS_ERROR_PLURAL,
            })
          : translateAssets('bulkActions.deallocateStatusError', {
              defaultValue: ASSET_BULK_ACTION_MESSAGES.DEALLOCATE_STATUS_ERROR,
            });
      toast.error(errorMessage);
      return;
    }

    if (!validateSessionForAction('bulk_deallocate_assets')) {
      return;
    }

    const count = targetAssets.length;
    if (count === 0) {
      return;
    }

    if (onBulkDeallocate) {
      try {
        await onBulkDeallocate();
        toast.success(ASSET_BULK_ACTION_MESSAGES.DEALLOCATE_SUCCESS(count));
        onClearSelection();
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : ASSET_BULK_ACTION_MESSAGES.DEALLOCATE_FAILED;
        toast.error(msg);
      }
      return;
    }

    const targetIds = targetAssets.map((asset) => asset.id);
    try {
      const success = await optimisticBulkDeallocate(targetIds);
      if (success) {
        toast.success(ASSET_BULK_ACTION_MESSAGES.DEALLOCATE_SUCCESS(targetIds.length));
        onClearSelection();
      } else {
        toast.error(ASSET_BULK_ACTION_MESSAGES.DEALLOCATE_FAILED);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : ASSET_BULK_ACTION_MESSAGES.DEALLOCATE_FAILED;
      toast.error(msg);
    }
  };

  const handleBulkDelete = () => {
    if (!canDelete) {
      toast.error(ASSET_BULK_ACTION_MESSAGES.NO_DELETE_PERMISSION);
      return;
    }

    if (!validateSessionForAction('bulk_delete_assets')) {
      return;
    }

    setIsDeleteDialogOpen(true);
  };

  /**
   * @description: Permanently deletes all selected assets in bulk after user confirmation
   */
  const handleConfirmBulkDelete = async () => {
    if (!canDelete) {
      toast.error(ASSET_BULK_ACTION_MESSAGES.NO_DELETE_PERMISSION);
      setIsDeleteDialogOpen(false);
      return;
    }

    if (!validateSessionForAction('bulk_delete_assets')) {
      setIsDeleteDialogOpen(false);
      return;
    }

    const count = selectedCount || selectedAssets.length;
    setIsDeleting(true);

    try {
      if (onBulkDelete) {
        await onBulkDelete();
        toast.success(ASSET_BULK_ACTION_MESSAGES.DELETE_SUCCESS(count));
        onClearSelection();
        setIsDeleteDialogOpen(false);
        return;
      }

      const targetIds =
        selectedAssets.length > 0
          ? selectedAssets.map((asset) => asset.id)
          : useAssetStore.getState().selectedAssetIds;

      if (targetIds.length === 0) {
        toast.info('No assets selected to delete.');
        setIsDeleteDialogOpen(false);
        return;
      }

      const success = await optimisticBulkDelete(targetIds);
      if (success) {
        toast.success(ASSET_BULK_ACTION_MESSAGES.DELETE_SUCCESS(targetIds.length));
        onClearSelection();
        setIsDeleteDialogOpen(false);
      } else {
        toast.error(ASSET_BULK_ACTION_MESSAGES.DELETE_FAILED);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : ASSET_BULK_ACTION_MESSAGES.DELETE_FAILED;
      toast.error(msg);
    } finally {
      setIsDeleting(false);
    }
  };

  /**
   * @description: Updates the status of all selected assets in bulk
   * @param {AssetStatus} newStatus - The target status to apply
   */
  const handleStatusChange = async (newStatus: AssetStatus) => {
    if (!canChangeStatus) {
      toast.error(ASSET_BULK_ACTION_MESSAGES.NO_PERMISSION);
      return;
    }

    if (!validateSessionForAction('bulk_status_change')) {
      return;
    }

    const count = selectedCount || selectedAssets.length;

    if (onBulkStatusChange) {
      try {
        await onBulkStatusChange(newStatus);
        toast.success(ASSET_BULK_ACTION_MESSAGES.STATUS_UPDATE_SUCCESS(count, newStatus));
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : ASSET_BULK_ACTION_MESSAGES.STATUS_UPDATE_FAILED;
        toast.error(msg);
      }
      return;
    }

    const targetIds =
      selectedAssets.length > 0
        ? selectedAssets.map((asset) => asset.id)
        : useAssetStore.getState().selectedAssetIds;

    if (targetIds.length === 0) {
      toast.info('No assets selected to update.');
      return;
    }

    try {
      const success = await optimisticBulkUpdateStatus(targetIds, newStatus);
      if (success) {
        toast.success(
          ASSET_BULK_ACTION_MESSAGES.STATUS_UPDATE_SUCCESS(targetIds.length, newStatus),
        );
      } else {
        toast.error(ASSET_BULK_ACTION_MESSAGES.STATUS_UPDATE_FAILED);
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : ASSET_BULK_ACTION_MESSAGES.STATUS_UPDATE_FAILED;
      toast.error(msg);
    }
  };

  /**
   * @description: Retires all selected assets in bulk, clearing assignments
   */
  const handleRetire = async () => {
    if (!canRetire) {
      toast.error(ASSET_BULK_ACTION_MESSAGES.NO_RETIRE_PERMISSION);
      return;
    }

    if (!validateSessionForAction('bulk_retire_assets')) {
      return;
    }

    const count = selectedCount || selectedAssets.length;

    if (onBulkRetire) {
      try {
        await onBulkRetire();
        toast.success(ASSET_BULK_ACTION_MESSAGES.RETIRE_SUCCESS(count));
        onClearSelection();
      } catch (err) {
        const msg = err instanceof Error ? err.message : ASSET_BULK_ACTION_MESSAGES.RETIRE_FAILED;
        toast.error(msg);
      }
      return;
    }

    const targetIds =
      selectedAssets.length > 0
        ? selectedAssets.map((asset) => asset.id)
        : useAssetStore.getState().selectedAssetIds;

    if (targetIds.length === 0) {
      toast.info('No assets selected to retire.');
      return;
    }

    try {
      const success = await optimisticBulkRetire(targetIds);
      if (success) {
        toast.success(ASSET_BULK_ACTION_MESSAGES.RETIRE_SUCCESS(targetIds.length));
        onClearSelection();
      } else {
        toast.error(ASSET_BULK_ACTION_MESSAGES.RETIRE_FAILED);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : ASSET_BULK_ACTION_MESSAGES.RETIRE_FAILED;
      toast.error(msg);
    }
  };

  const selectedCountLabel =
    selectedCount === 1
      ? translateAssets('bulkActions.selectedCount', {
          defaultValue: ASSET_BULK_ACTION_MESSAGES.SELECTED_COUNT_SINGULAR,
          count: 1,
        })
      : translateAssets('bulkActions.selectedCount_plural', {
          defaultValue: ASSET_BULK_ACTION_MESSAGES.SELECTED_COUNT_PLURAL(selectedCount),
          count: selectedCount,
        });

  return (
    <>
      <div
        role="region"
        aria-label="Bulk actions"
        data-testid="asset-bulk-action-bar"
        className="sticky top-4 z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-rose-50/95 dark:bg-rose-950/70 border border-rose-200/90 dark:border-rose-900/80 rounded-xl shadow-md backdrop-blur-md transition-all animate-in fade-in slide-in-from-top-2"
      >
        {/* Left: Selected Assets Count Indicator */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center justify-center size-6 rounded-md bg-rose-600 text-white font-bold text-xs shrink-0 shadow-2xs">
            {selectedCount}
          </div>
          <span
            className="text-xs sm:text-sm font-semibold text-rose-950 dark:text-rose-100 flex items-center gap-1.5"
            data-testid="selected-assets-count"
          >
            <CheckSquare className="size-4 text-rose-600 dark:text-rose-400" />
            <span>{selectedCountLabel}</span>
          </span>
        </div>

        {/* Right: Selected Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {canChangeStatus && (
            <div className="w-[145px] sm:w-[155px] shrink-0">
              <Select
                data-testid="bulk-change-status-btn"
                aria-label={translateAssets('bulkActions.changeStatus', {
                  defaultValue: ASSET_BULK_ACTION_MESSAGES.CHANGE_STATUS,
                })}
                value=""
                onValueChange={(val) => {
                  if (val) {
                    void handleStatusChange(val as AssetStatus);
                  }
                }}
                placeholder={translateAssets('bulkActions.changeStatus', {
                  defaultValue: ASSET_BULK_ACTION_MESSAGES.CHANGE_STATUS,
                })}
                triggerIcon={<RefreshCw className="size-3.5 text-indigo-500 shrink-0" />}
                className="h-8 px-2.5 sm:px-3 text-xs font-semibold bg-white dark:bg-slate-900 border-rose-200 dark:border-rose-800 text-slate-800 dark:text-slate-200 hover:bg-rose-100/50 dark:hover:bg-rose-900/40 rounded-lg shadow-2xs"
                placeholderClassName="text-slate-800 dark:text-slate-200 font-semibold"
                options={BULK_STATUS_OPTIONS.map((status) => {
                  const config = ASSET_STATUS_CONFIG[status];
                  return {
                    label: translateAssets(`statuses.${status}`, { defaultValue: status }),
                    value: status,
                    icon: <span className={cn('size-2 rounded-full shrink-0', config.dot)} />,
                    testId: `bulk-status-option-${status.toLowerCase()}`,
                  };
                })}
              />
            </div>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAllocate}
            data-testid="bulk-allocate-btn"
            className="h-8 px-2.5 sm:px-3 text-xs font-semibold gap-1.5 bg-white dark:bg-slate-900 border-rose-200 dark:border-rose-800 text-slate-800 dark:text-slate-200 hover:bg-rose-100/50 dark:hover:bg-rose-900/40 cursor-pointer shadow-2xs"
          >
            <UserPlus className="size-3.5 text-blue-500" />
            <span>
              {translateAssets('bulkActions.allocateSelected', {
                defaultValue: ASSET_BULK_ACTION_MESSAGES.ALLOCATE_SELECTED,
              })}
            </span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void handleDeallocate();
            }}
            data-testid="bulk-deallocate-btn"
            className="h-8 px-2.5 sm:px-3 text-xs font-semibold gap-1.5 bg-white dark:bg-slate-900 border-rose-200 dark:border-rose-800 text-slate-800 dark:text-slate-200 hover:bg-rose-100/50 dark:hover:bg-rose-900/40 cursor-pointer shadow-2xs"
          >
            <UserMinus className="size-3.5 text-amber-500" />
            <span>
              {translateAssets('bulkActions.deallocateSelected', {
                defaultValue: ASSET_BULK_ACTION_MESSAGES.DEALLOCATE_SELECTED,
              })}
            </span>
          </Button>

          {canRetire && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void handleRetire();
              }}
              data-testid="bulk-retire-btn"
              className="h-8 px-2.5 sm:px-3 text-xs font-semibold gap-1.5 bg-white dark:bg-slate-900 border-rose-200 dark:border-rose-800 text-slate-800 dark:text-slate-200 hover:bg-rose-100/50 dark:hover:bg-rose-900/40 cursor-pointer shadow-2xs"
            >
              <Archive className="size-3.5 text-slate-500 dark:text-slate-400" />
              <span>
                {translateAssets('bulkActions.retireSelected', {
                  defaultValue: ASSET_BULK_ACTION_MESSAGES.RETIRE_SELECTED,
                })}
              </span>
            </Button>
          )}

          {canDelete && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleBulkDelete}
              data-testid="bulk-delete-btn"
              className="h-8 px-2.5 sm:px-3 text-xs font-semibold gap-1.5 bg-white dark:bg-slate-900 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400 hover:bg-rose-100/60 dark:hover:bg-rose-900/50 cursor-pointer shadow-2xs"
            >
              <Trash2 className="size-3.5 text-rose-500" />
              <span>
                {translateAssets('bulkActions.deleteSelected', {
                  defaultValue: ASSET_BULK_ACTION_MESSAGES.DELETE_SELECTED,
                })}
              </span>
            </Button>
          )}

          <div className="h-4 w-px bg-rose-300 dark:bg-rose-800 mx-0.5 hidden sm:block" />

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClearSelection}
            data-testid="clear-selection-btn"
            className="h-8 px-2.5 sm:px-3 text-xs font-semibold gap-1.5 text-rose-700 dark:text-rose-300 hover:bg-rose-100/70 dark:hover:bg-rose-900/60 hover:text-rose-900 dark:hover:text-rose-100 cursor-pointer"
          >
            <X className="size-3.5" />
            <span>
              {translateAssets('bulkActions.clearSelection', {
                defaultValue: ASSET_BULK_ACTION_MESSAGES.CLEAR_SELECTION,
              })}
            </span>
          </Button>
        </div>
      </div>

      {canDelete && (
        <ConfirmDialog
          isOpen={isDeleteDialogOpen}
          onClose={() => setIsDeleteDialogOpen(false)}
          onConfirm={() => {
            void handleConfirmBulkDelete();
          }}
          isConfirming={isDeleting}
          icon={Trash2}
          title={
            selectedCount === 1
              ? translateAssets('bulkActions.deleteConfirmTitle', {
                  defaultValue: ASSET_BULK_ACTION_MESSAGES.DELETE_CONFIRM_TITLE(1),
                  count: 1,
                })
              : translateAssets('bulkActions.deleteConfirmTitle_plural', {
                  defaultValue: ASSET_BULK_ACTION_MESSAGES.DELETE_CONFIRM_TITLE(selectedCount),
                  count: selectedCount,
                })
          }
          description={
            selectedCount === 1
              ? translateAssets('bulkActions.deleteConfirmDescription', {
                  defaultValue: ASSET_BULK_ACTION_MESSAGES.DELETE_CONFIRM_DESCRIPTION(1),
                  count: 1,
                })
              : translateAssets('bulkActions.deleteConfirmDescription_plural', {
                  defaultValue:
                    ASSET_BULK_ACTION_MESSAGES.DELETE_CONFIRM_DESCRIPTION(selectedCount),
                  count: selectedCount,
                })
          }
          warningText={translateAssets('bulkActions.deleteWarning', {
            defaultValue: ASSET_BULK_ACTION_MESSAGES.DELETE_WARNING,
          })}
          cancelLabel={translateAssets('bulkActions.cancelDelete', {
            defaultValue: ASSET_BULK_ACTION_MESSAGES.CANCEL_DELETE_BUTTON,
          })}
          confirmLabel={
            selectedCount === 1
              ? translateAssets('bulkActions.confirmDelete', {
                  defaultValue: ASSET_BULK_ACTION_MESSAGES.CONFIRM_DELETE_BUTTON(1),
                  count: 1,
                })
              : translateAssets('bulkActions.confirmDelete_plural', {
                  defaultValue: ASSET_BULK_ACTION_MESSAGES.CONFIRM_DELETE_BUTTON(selectedCount),
                  count: selectedCount,
                })
          }
          confirmVariant="destructive"
          data-testid="bulk-delete-dialog"
          cancelTestId="bulk-delete-cancel-btn"
          confirmTestId="bulk-delete-confirm-btn"
        >
          <div
            data-testid="bulk-delete-dialog-content"
            className="p-3.5 my-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 text-xs text-left space-y-2"
          >
            <p
              className="font-semibold text-slate-800 dark:text-slate-200"
              data-testid="bulk-delete-asset-count"
            >
              {selectedCount === 1
                ? translateAssets('bulkActions.selectedCount', {
                    defaultValue: ASSET_BULK_ACTION_MESSAGES.SELECTED_COUNT_SINGULAR,
                    count: 1,
                  })
                : translateAssets('bulkActions.selectedCount_plural', {
                    defaultValue: ASSET_BULK_ACTION_MESSAGES.SELECTED_COUNT_PLURAL(selectedCount),
                    count: selectedCount,
                  })}
            </p>
            {selectedAssets.length > 0 && (
              <div className="max-h-28 overflow-y-auto space-y-1 pr-1 text-slate-500 dark:text-slate-400">
                {selectedAssets.slice(0, 5).map((asset) => (
                  <div key={asset.id} className="truncate">
                    • {asset.name} ({asset.assetId})
                  </div>
                ))}
                {selectedAssets.length > 5 && (
                  <div className="text-slate-400 italic">+ {selectedAssets.length - 5} more</div>
                )}
              </div>
            )}
          </div>
        </ConfirmDialog>
      )}
    </>
  );
};

export default AssetBulkActionBar;
