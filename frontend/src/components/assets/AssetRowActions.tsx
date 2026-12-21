import React from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal, Eye, Edit2, Trash2, UserPlus, UserMinus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Asset } from '@/types/asset';
import { useAssetStore } from '@/store/useAssetStore';
import { usePermission } from '@/hooks/usePermission';
import { useDropdownPosition } from '@/hooks/useDropdownPosition';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { validateSessionForAction } from '@/utils/session';
import {
  ASSET_ROW_ACTIONS_TITLES,
  ASSET_ROW_ACTIONS_LABELS,
  ASSET_ROW_ACTIONS_MESSAGES,
  ASSET_ROW_ACTIONS_PERMISSIONS,
  ASSET_ROW_ACTIONS_CONFIG,
  ASSET_ROW_ACTIONS_TRANSLATIONS,
} from '@/components/assets/constants/AssetRowActions.constants';

import { useOptimisticAssets } from '@/context/OptimisticAssetContext';

/**
 * Props for AssetRowActions component
 * @property {Asset} asset - Target hardware asset record
 * @property {(isOpen: boolean) => void} [onOpenChange] - Callback invoked when dropdown visibility changes
 */
export interface AssetRowActionsProps {
  asset: Asset;
  onOpenChange?: (isOpen: boolean) => void;
}

/**
 * @description: Action dropdown menu for individual asset row items (view, edit, delete, allocate, maintenance)
 * @param {AssetRowActionsProps} props - Component properties containing asset item and onOpenChange callback
 * @returns {JSX.Element} Asset row actions dropdown JSX
 */
export const AssetRowActions: React.FC<AssetRowActionsProps> = ({ asset, onOpenChange }) => {
  const { t: translateAssets } = useTranslation(ASSET_ROW_ACTIONS_TRANSLATIONS.NAMESPACE);
  const {
    ref: dropdownRef,
    menuRef,
    isOpen,
    positionStyle,
    toggleDropdown,
    closeDropdown,
    handleMenuKeyDown,
  } = useDropdownPosition({
    dropdownHeight: ASSET_ROW_ACTIONS_CONFIG.DROPDOWN_HEIGHT,
    onOpenChange,
    portal: true,
  });

  const openQrModal = useAssetStore((state) => state.openQrModal);
  const openEditModal = useAssetStore((state) => state.openEditModal);
  const openDeleteModal = useAssetStore((state) => state.openDeleteModal);
  const openAllocateModal = useAssetStore((state) => state.openAllocateModal);
  const { optimisticDeallocate } = useOptimisticAssets();

  const { hasPermission } = usePermission();
  const canEdit = hasPermission(ASSET_ROW_ACTIONS_PERMISSIONS.EDIT_ASSET);
  const canDelete = hasPermission(ASSET_ROW_ACTIONS_PERMISSIONS.DELETE_ASSET);
  const canAllocate = hasPermission(ASSET_ROW_ACTIONS_PERMISSIONS.ALLOCATE_ASSET);

  /**
   * @description: Deallocates asset from its currently assigned employee
   * @param {React.MouseEvent} e - Mouse click event
   * @returns {void}
   */
  const handleDeallocate = (e: React.MouseEvent) => {
    e.stopPropagation();
    closeDropdown();
    if (!validateSessionForAction(ASSET_ROW_ACTIONS_CONFIG.SESSION_ACTIONS.DEALLOCATE)) {
      return;
    }
    void optimisticDeallocate(asset.id, asset.assignedTo?.id);
    toast.success(ASSET_ROW_ACTIONS_MESSAGES.DEALLOCATED_SUCCESS(asset.name));
  };

  const menuId = `${ASSET_ROW_ACTIONS_CONFIG.MENU_ID_PREFIX}${asset.id}`;

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={ASSET_ROW_ACTIONS_TITLES.ASSET_ACTIONS}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            toggleDropdown(event);
          }
        }}
        className={cn(
          'flex size-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
          isOpen && 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
        )}
        title={ASSET_ROW_ACTIONS_TITLES.ASSET_ACTIONS}
      >
        <MoreHorizontal className="size-4.5" />
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={ASSET_ROW_ACTIONS_TITLES.ASSET_ACTIONS}
            onKeyDown={handleMenuKeyDown}
            style={positionStyle}
            className="fixed w-44 max-h-[calc(100vh-24px)] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-150 select-none"
            onClick={(event) => event.stopPropagation()}
          >
            {/* Asset Details / QR Modal */}
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                closeDropdown();
                openQrModal(asset);
              }}
              className="w-full px-3 py-2 text-xs flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left font-medium"
            >
              <Eye className="size-3.5 text-slate-400 shrink-0" />
              <span>
                {translateAssets(ASSET_ROW_ACTIONS_TRANSLATIONS.KEYS.ACTION_VIEW_DETAILS, {
                  defaultValue: ASSET_ROW_ACTIONS_LABELS.ASSET_DETAILS,
                })}
              </span>
            </button>

            {/* Edit Asset */}
            {canEdit && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  closeDropdown();
                  if (
                    validateSessionForAction(ASSET_ROW_ACTIONS_CONFIG.SESSION_ACTIONS.EDIT_MODAL)
                  ) {
                    openEditModal(asset);
                  }
                }}
                className="w-full px-3 py-2 text-xs flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left font-medium"
              >
                <Edit2 className="size-3.5 text-blue-500 shrink-0" />
                <span>
                  {translateAssets(ASSET_ROW_ACTIONS_TRANSLATIONS.KEYS.ACTION_EDIT, {
                    defaultValue: ASSET_ROW_ACTIONS_LABELS.EDIT_ASSET,
                  })}
                </span>
              </button>
            )}

            {/* Quick Allocate / Deallocate */}
            {canAllocate &&
              (asset.assignedTo ? (
                <button
                  type="button"
                  onClick={handleDeallocate}
                  className="w-full px-3 py-2 text-xs flex items-center gap-2 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer text-left font-medium"
                >
                  <UserMinus className="size-3.5 shrink-0" />
                  <span>
                    {translateAssets(ASSET_ROW_ACTIONS_TRANSLATIONS.KEYS.ACTION_DEALLOCATE, {
                      defaultValue: ASSET_ROW_ACTIONS_LABELS.DEALLOCATE_ASSET,
                    })}
                  </span>
                </button>
              ) : (
                asset.status !== ASSET_ROW_ACTIONS_CONFIG.STATUSES.LOST &&
                asset.status !== ASSET_ROW_ACTIONS_CONFIG.STATUSES.RETIRED && (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      closeDropdown();
                      if (
                        validateSessionForAction(
                          ASSET_ROW_ACTIONS_CONFIG.SESSION_ACTIONS.ALLOCATE_MODAL,
                        )
                      ) {
                        openAllocateModal(asset);
                      }
                    }}
                    className="w-full px-3 py-2 text-xs flex items-center gap-2 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer text-left font-medium"
                  >
                    <UserPlus className="size-3.5 shrink-0" />
                    <span>
                      {translateAssets(ASSET_ROW_ACTIONS_TRANSLATIONS.KEYS.ACTION_ALLOCATE, {
                        defaultValue: ASSET_ROW_ACTIONS_LABELS.ALLOCATE_TO_EMPLOYEE,
                      })}
                    </span>
                  </button>
                )
              ))}

            {/* Delete Asset */}
            {canDelete && (
              <>
                <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    closeDropdown();
                    if (validateSessionForAction('open_delete_modal')) {
                      openDeleteModal(asset);
                    }
                  }}
                  className="w-full px-3 py-2 text-xs flex items-center gap-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer text-left font-medium"
                >
                  <Trash2 className="size-3.5 shrink-0" />
                  <span>
                    {translateAssets(ASSET_ROW_ACTIONS_TRANSLATIONS.KEYS.ACTION_DELETE, {
                      defaultValue: ASSET_ROW_ACTIONS_LABELS.DELETE_ASSET,
                    })}
                  </span>
                </button>
              </>
            )}
          </div>,
          document.body,
        )}
    </div>
  );
};

export default AssetRowActions;
