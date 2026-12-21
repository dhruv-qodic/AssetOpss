import React, { useMemo } from 'react';
import { AlertTriangle, AlertCircle, ArrowRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useAssetStore } from '@/store/useAssetStore';
import { calculateWarrantyCounts } from '@/utils/date';
import type { Asset } from '@/types/asset';
import {
  WARRANTY_SUMMARY_TITLES,
  WARRANTY_SUMMARY_LABELS,
  WARRANTY_SUMMARY_FILTERS,
} from '@/components/assets/constants/WarrantySummaryCards.constants';

/**
 * Props for WarrantySummaryCards component
 * @property {string} [className] - Optional custom CSS class name
 * @property {Asset[]} [assets] - Optional array of assets to compute warranty statistics
 * @property {() => void} [onViewEndingSoon] - Callback invoked when clicking the ending soon card
 * @property {() => void} [onViewExpired] - Callback invoked when clicking the expired card
 * @property {'30-days' | '60-days' | '90-days' | 'expired' | null} [activeFilter] - Currently active warranty filter key
 */
export interface WarrantySummaryCardsProps {
  className?: string;
  assets?: Asset[];
  onViewEndingSoon?: () => void;
  onViewExpired?: () => void;
  activeFilter?: '30-days' | '60-days' | '90-days' | 'expired' | null;
}

/**
 * @description: Displays summary metric cards for upcoming and expired asset warranties
 * @param {WarrantySummaryCardsProps} props - Component properties containing optional className, assets override, and click callbacks
 * @returns {JSX.Element} Grid of warranty summary metric cards
 */
export const WarrantySummaryCards: React.FC<WarrantySummaryCardsProps> = ({
  className,
  assets: propAssets,
  onViewEndingSoon,
  onViewExpired,
  activeFilter,
}) => {
  const { t: translateAssets } = useTranslation('asset');
  const storeAssets = useAssetStore((state) => state.assets);
  const assets = propAssets ?? storeAssets;

  /**
   * @description: Computes dynamic warranty counts (expiring soon and expired) across all assets
   */
  const { expiringSoonCount, expiredCount } = useMemo(() => {
    return calculateWarrantyCounts(assets);
  }, [assets]);

  const isEndingSoonActive = activeFilter === WARRANTY_SUMMARY_FILTERS.DAYS_30;
  const isExpiredActive = activeFilter === WARRANTY_SUMMARY_FILTERS.EXPIRED;

  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 w-full', className)}>
      {/* 1. Warranty Ending Soon Card */}
      <Card
        data-testid="warranty-ending-soon-card"
        tabIndex={0}
        onClick={onViewEndingSoon}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onViewEndingSoon?.();
          }
        }}
        className={cn(
          'flex h-full flex-col justify-between border shadow-none hover:shadow-xs transition-all duration-200 p-0 rounded-2xl overflow-hidden cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500',
          isEndingSoonActive
            ? 'border-amber-400 dark:border-amber-500 bg-amber-100/70 dark:bg-amber-950/40 ring-2 ring-amber-500/80 shadow-xs'
            : 'border-amber-200/80 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/20 hover:border-amber-300 dark:hover:border-amber-500/50',
        )}
      >
        <CardContent className="p-4 sm:p-5 flex flex-col justify-between h-full">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4.5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#fef3c7] dark:bg-amber-500/20 text-[#b45309] dark:text-amber-400">
                <AlertTriangle className="size-6 fill-[#b45309] dark:fill-amber-400 text-[#fef3c7] dark:text-slate-900 stroke-[1.5]" />
              </div>
              <div className="flex flex-col">
                <h3 className="text-sm sm:text-[15px] font-bold text-[#92400e] dark:text-amber-300 tracking-tight leading-tight">
                  {translateAssets('warrantySummary.endingSoonTitle', {
                    defaultValue: WARRANTY_SUMMARY_TITLES.ENDING_SOON,
                  })}
                </h3>
                <div
                  data-testid="warranty-ending-soon-count"
                  className="text-2xl sm:text-[28px] font-extrabold text-slate-900 dark:text-white tracking-tight mt-1 leading-none"
                >
                  {expiringSoonCount}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal">
                  {translateAssets('warrantySummary.endingSoonSubtitle', {
                    defaultValue: WARRANTY_SUMMARY_LABELS.ENDING_SOON_SUBTITLE,
                  })}
                </p>
              </div>
            </div>

            <div className="self-end shrink-0">
              <button
                type="button"
                data-testid="warranty-ending-soon-button"
                onClick={(event) => {
                  event.stopPropagation();
                  onViewEndingSoon?.();
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer select-none',
                  isEndingSoonActive
                    ? 'bg-amber-600 text-white hover:bg-amber-700 shadow-2xs'
                    : 'text-blue-600 dark:text-blue-400 bg-blue-50/90 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/50',
                )}
              >
                <span>
                  {translateAssets('warrantySummary.viewAssets', {
                    count: expiringSoonCount,
                    defaultValue: `${WARRANTY_SUMMARY_LABELS.VIEW_ASSETS_PREFIX} ${expiringSoonCount} ${WARRANTY_SUMMARY_LABELS.VIEW_ASSETS_SUFFIX}`,
                  })}
                </span>
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Warranty Expired Card */}
      <Card
        data-testid="warranty-expired-card"
        tabIndex={0}
        onClick={onViewExpired}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onViewExpired?.();
          }
        }}
        className={cn(
          'flex h-full flex-col justify-between border shadow-none hover:shadow-xs transition-all duration-200 p-0 rounded-2xl overflow-hidden cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500',
          isExpiredActive
            ? 'border-rose-400 dark:border-rose-500 bg-rose-200/60 dark:bg-rose-950/40 ring-2 ring-rose-500/80 shadow-xs'
            : 'border-rose-200/80 dark:border-rose-500/30 bg-red-100/50 dark:bg-rose-950/20 hover:border-rose-300 dark:hover:border-rose-500/50',
        )}
      >
        <CardContent className="p-4 sm:p-5 flex flex-col justify-between h-full">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4.5">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#fee2e2] dark:bg-rose-500/20">
                <AlertCircle className="size-6 sm:size-6.5 fill-red-600 text-white dark:fill-red-500 stroke-[1.5]" />
              </div>
              <div className="flex flex-col">
                <h3 className="text-sm sm:text-[15px] font-bold text-[#881337] dark:text-rose-300 tracking-tight leading-tight">
                  {translateAssets('warrantySummary.expiredTitle', {
                    defaultValue: WARRANTY_SUMMARY_TITLES.EXPIRED,
                  })}
                </h3>
                <div
                  data-testid="warranty-expired-count"
                  className="text-2xl sm:text-[28px] font-extrabold text-slate-900 dark:text-white tracking-tight mt-1 leading-none"
                >
                  {expiredCount}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-normal">
                  {translateAssets('warrantySummary.expiredSubtitle', {
                    defaultValue: WARRANTY_SUMMARY_LABELS.EXPIRED_SUBTITLE,
                  })}
                </p>
              </div>
            </div>

            <div className="self-end shrink-0">
              <button
                type="button"
                data-testid="warranty-expired-button"
                onClick={(event) => {
                  event.stopPropagation();
                  onViewExpired?.();
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer select-none',
                  isExpiredActive
                    ? 'bg-rose-600 text-white hover:bg-rose-700 shadow-2xs'
                    : 'text-blue-600 dark:text-blue-400 bg-blue-50/90 hover:bg-blue-100 dark:bg-blue-950/40 dark:hover:bg-blue-900/50',
                )}
              >
                <span>
                  {translateAssets('warrantySummary.viewAssets', {
                    count: expiredCount,
                    defaultValue: `${WARRANTY_SUMMARY_LABELS.VIEW_ASSETS_PREFIX} ${expiredCount} ${WARRANTY_SUMMARY_LABELS.VIEW_ASSETS_SUFFIX}`,
                  })}
                </span>
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WarrantySummaryCards;
