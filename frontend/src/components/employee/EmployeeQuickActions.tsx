import React, { useMemo, useState } from 'react';
import {
  PackagePlus,
  Wrench,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Laptop,
  Smartphone,
  Monitor,
  HardDrive,
  Keyboard,
  Box,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { getAssetsForEmployee } from '@/utils/employeeAssetHelpers';
import type { Asset } from '@/types/asset';
import { EmployeeReturnAssetModal } from '@/components/employee/EmployeeReturnAssetModal';
import { EMPLOYEE_QUICK_ACTIONS_CONSTANTS } from '@/components/employee/constants/EmployeeQuickActions.constants';

/**
 * Resolves icon component based on hardware device category
 * @param {string} category - Hardware category name
 * @returns {React.ElementType} Lucide icon component
 */
const getCategoryIcon = (category: string) => {
  switch (category) {
    case EMPLOYEE_QUICK_ACTIONS_CONSTANTS.CATEGORIES.LAPTOP:
      return Laptop;
    case EMPLOYEE_QUICK_ACTIONS_CONSTANTS.CATEGORIES.MOBILE:
      return Smartphone;
    case EMPLOYEE_QUICK_ACTIONS_CONSTANTS.CATEGORIES.MONITOR:
      return Monitor;
    case EMPLOYEE_QUICK_ACTIONS_CONSTANTS.CATEGORIES.DESKTOP:
      return HardDrive;
    case EMPLOYEE_QUICK_ACTIONS_CONSTANTS.CATEGORIES.ACCESSORIES:
      return Keyboard;
    default:
      return Box;
  }
};

/**
 * @description: Interactive quick actions section for the employee dashboard providing
 * single-click triggers to Request New Asset, Report an Issue, and Return Assigned Assets.
 * @returns {JSX.Element} Grid of 3 quick action buttons with integrated modal workflows
 */
export const EmployeeQuickActions: React.FC = () => {
  const user = useAuthStore((state) => state.user);
  const assets = useAssetStore((state) => state.assets);
  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);

  const [isReturnListOpen, setIsReturnListOpen] = useState(false);
  const [selectedAssetForReturn, setSelectedAssetForReturn] = useState<Asset | null>(null);

  const allocatedAssets = useMemo(() => getAssetsForEmployee(user, assets), [user, assets]);

  const handleRequestNewAsset = () => {
    openRequestModal(undefined, EMPLOYEE_QUICK_ACTIONS_CONSTANTS.WORKFLOW_MODES.NEW_ASSET);
  };

  const handleReportIssue = () => {
    openRequestModal(undefined, EMPLOYEE_QUICK_ACTIONS_CONSTANTS.WORKFLOW_MODES.REPORT_ISSUE);
  };

  const handleOpenReturnAssetList = () => {
    setIsReturnListOpen(true);
  };

  return (
    <div className="space-y-3 text-left">
      <div className="flex items-center justify-between">
        <h2 className="text-sm sm:text-base font-bold text-foreground flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          <span>{EMPLOYEE_QUICK_ACTIONS_CONSTANTS.TITLE}</span>
        </h2>
        <span className="text-xs text-muted-foreground">
          {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.SUBTITLE}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* 1. Request New Asset */}
        <button
          type="button"
          onClick={handleRequestNewAsset}
          className="group flex items-start gap-3.5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 hover:shadow-primary/10 cursor-pointer select-none"
        >
          <div className="p-2.5 rounded-xl shrink-0 transition-transform group-hover:scale-110 bg-primary/10 dark:bg-primary/20 text-primary">
            <PackagePlus className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.ACTIONS.REQUEST_NEW_ASSET.TITLE}
              </h3>
              <ArrowRight className="size-3.5 text-muted-foreground/60 group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
              {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.ACTIONS.REQUEST_NEW_ASSET.DESCRIPTION}
            </p>
          </div>
        </button>

        {/* 2. Report an Issue */}
        <button
          type="button"
          onClick={handleReportIssue}
          className="group flex items-start gap-3.5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-amber-500/40 hover:shadow-amber-500/10 cursor-pointer select-none"
        >
          <div className="p-2.5 rounded-xl shrink-0 transition-transform group-hover:scale-110 bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400">
            <Wrench className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors truncate">
                {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.ACTIONS.REPORT_ISSUE.TITLE}
              </h3>
              <ArrowRight className="size-3.5 text-muted-foreground/60 group-hover:text-amber-600 dark:group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
              {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.ACTIONS.REPORT_ISSUE.DESCRIPTION}
            </p>
          </div>
        </button>

        {/* 3. Return Asset */}
        <button
          type="button"
          onClick={handleOpenReturnAssetList}
          className="group flex items-start gap-3.5 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-500/40 hover:shadow-emerald-500/10 cursor-pointer select-none"
        >
          <div className="p-2.5 rounded-xl shrink-0 transition-transform group-hover:scale-110 bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            <RotateCcw className="size-5" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.ACTIONS.RETURN_ASSET.TITLE}
              </h3>
              <ArrowRight className="size-3.5 text-muted-foreground/60 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-1" />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
              {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.ACTIONS.RETURN_ASSET.DESCRIPTION}
            </p>
          </div>
        </button>
      </div>

      {/* Return Asset Selection Modal */}
      <Dialog open={isReturnListOpen} onOpenChange={setIsReturnListOpen}>
        <DialogContent className="sm:max-w-[560px] p-6 max-h-[85vh] overflow-y-auto text-left">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                <RotateCcw className="size-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold text-foreground">
                  {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.RETURN_MODAL.TITLE}
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.RETURN_MODAL.DESCRIPTION}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {allocatedAssets.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
                <Box className="size-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.RETURN_MODAL.EMPTY_TITLE}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5 max-w-xs mx-auto">
                  {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.RETURN_MODAL.EMPTY_DESCRIPTION}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsReturnListOpen(false)}
                className="text-xs cursor-pointer"
              >
                {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.RETURN_MODAL.CLOSE_BUTTON}
              </Button>
            </div>
          ) : (
            <div className="space-y-2.5 my-2">
              {allocatedAssets.map((asset) => {
                const Icon = getCategoryIcon(asset.category);
                return (
                  <div
                    key={asset.id}
                    className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 hover:bg-slate-100/70 dark:hover:bg-slate-800 transition-all gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700 text-primary shrink-0">
                        <Icon className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-semibold text-foreground truncate">
                            {asset.name}
                          </h4>
                          <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-border text-foreground shrink-0">
                            {asset.assetId}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground truncate">
                          {asset.category} •{' '}
                          {asset.model ||
                            EMPLOYEE_QUICK_ACTIONS_CONSTANTS.RETURN_MODAL.DEFAULT_MODEL}
                          {asset.serialNumber ? ` • SN: ${asset.serialNumber}` : ''}
                        </p>
                      </div>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        setIsReturnListOpen(false);
                        setSelectedAssetForReturn(asset);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-8 px-3 gap-1.5 cursor-pointer shrink-0 font-medium shadow-xs"
                    >
                      <RotateCcw className="size-3.5" />
                      <span>{EMPLOYEE_QUICK_ACTIONS_CONSTANTS.RETURN_MODAL.INITIATE_BUTTON}</span>
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          <DialogFooter className="pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsReturnListOpen(false)}
              className="text-xs cursor-pointer ml-auto"
            >
              {EMPLOYEE_QUICK_ACTIONS_CONSTANTS.RETURN_MODAL.CANCEL_BUTTON}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return Asset Confirmation Modal */}
      <EmployeeReturnAssetModal
        asset={selectedAssetForReturn}
        isOpen={Boolean(selectedAssetForReturn)}
        onClose={() => setSelectedAssetForReturn(null)}
      />
    </div>
  );
};
