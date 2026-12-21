import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Laptop,
  Smartphone,
  Monitor,
  HardDrive,
  Keyboard,
  Box,
  ChevronRight,
  Plus,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { getAssetsForEmployee, getAllocatedAssetStatus } from '@/utils/employeeAssetHelpers';
import type { Asset } from '@/types/asset';
import {
  EMPLOYEE_ASSIGNED_ASSETS_TITLES,
  EMPLOYEE_ASSIGNED_ASSETS_EMPTY,
  EMPLOYEE_ASSIGNED_ASSETS_FOOTNOTE,
  EMPLOYEE_ASSIGNED_ASSETS_BADGES,
  EMPLOYEE_ASSIGNED_ASSETS_CATEGORIES,
  EMPLOYEE_ASSIGNED_ASSETS_STATUSES,
  EMPLOYEE_ASSIGNED_ASSETS_WORKFLOW_MODES,
  EMPLOYEE_ASSIGNED_ASSETS_CONFIG,
} from '@/components/employee/constants/EmployeeAssignedAssetsCard.constants';

/**
 * Maps asset category string to corresponding Lucide icon component.
 * @param {string} [category] - Hardware category name
 * @returns {React.ElementType} Lucide icon component
 */
const getCategoryIcon = (category?: string) => {
  switch (category?.toLowerCase()) {
    case EMPLOYEE_ASSIGNED_ASSETS_CATEGORIES.LAPTOP.toLowerCase():
      return Laptop;
    case EMPLOYEE_ASSIGNED_ASSETS_CATEGORIES.MOBILE.toLowerCase():
    case EMPLOYEE_ASSIGNED_ASSETS_CATEGORIES.SMARTPHONE.toLowerCase():
      return Smartphone;
    case EMPLOYEE_ASSIGNED_ASSETS_CATEGORIES.MONITOR.toLowerCase():
      return Monitor;
    case EMPLOYEE_ASSIGNED_ASSETS_CATEGORIES.DESKTOP.toLowerCase():
      return HardDrive;
    case EMPLOYEE_ASSIGNED_ASSETS_CATEGORIES.ACCESSORIES.toLowerCase():
    case EMPLOYEE_ASSIGNED_ASSETS_CATEGORIES.KEYBOARD.toLowerCase():
    case EMPLOYEE_ASSIGNED_ASSETS_CATEGORIES.MOUSE.toLowerCase():
      return Keyboard;
    default:
      return Box;
  }
};

/**
 * Props for EmployeeAssignedAssetsCard component
 * @property {Asset[]} [assets] - Optional hardware assets array override
 * @property {(asset: Asset) => void} [onViewDetails] - Optional callback to view asset details
 */
export interface EmployeeAssignedAssetsCardProps {
  assets?: Asset[];
  onRequestHardware?: () => void;
}

/**
 * @description: Displays list of assets currently assigned to the employee showing only basic info (name, asset ID, category, status)
 * @returns {JSX.Element} Assigned assets card view
 */
export const EmployeeAssignedAssetsCard: React.FC<EmployeeAssignedAssetsCardProps> = ({
  assets: propAssets,
  onRequestHardware,
}) => {
  const user = useAuthStore((state) => state.user);
  const allAssets = useAssetStore((state) => state.assets);
  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);

  const fallbackAssets = useMemo(() => getAssetsForEmployee(user, allAssets), [user, allAssets]);
  const allocatedAssets = propAssets ?? fallbackAssets;

  const handleRequestHardware = () => {
    if (onRequestHardware) {
      onRequestHardware();
    } else {
      openRequestModal(undefined, EMPLOYEE_ASSIGNED_ASSETS_WORKFLOW_MODES.NEW_ASSET);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4 text-left">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary">
            <Laptop className="size-4 sm:size-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
              <span>{EMPLOYEE_ASSIGNED_ASSETS_TITLES.TITLE}</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary">
                {allocatedAssets.length}
              </span>
            </h3>
            <p className="text-xs text-muted-foreground">
              {EMPLOYEE_ASSIGNED_ASSETS_TITLES.SUBTITLE}
            </p>
          </div>
        </div>

        <Link
          to={EMPLOYEE_ASSIGNED_ASSETS_TITLES.VIEW_ALL_PATH}
          className="text-xs font-semibold text-primary hover:text-primary/80 flex items-center gap-1 group transition-colors"
        >
          <span>{EMPLOYEE_ASSIGNED_ASSETS_TITLES.VIEW_ALL}</span>
          <ChevronRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* Assigned Assets List (Showing only basic information: name, asset ID/code, category, and status) */}
      {allocatedAssets.length === 0 ? (
        <div className="py-10 text-center space-y-3">
          <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
            <Box className="size-6" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground">
              {EMPLOYEE_ASSIGNED_ASSETS_EMPTY.TITLE}
            </p>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              {EMPLOYEE_ASSIGNED_ASSETS_EMPTY.DESCRIPTION}
            </p>
          </div>
          <Button
            type="button"
            onClick={handleRequestHardware}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs h-9 px-3 rounded-xl gap-1.5 cursor-pointer mt-2"
          >
            <Plus className="size-3.5" />
            <span>{EMPLOYEE_ASSIGNED_ASSETS_EMPTY.BUTTON}</span>
          </Button>
        </div>
      ) : (
        <div className="space-y-3" data-testid={EMPLOYEE_ASSIGNED_ASSETS_CONFIG.TEST_ID_LIST}>
          {allocatedAssets.map((asset) => {
            const CategoryIcon = getCategoryIcon(asset.category);
            const dynamicStatus = getAllocatedAssetStatus(asset);
            const isMaintenance =
              dynamicStatus === EMPLOYEE_ASSIGNED_ASSETS_BADGES.UNUSED ||
              asset.status === EMPLOYEE_ASSIGNED_ASSETS_STATUSES.MAINTENANCE;

            return (
              <div
                key={asset.id}
                data-testid={`${EMPLOYEE_ASSIGNED_ASSETS_CONFIG.TEST_ID_PREFIX}${asset.id}`}
                className="p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors space-y-2.5 text-left"
              >
                {/* Top Row: Icon, Basic Name & Asset ID, and Status Badge */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary shrink-0 mt-0.5">
                      <CategoryIcon className="size-4 sm:size-5" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                        {asset.name}
                      </h4>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-700/80 text-slate-700 dark:text-slate-300">
                          {asset.assetId}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 font-medium">
                          <Box className="size-3" />
                          {asset.category}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="shrink-0">
                    {isMaintenance ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                        <span className="size-1.5 rounded-full bg-amber-500" />
                        {EMPLOYEE_ASSIGNED_ASSETS_BADGES.UNUSED}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        {EMPLOYEE_ASSIGNED_ASSETS_BADGES.IN_USE}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Helpful custody footnote */}
      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 space-y-1.5">
        <div className="flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
          <Info className="size-3.5 text-primary shrink-0" />
          <span>{EMPLOYEE_ASSIGNED_ASSETS_FOOTNOTE.TITLE}</span>
        </div>
        <p className="leading-relaxed">{EMPLOYEE_ASSIGNED_ASSETS_FOOTNOTE.DESCRIPTION}</p>
        <div className="pt-1">
          <Button
            type="button"
            variant="outline"
            onClick={handleRequestHardware}
            className="w-full text-xs font-semibold h-8 rounded-lg border-slate-200 dark:border-slate-800 gap-1.5 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <Plus className="size-3" />
            <span>{EMPLOYEE_ASSIGNED_ASSETS_FOOTNOTE.BUTTON}</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
