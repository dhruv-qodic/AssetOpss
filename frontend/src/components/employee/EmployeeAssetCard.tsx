import React from 'react';
import {
  Laptop,
  Smartphone,
  Monitor,
  HardDrive,
  Keyboard,
  Box,
  Wrench,
  ShieldCheck,
  Calendar,
  Eye,
  Hash,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Asset } from '@/types/asset';
import { formatDate, getWarrantyStatus } from '@/utils/date';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { getAllocatedAssetStatus } from '@/utils/employeeAssetHelpers';
import {
  EMPLOYEE_ASSET_CARD_LABELS,
  EMPLOYEE_ASSET_CARD_BUTTONS,
  EMPLOYEE_ASSET_CARD_STATUS_STYLES,
  EMPLOYEE_ASSET_CARD_WARRANTY_STYLES,
  EMPLOYEE_ASSET_CARD_CATEGORIES,
  EMPLOYEE_ASSET_CARD_STATUSES,
  EMPLOYEE_ASSET_CARD_WARRANTY_STATUSES,
  EMPLOYEE_ASSET_CARD_WORKFLOW_MODES,
} from '@/components/employee/constants/EmployeeAssetCard.constants';

/**
 * Props for EmployeeAssetCard component
 * @property {Asset} asset - Hardware asset record to display
 * @property {(asset: Asset) => void} onViewDetails - Callback to open asset details modal
 * @property {(asset: Asset) => void} [onReturnAsset] - Optional callback to initiate asset return flow
 */
export interface EmployeeAssetCardProps {
  asset: Asset;
  onViewDetails: (asset: Asset) => void;
  onReturnAsset?: (asset: Asset) => void;
}

/**
 * @description: Resolves icon component based on hardware device category
 * @param {string} category - Asset category string
 * @returns {React.ElementType} Lucide icon component
 */
const getCategoryIcon = (category: string) => {
  switch (category) {
    case EMPLOYEE_ASSET_CARD_CATEGORIES.LAPTOP:
      return Laptop;
    case EMPLOYEE_ASSET_CARD_CATEGORIES.MOBILE:
      return Smartphone;
    case EMPLOYEE_ASSET_CARD_CATEGORIES.MONITOR:
      return Monitor;
    case EMPLOYEE_ASSET_CARD_CATEGORIES.DESKTOP:
      return HardDrive;
    case EMPLOYEE_ASSET_CARD_CATEGORIES.ACCESSORIES:
      return Keyboard;
    default:
      return Box;
  }
};

/**
 * @description: Card representation of an assigned equipment item on the My Assets page
 * @param {asset: Asset} The asset to display on the card
 * @param {onViewDetails: (asset: Asset) => void} Callback function to view asset details
 * @returns {JSX.Element} Asset card
 */
export const EmployeeAssetCard: React.FC<EmployeeAssetCardProps> = ({
  asset,
  onViewDetails,
  onReturnAsset,
}) => {
  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);
  const Icon = getCategoryIcon(asset.category);

  const displayStatus = getAllocatedAssetStatus(asset);
  const isMaintenance = asset.status === EMPLOYEE_ASSET_CARD_STATUSES.MAINTENANCE;
  const isWarrantyExpired = Boolean(
    asset.warrantyExpiry &&
    getWarrantyStatus(asset.warrantyExpiry) === EMPLOYEE_ASSET_CARD_WARRANTY_STATUSES.EXPIRED,
  );

  const specs = asset.specifications ? Object.entries(asset.specifications).slice(0, 4) : [];

  const handleReportIssue = (event: React.MouseEvent) => {
    event.stopPropagation();
    openRequestModal(
      {
        id: asset.id,
        name: `${asset.name} (${asset.assetId})`,
      },
      EMPLOYEE_ASSET_CARD_WORKFLOW_MODES.REPORT_ISSUE,
    );
  };

  return (
    <div className="group relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between text-left hover:-translate-y-1">
      <div>
        {/* Top Header Row */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary group-hover:scale-105 transition-transform">
              <Icon className="size-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-foreground truncate group-hover:text-primary transition-colors">
                {asset.name}
              </h3>
              <p className="text-xs text-muted-foreground truncate">{asset.model}</p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-foreground">
              {asset.assetId}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                isMaintenance
                  ? EMPLOYEE_ASSET_CARD_STATUS_STYLES.MAINTENANCE
                  : EMPLOYEE_ASSET_CARD_STATUS_STYLES.ACTIVE
              }`}
            >
              <span
                className={`size-1.5 rounded-full ${isMaintenance ? EMPLOYEE_ASSET_CARD_STATUS_STYLES.MAINTENANCE_DOT : EMPLOYEE_ASSET_CARD_STATUS_STYLES.ACTIVE_DOT}`}
              />
              <span>{displayStatus}</span>
            </span>
          </div>
        </div>

        {/* Technical Specs Pill Badges */}
        {specs.length > 0 && (
          <div className="mt-3.5 space-y-1.5">
            <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
              {EMPLOYEE_ASSET_CARD_LABELS.HARDWARE_SPECS}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {specs.map(([specKey, specValue]) => (
                <span
                  key={specKey}
                  className="text-[11px] font-medium bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2 py-0.5 rounded-md border border-slate-200/70 dark:border-slate-700/60"
                >
                  {specValue}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Serial Number & Custody Info */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-xs text-muted-foreground">
          {asset.serialNumber && (
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px]">
                <Hash className="size-3" /> {EMPLOYEE_ASSET_CARD_LABELS.SERIAL}
              </span>
              <span className="font-mono text-[11px] font-medium text-foreground">
                {asset.serialNumber}
              </span>
            </div>
          )}

          {asset.assignedTo?.assignedDate && (
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px]">
                <Calendar className="size-3" /> {EMPLOYEE_ASSET_CARD_LABELS.ASSIGNED}
              </span>
              <span className="text-[11px] font-medium text-foreground">
                {formatDate(asset.assignedTo.assignedDate)}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[11px]">
              <ShieldCheck className="size-3 text-emerald-500" />{' '}
              {EMPLOYEE_ASSET_CARD_LABELS.WARRANTY}
            </span>
            <span
              className={`text-[11px] font-semibold ${
                isWarrantyExpired
                  ? EMPLOYEE_ASSET_CARD_WARRANTY_STYLES.EXPIRED
                  : EMPLOYEE_ASSET_CARD_WARRANTY_STYLES.ACTIVE
              }`}
            >
              {asset.warrantyExpiry
                ? formatDate(asset.warrantyExpiry)
                : EMPLOYEE_ASSET_CARD_LABELS.STANDARD_WARRANTY}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1.5 flex-wrap">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onViewDetails(asset)}
          className="text-xs h-8 px-2.5 text-muted-foreground hover:text-foreground gap-1 cursor-pointer"
        >
          <Eye className="size-3.5" />
          <span>{EMPLOYEE_ASSET_CARD_BUTTONS.DETAILS}</span>
        </Button>

        <div className="flex items-center gap-1.5">
          {onReturnAsset && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(event) => {
                event.stopPropagation();
                onReturnAsset(asset);
              }}
              className="text-xs h-8 px-2.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700 gap-1 cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
              <span>{EMPLOYEE_ASSET_CARD_BUTTONS.RETURN}</span>
            </Button>
          )}

          <Button
            type="button"
            size="sm"
            onClick={handleReportIssue}
            className="text-xs h-8 px-2.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 gap-1 cursor-pointer"
          >
            <Wrench className="size-3.5" />
            <span>{EMPLOYEE_ASSET_CARD_BUTTONS.REPORT}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
