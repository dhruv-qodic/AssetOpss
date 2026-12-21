import React, { useMemo, useState } from 'react';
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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { getAssetsForEmployee, getAllocatedAssetStatus } from '@/utils/employeeAssetHelpers';
import type { Asset } from '@/types/asset';
import { EmployeeAssetDetailModal } from '@/components/employee/EmployeeAssetDetailModal';
import { EmployeeReturnAssetModal } from '@/components/employee/EmployeeReturnAssetModal';
import {
  EMPLOYEE_DASHBOARD_ASSETS_CONSTANTS,
  EMPLOYEE_DASHBOARD_ASSETS_CATEGORIES,
  EMPLOYEE_DASHBOARD_ASSETS_STATUSES,
  EMPLOYEE_DASHBOARD_ASSETS_WORKFLOW_MODES,
} from '@/components/employee/constants/EmployeeDashboardAssets.constants';

/**
 * Resolves icon component based on hardware device category
 * @param {string} category - Hardware category name
 * @returns {React.ElementType} Lucide icon component
 */
const getCategoryIcon = (category: string) => {
  switch (category) {
    case EMPLOYEE_DASHBOARD_ASSETS_CATEGORIES.LAPTOP:
      return Laptop;
    case EMPLOYEE_DASHBOARD_ASSETS_CATEGORIES.MOBILE:
      return Smartphone;
    case EMPLOYEE_DASHBOARD_ASSETS_CATEGORIES.MONITOR:
      return Monitor;
    case EMPLOYEE_DASHBOARD_ASSETS_CATEGORIES.DESKTOP:
      return HardDrive;
    case EMPLOYEE_DASHBOARD_ASSETS_CATEGORIES.ACCESSORIES:
      return Keyboard;
    default:
      return Box;
  }
};

/**
 * @description: Displays the employee's assigned assets in a row-wise list.
 * Features a fixed maximum height showing up to 4 asset rows with internal scrolling for > 4 items.
 * Clicking on any row opens the Asset Details Modal.
 * @returns {JSX.Element} Assigned assets card
 */
export const EmployeeDashboardAssets: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const assets = useAssetStore((state) => state.assets);
  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);

  const [selectedAssetForDetails, setSelectedAssetForDetails] = useState<Asset | null>(null);
  const [selectedAssetForReturn, setSelectedAssetForReturn] = useState<Asset | null>(null);

  const allocatedAssets = useMemo(() => getAssetsForEmployee(user, assets), [user, assets]);

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-xs text-left space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary">
            <Laptop className="size-4 sm:size-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
              <span>{EMPLOYEE_DASHBOARD_ASSETS_CONSTANTS.TITLE}</span>
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary">
                {allocatedAssets.length}
              </span>
            </h2>
            <p className="text-xs text-muted-foreground">
              {EMPLOYEE_DASHBOARD_ASSETS_CONSTANTS.SUBTITLE}
            </p>
          </div>
        </div>

        <Link
          to={EMPLOYEE_DASHBOARD_ASSETS_CONSTANTS.VIEW_ALL_PATH}
          className="text-xs font-semibold text-primary hover:text-primary/80 flex items-center gap-1 group transition-colors"
        >
          <span>{EMPLOYEE_DASHBOARD_ASSETS_CONSTANTS.VIEW_ALL}</span>
          <ChevronRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      </div>

      {/* Row-wise Asset List or Empty State */}
      {allocatedAssets.length === 0 ? (
        <div className="py-8 text-center space-y-3">
          <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
            <Box className="size-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {EMPLOYEE_DASHBOARD_ASSETS_CONSTANTS.EMPTY_TITLE}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5 max-w-xs mx-auto">
              {EMPLOYEE_DASHBOARD_ASSETS_CONSTANTS.EMPTY_DESCRIPTION}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() =>
              openRequestModal(undefined, EMPLOYEE_DASHBOARD_ASSETS_WORKFLOW_MODES.NEW_ASSET)
            }
            className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="size-3.5" />
            <span>{EMPLOYEE_DASHBOARD_ASSETS_CONSTANTS.REQUEST_BUTTON}</span>
          </Button>
        </div>
      ) : (
        <div className="max-h-[310px] overflow-y-auto pr-1.5 space-y-2.5">
          {allocatedAssets.map((asset) => {
            const Icon = getCategoryIcon(asset.category);

            return (
              <div
                key={asset.id}
                role="button"
                tabIndex={0}
                onClick={() => setSelectedAssetForDetails(asset)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedAssetForDetails(asset);
                  }
                }}
                className="group h-[68px] flex items-center justify-between p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-primary/5 dark:hover:bg-slate-800/80 hover:border-primary/30 dark:hover:border-primary/30 transition-all cursor-pointer select-none"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1 mr-3">
                  <div className="size-10 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                    <Icon className="size-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                        {asset.name}
                      </h4>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {asset.model || asset.category}
                      {asset.serialNumber
                        ? `${EMPLOYEE_DASHBOARD_ASSETS_CONSTANTS.SERIAL_PREFIX}${asset.serialNumber}`
                        : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-foreground shadow-2xs">
                    {asset.assetId}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                      asset.status === EMPLOYEE_DASHBOARD_ASSETS_STATUSES.MAINTENANCE
                        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                    }`}
                  >
                    {getAllocatedAssetStatus(asset)}
                  </span>
                  <ChevronRight className="size-4 text-muted-foreground/60 group-hover:text-primary group-hover:translate-x-0.5 transition-transform ml-1" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Asset Details Modal */}
      <EmployeeAssetDetailModal
        asset={selectedAssetForDetails}
        isOpen={Boolean(selectedAssetForDetails)}
        onClose={() => setSelectedAssetForDetails(null)}
        onReturnAsset={(asset) => {
          setSelectedAssetForDetails(null);
          setSelectedAssetForReturn(asset);
        }}
      />

      {/* Return Asset Confirmation Modal */}
      <EmployeeReturnAssetModal
        asset={selectedAssetForReturn}
        isOpen={Boolean(selectedAssetForReturn)}
        onClose={() => setSelectedAssetForReturn(null)}
      />
    </div>
  );
};
