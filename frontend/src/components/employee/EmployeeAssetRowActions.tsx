import React from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal, Eye, RotateCcw, Wrench } from 'lucide-react';
import type { Asset } from '@/types/asset';
import { useDropdownPosition } from '@/hooks/useDropdownPosition';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { cn } from '@/lib/utils';
import { EMPLOYEE_ASSET_ROW_ACTIONS_CONSTANTS } from '@/components/employee/constants/EmployeeAssetRowActions.constants';

/**
 * Props for EmployeeAssetRowActions component
 * @property {Asset} asset - Target hardware asset record
 * @property {(asset: Asset) => void} [onViewDetails] - Optional callback to view asset details
 * @property {(asset: Asset) => void} [onReturnAsset] - Optional callback to return asset
 * @property {(asset: Asset) => void} [onReportIssue] - Optional callback to report an issue for asset
 * @property {(isOpen: boolean) => void} [onOpenChange] - Optional callback for dropdown open state change
 */
export interface EmployeeAssetRowActionsProps {
  asset: Asset;
  onViewDetails?: (asset: Asset) => void;
  onReturnAsset?: (asset: Asset) => void;
  onReportIssue?: (asset: Asset) => void;
  onOpenChange?: (isOpen: boolean) => void;
}

/**
 * @description: Action dropdown menu (•••) for individual asset row items in the Employee Portal.
 * Following the table structure shown in the AssetTable design:
 * Provides View Details, Return Asset, and Report Issue.
 */
export const EmployeeAssetRowActions: React.FC<EmployeeAssetRowActionsProps> = ({
  asset,
  onViewDetails,
  onReturnAsset,
  onReportIssue,
  onOpenChange,
}) => {
  const {
    ref: dropdownRef,
    menuRef,
    isOpen,
    positionStyle,
    toggleDropdown,
    closeDropdown,
    handleMenuKeyDown,
  } = useDropdownPosition({
    dropdownHeight: 160,
    onOpenChange,
    portal: true,
  });

  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);

  const handleViewDetails = (event: React.MouseEvent) => {
    event.stopPropagation();
    closeDropdown();
    onViewDetails?.(asset);
  };

  const handleReturnAsset = (event: React.MouseEvent) => {
    event.stopPropagation();
    closeDropdown();
    onReturnAsset?.(asset);
  };

  const handleReportIssue = (event: React.MouseEvent) => {
    event.stopPropagation();
    closeDropdown();
    if (onReportIssue) {
      onReportIssue(asset);
    } else {
      openRequestModal(
        {
          id: asset.id,
          name: `${asset.name} (${asset.assetId})`,
        },
        EMPLOYEE_ASSET_ROW_ACTIONS_CONSTANTS.WORKFLOW_MODE_REPORT_ISSUE,
      );
    }
  };

  const menuId = `employee-asset-actions-${asset.id}`;

  return (
    <div
      ref={dropdownRef}
      className="relative inline-flex items-center justify-end"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        onClick={toggleDropdown}
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        aria-label={EMPLOYEE_ASSET_ROW_ACTIONS_CONSTANTS.ARIA_LABEL(asset.name)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
            toggleDropdown(event);
          }
        }}
        className={cn(
          'flex size-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
          isOpen && 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
        )}
        title={EMPLOYEE_ASSET_ROW_ACTIONS_CONSTANTS.BUTTON_TITLE}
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
            aria-label={EMPLOYEE_ASSET_ROW_ACTIONS_CONSTANTS.ARIA_LABEL(asset.name)}
            onKeyDown={handleMenuKeyDown}
            style={positionStyle}
            className="fixed w-44 max-h-[calc(100vh-24px)] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-150 select-none text-left"
            onClick={(event) => event.stopPropagation()}
          >
            {/* View Details */}
            <button
              type="button"
              role="menuitem"
              onClick={handleViewDetails}
              className="w-full px-3 py-2 text-xs flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left font-medium"
            >
              <Eye className="size-3.5 text-slate-400 shrink-0" />
              <span>{EMPLOYEE_ASSET_ROW_ACTIONS_CONSTANTS.VIEW_DETAILS}</span>
            </button>

            {/* Return Asset */}
            {onReturnAsset && (
              <button
                type="button"
                role="menuitem"
                onClick={handleReturnAsset}
                className="w-full px-3 py-2 text-xs flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left font-medium"
              >
                <RotateCcw className="size-3.5 text-primary shrink-0" />
                <span>{EMPLOYEE_ASSET_ROW_ACTIONS_CONSTANTS.RETURN_ASSET}</span>
              </button>
            )}

            {/* Report Issue */}
            <button
              type="button"
              role="menuitem"
              onClick={handleReportIssue}
              className="w-full px-3 py-2 text-xs flex items-center gap-2 text-amber-700 dark:text-amber-300 hover:bg-amber-50/60 dark:hover:bg-amber-950/40 transition-colors cursor-pointer text-left font-medium"
            >
              <Wrench className="size-3.5 text-amber-500 shrink-0" />
              <span>{EMPLOYEE_ASSET_ROW_ACTIONS_CONSTANTS.REPORT_ISSUE}</span>
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default EmployeeAssetRowActions;
