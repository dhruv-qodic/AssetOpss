import React from 'react';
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
import { formatDate } from '@/utils/date';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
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
  Cpu,
  Hash,
  RotateCcw,
} from 'lucide-react';
import { getAllocatedAssetStatus } from '@/utils/employeeAssetHelpers';
import {
  EMPLOYEE_ASSET_DETAIL_TITLES,
  EMPLOYEE_ASSET_DETAIL_LABELS,
  EMPLOYEE_ASSET_DETAIL_BUTTONS,
  EMPLOYEE_ASSET_DETAIL_STATUS_STYLES,
  EMPLOYEE_ASSET_DETAIL_CATEGORIES,
  EMPLOYEE_ASSET_DETAIL_STATUSES,
  EMPLOYEE_ASSET_DETAIL_WORKFLOW_MODES,
} from '@/components/employee/constants/EmployeeAssetDetailModal.constants';

/**
 * Props for EmployeeAssetDetailModal component
 * @property {Asset | null} asset - Hardware asset record to display in detail modal
 * @property {boolean} isOpen - Whether detail modal is visible
 * @property {() => void} onClose - Callback invoked to close detail modal
 * @property {(asset: Asset) => void} [onReturnAsset] - Optional callback to initiate return workflow
 */
export interface EmployeeAssetDetailModalProps {
  asset: Asset | null;
  isOpen: boolean;
  onClose: () => void;
  onReturnAsset?: (asset: Asset) => void;
}

/**
 * @description: Resolves icon component based on hardware device category
 * @param {string} category - Asset category string
 * @returns {React.ElementType} Lucide icon component
 */
const getCategoryIcon = (category: string) => {
  switch (category) {
    case EMPLOYEE_ASSET_DETAIL_CATEGORIES.LAPTOP:
      return Laptop;
    case EMPLOYEE_ASSET_DETAIL_CATEGORIES.MOBILE:
      return Smartphone;
    case EMPLOYEE_ASSET_DETAIL_CATEGORIES.MONITOR:
      return Monitor;
    case EMPLOYEE_ASSET_DETAIL_CATEGORIES.DESKTOP:
      return HardDrive;
    case EMPLOYEE_ASSET_DETAIL_CATEGORIES.ACCESSORIES:
      return Keyboard;
    default:
      return Box;
  }
};

/**
 * @description: Displays detailed modal view of an assigned asset with specifications, warranty, allocation history, and quick issue reporting
 * @param {asset: Asset | null} The asset to display details for
 * @param {isOpen: boolean} Whether the modal is open
 * @param {onClose: () => void} Callback function to close the modal
 * @returns {JSX.Element | null} Asset detail modal
 */
export const EmployeeAssetDetailModal: React.FC<EmployeeAssetDetailModalProps> = ({
  asset,
  isOpen,
  onClose,
  onReturnAsset,
}) => {
  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);

  if (!asset || !isOpen) return null;

  const Icon = getCategoryIcon(asset.category);

  const handleReportIssue = () => {
    onClose();
    openRequestModal(
      {
        id: asset.id,
        name: `${asset.name} (${asset.assetId})`,
      },
      EMPLOYEE_ASSET_DETAIL_WORKFLOW_MODES.REPORT_ISSUE,
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[550px] p-6 max-h-[90vh] overflow-y-auto text-left">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary">
              <Icon className="size-6" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-foreground">{asset.name}</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                {asset.model} • {asset.category}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-3 text-xs">
          {/* Key Identity Banner */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                {EMPLOYEE_ASSET_DETAIL_LABELS.ASSET_ID_TAG}
              </span>
              <p className="font-mono font-bold text-foreground mt-0.5">{asset.assetId}</p>
            </div>

            <div>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                {EMPLOYEE_ASSET_DETAIL_LABELS.STATUS}
              </span>
              <p
                className={`font-semibold mt-0.5 flex items-center gap-1.5 ${
                  asset.status === EMPLOYEE_ASSET_DETAIL_STATUSES.MAINTENANCE
                    ? EMPLOYEE_ASSET_DETAIL_STATUS_STYLES.MAINTENANCE
                    : EMPLOYEE_ASSET_DETAIL_STATUS_STYLES.ACTIVE
                }`}
              >
                <span
                  className={`size-1.5 rounded-full ${
                    asset.status === EMPLOYEE_ASSET_DETAIL_STATUSES.MAINTENANCE
                      ? EMPLOYEE_ASSET_DETAIL_STATUS_STYLES.MAINTENANCE_DOT
                      : EMPLOYEE_ASSET_DETAIL_STATUS_STYLES.ACTIVE_DOT
                  }`}
                />
                {getAllocatedAssetStatus(asset)}
              </p>
            </div>

            <div>
              <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">
                {EMPLOYEE_ASSET_DETAIL_LABELS.LOCATION}
              </span>
              <p className="font-semibold text-foreground mt-0.5">
                {asset.location || EMPLOYEE_ASSET_DETAIL_LABELS.DEFAULT_LOCATION}
              </p>
            </div>
          </div>

          {/* Hardware Specifications */}
          {asset.specifications && Object.keys(asset.specifications).length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Cpu className="size-3.5 text-primary" />
                <span>{EMPLOYEE_ASSET_DETAIL_TITLES.SPECS_HEADING}</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(asset.specifications).map(([specKey, specValue]) => (
                  <div
                    key={specKey}
                    className="p-2 rounded-lg bg-muted/40 border border-border/60 flex items-center justify-between"
                  >
                    <span className="text-muted-foreground font-medium">{specKey}</span>
                    <span className="font-semibold text-foreground">{specValue}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Serial Number & Warranty Details */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-emerald-500" />
              <span>{EMPLOYEE_ASSET_DETAIL_TITLES.WARRANTY_HEADING}</span>
            </h4>

            <div className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 space-y-2 bg-background">
              <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Hash className="size-3.5" /> {EMPLOYEE_ASSET_DETAIL_LABELS.SERIAL_NUMBER}
                </span>
                <span className="font-mono font-semibold text-foreground">
                  {asset.serialNumber || EMPLOYEE_ASSET_DETAIL_LABELS.NOT_AVAILABLE}
                </span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <Calendar className="size-3.5" /> {EMPLOYEE_ASSET_DETAIL_LABELS.HANDOVER_DATE}
                </span>
                <span className="font-medium text-foreground">
                  {asset.assignedTo?.assignedDate
                    ? formatDate(asset.assignedTo.assignedDate)
                    : EMPLOYEE_ASSET_DETAIL_LABELS.ACTIVE}
                </span>
              </div>

              <div className="flex items-center justify-between py-1">
                <span className="text-muted-foreground flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-emerald-500" />{' '}
                  {EMPLOYEE_ASSET_DETAIL_LABELS.WARRANTY_EXPIRATION}
                </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {asset.warrantyExpiry
                    ? formatDate(asset.warrantyExpiry)
                    : EMPLOYEE_ASSET_DETAIL_LABELS.DEFAULT_WARRANTY}
                </span>
              </div>
            </div>
          </div>

          {/* IT Notes */}
          {asset.notes && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                {EMPLOYEE_ASSET_DETAIL_TITLES.NOTES_HEADING}
              </span>
              <p className="text-muted-foreground leading-relaxed">{asset.notes}</p>
            </div>
          )}
        </div>

        <DialogFooter className="pt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReportIssue}
              className="text-xs h-9 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 gap-1.5 cursor-pointer"
            >
              <Wrench className="size-3.5" />
              <span>{EMPLOYEE_ASSET_DETAIL_BUTTONS.REPORT_ISSUE}</span>
            </Button>

            {onReturnAsset && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  onClose();
                  onReturnAsset(asset);
                }}
                className="text-xs h-9 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-700 gap-1.5 cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
                <span>{EMPLOYEE_ASSET_DETAIL_BUTTONS.RETURN_ASSET}</span>
              </Button>
            )}
          </div>

          <Button
            type="button"
            size="sm"
            onClick={onClose}
            className="text-xs h-9 bg-slate-800 hover:bg-slate-900 text-white cursor-pointer ml-auto"
          >
            {EMPLOYEE_ASSET_DETAIL_BUTTONS.CLOSE}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
