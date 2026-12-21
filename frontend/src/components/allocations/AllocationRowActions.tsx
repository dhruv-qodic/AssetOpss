import React from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal, Eye, UserMinus, RefreshCw } from 'lucide-react';
import type { Asset } from '@/types/asset';
import { useAssetStore } from '@/store/useAssetStore';
import { useDropdownPosition } from '@/hooks/useDropdownPosition';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import {
  ALLOCATION_ROW_ACTIONS_TEXT,
  ALLOCATION_ROW_ACTIONS_CONFIG,
  ALLOCATION_ROW_ACTIONS_TRANSLATIONS,
} from '@/components/allocations/constants/AllocationRowActions.constants';
import { validateSessionForAction } from '@/utils/session';
import { useOptimisticAssets } from '@/context/OptimisticAssetContext';

/**
 * Props for AllocationRowActions dropdown menu component
 * @property {Asset} asset - Target allocated asset entity
 */
interface AllocationRowActionsProps {
  asset: Asset;
}

/**
 * @description: Action dropdown menu for active allocation rows providing QR viewing, reallocation, and deallocation
 * @param {AllocationRowActionsProps} props - Component properties containing target allocated asset item
 * @returns {React.ReactElement} Action menu component JSX
 */
export const AllocationRowActions: React.FC<AllocationRowActionsProps> = ({ asset }) => {
  const { t: translateAllocations } = useTranslation(ALLOCATION_ROW_ACTIONS_TRANSLATIONS.NAMESPACE);
  const {
    ref: triggerRef,
    menuRef,
    isOpen,
    positionStyle,
    toggleDropdown,
    closeDropdown,
    handleMenuKeyDown,
  } = useDropdownPosition({
    dropdownHeight: ALLOCATION_ROW_ACTIONS_CONFIG.DROPDOWN_HEIGHT,
    portal: true,
  });

  const openQrModal = useAssetStore((state) => state.openQrModal);
  const openAllocateModal = useAssetStore((state) => state.openAllocateModal);
  const { optimisticDeallocate } = useOptimisticAssets();

  /**
   * @description: Deallocates asset from its assigned employee and resets status
   * @returns {void}
   */
  const handleDeallocate = () => {
    closeDropdown();
    if (!validateSessionForAction(ALLOCATION_ROW_ACTIONS_CONFIG.SESSION_ACTIONS.DEALLOCATE)) {
      return;
    }
    void optimisticDeallocate(asset.id, asset.assignedTo?.id);
    toast.success(
      translateAllocations(ALLOCATION_ROW_ACTIONS_TRANSLATIONS.KEYS.TOAST_DEALLOCATED_SUCCESS, {
        assetName: asset.name,
        defaultValue: ALLOCATION_ROW_ACTIONS_TEXT.getToastDeallocated(asset.name),
      }),
    );
  };

  /**
   * @description: Opens the QR code viewing modal for the allocated asset
   * @returns {void}
   */
  const handleView = () => {
    closeDropdown();
    openQrModal(asset);
  };

  /**
   * @description: Opens the allocation modal to reallocate the asset to another employee
   * @returns {void}
   */
  const handleReallocate = () => {
    closeDropdown();
    if (!validateSessionForAction(ALLOCATION_ROW_ACTIONS_CONFIG.SESSION_ACTIONS.REALLOCATE)) {
      return;
    }
    openAllocateModal(asset);
  };

  const menuId = `${ALLOCATION_ROW_ACTIONS_CONFIG.MENU_ID_PREFIX}${asset.id}`;

  return (
    <div className="relative inline-block text-right" ref={triggerRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={ALLOCATION_ROW_ACTIONS_TEXT.ARIA_LABEL}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            toggleDropdown(event);
          }
        }}
        className={cn(
          'p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
          isOpen && 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
        )}
      >
        <MoreHorizontal className="size-4" />
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={ALLOCATION_ROW_ACTIONS_TEXT.ARIA_LABEL}
            onKeyDown={handleMenuKeyDown}
            style={positionStyle}
            className="fixed w-44 max-h-[calc(100vh-24px)] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-150 text-left"
          >
            <button
              type="button"
              onClick={handleView}
              className="w-full px-3 py-2 text-xs flex items-center gap-2 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Eye className="size-3.5 text-slate-400" />
              <span>
                {translateAllocations(
                  ALLOCATION_ROW_ACTIONS_TRANSLATIONS.KEYS.ACTION_ASSET_DETAILS,
                  {
                    defaultValue: ALLOCATION_ROW_ACTIONS_TEXT.ASSET_DETAILS,
                  },
                )}
              </span>
            </button>

            {asset.status === ALLOCATION_ROW_ACTIONS_TEXT.STATUS_ALLOCATED && (
              <button
                type="button"
                onClick={handleDeallocate}
                className="w-full px-3 py-2 text-xs flex items-center gap-2 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
              >
                <UserMinus className="size-3.5" />
                <span>
                  {translateAllocations(
                    ALLOCATION_ROW_ACTIONS_TRANSLATIONS.KEYS.ACTION_DEALLOCATE_RETURN,
                    {
                      defaultValue: ALLOCATION_ROW_ACTIONS_TEXT.DEALLOCATE_RETURN,
                    },
                  )}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handleReallocate}
              className="w-full px-3 py-2 text-xs flex items-center gap-2 text-primary hover:bg-primary/10 transition-colors cursor-pointer"
            >
              <RefreshCw className="size-3.5" />
              <span>
                {translateAllocations(
                  ALLOCATION_ROW_ACTIONS_TRANSLATIONS.KEYS.ACTION_REALLOCATE_ASSET,
                  {
                    defaultValue: ALLOCATION_ROW_ACTIONS_TEXT.REALLOCATE_ASSET,
                  },
                )}
              </span>
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default AllocationRowActions;
