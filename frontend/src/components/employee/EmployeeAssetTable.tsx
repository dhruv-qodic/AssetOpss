import React from 'react';
import { AssetTable } from '@/components/assets/AssetTable';
import type { Asset } from '@/types/asset';
import { EMPLOYEE_ASSET_TABLE_CONSTANTS } from '@/components/employee/constants/EmployeeAssetTable.constants';

/**
 * Props for EmployeeAssetTable component
 * @property {Asset[]} assets - Array of hardware assets assigned to employee
 * @property {(asset: Asset) => void} onViewDetails - Callback to view asset details
 * @property {(asset: Asset) => void} [onReturnAsset] - Optional callback to initiate asset return
 * @property {(asset: Asset) => void} [onReportIssue] - Optional callback to initiate issue report
 * @property {string[]} [selectedAssetIds] - Optional array of selected asset IDs
 * @property {(assetId: string) => void} [onToggleSelect] - Optional callback to toggle single asset selection
 * @property {() => void} [onToggleSelectAllCurrentPage] - Optional callback to toggle page selection
 */
export interface EmployeeAssetTableProps {
  assets: Asset[];
  onViewDetails: (asset: Asset) => void;
  onReturnAsset?: (asset: Asset) => void;
  onReportIssue?: (asset: Asset) => void;
  selectedAssetIds?: string[];
  onToggleSelect?: (assetId: string) => void;
  onToggleSelectAllCurrentPage?: () => void;
}

/**
 * @description: Table view for assigned equipment in Employee Portal created using AssetTable.
 * Follows the exact table structure shown in the example:
 * Checkbox | ASSET ID | ASSET NAME | CATEGORY | STATUS | LOCATION | COST | ASSIGNED TO | WARRANTY END | ACTIONS (•••)
 */
export const EmployeeAssetTable: React.FC<EmployeeAssetTableProps> = ({
  assets,
  onViewDetails,
  onReturnAsset,
  onReportIssue,
  selectedAssetIds,
  onToggleSelect,
  onToggleSelectAllCurrentPage,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
      <AssetTable
        assets={assets}
        mode={EMPLOYEE_ASSET_TABLE_CONSTANTS.MODE}
        onViewDetails={onViewDetails}
        onReturnAsset={onReturnAsset}
        onReportIssue={onReportIssue}
        selectedAssetIds={selectedAssetIds}
        onToggleSelect={onToggleSelect}
        onToggleSelectAllCurrentPage={onToggleSelectAllCurrentPage}
      />
    </div>
  );
};

export default EmployeeAssetTable;
