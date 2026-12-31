import { useState, useMemo, useEffect } from 'react';
import {
  Laptop,
  Plus,
  Search,
  LayoutGrid,
  List,
  ShieldCheck,
  X,
  Box,
  HardDrive,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { getAssetsForEmployee } from '@/utils/employeeAssetHelpers';
import type { Asset } from '@/types/asset';
import { EmployeeAssetCard } from '@/components/employee/EmployeeAssetCard';
import { EmployeeAssetTable } from '@/components/employee/EmployeeAssetTable';
import { EmployeeAssetDetailModal } from '@/components/employee/EmployeeAssetDetailModal';
import { EmployeeReturnAssetModal } from '@/components/employee/EmployeeReturnAssetModal';
import { EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS } from '@/pages/constants/EmployeeMyAssetsPage.constants';

const CATEGORIES = EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.CATEGORIES;

/**
 * @description: Displays all hardware assets assigned to the authenticated employee with search, category filtering, grid/table view modes, and full specs inspection
 * @returns {JSX.Element} My Assets page view
 */
export default function EmployeeMyAssetsPage() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const assets = useAssetStore((state) => state.assets);
  const myAssets = useEmployeePortalStore((state) => state.myAssets);
  const hasFetchedAssets = useEmployeePortalStore((state) => state.hasFetchedAssets);
  const isLoadingAssets = useEmployeePortalStore((state) => state.isLoadingAssets);
  const fetchEmployeeAssets = useEmployeePortalStore((state) => state.fetchEmployeeAssets);
  const openRequestModal = useEmployeePortalStore((state) => state.openRequestModal);

  useEffect(() => {
    if (accessToken && !hasFetchedAssets && !isLoadingAssets) {
      void fetchEmployeeAssets();
    }
  }, [accessToken, hasFetchedAssets, isLoadingAssets, fetchEmployeeAssets]);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [selectedAssetForDetails, setSelectedAssetForDetails] = useState<Asset | null>(null);
  const [selectedAssetForReturn, setSelectedAssetForReturn] = useState<Asset | null>(null);

  const allocatedAssets = useMemo(
    () => (myAssets.length > 0 ? myAssets : getAssetsForEmployee(user, assets)),
    [myAssets, user, assets],
  );

  // Filtered Assets
  const filteredAssets = useMemo(() => {
    return allocatedAssets.filter((asset) => {
      // Category filter
      if (selectedCategory !== 'All' && asset.category !== selectedCategory) {
        return false;
      }

      // Search keyword filter
      if (search.trim()) {
        const query = search.trim().toLowerCase();
        const matchesName = asset.name.toLowerCase().includes(query);
        const matchesModel = asset.model?.toLowerCase().includes(query) ?? false;
        const matchesId = asset.assetId.toLowerCase().includes(query);
        const matchesSerial = asset.serialNumber.toLowerCase().includes(query);

        return matchesName || matchesModel || matchesId || matchesSerial;
      }

      return true;
    });
  }, [allocatedAssets, selectedCategory, search]);

  const totalCount = allocatedAssets.length;
  const inUseCount = allocatedAssets.filter(
    (assetItem) => assetItem.status !== 'Maintenance',
  ).length;
  const unusedCount = allocatedAssets.filter(
    (assetItem) => assetItem.status === 'Maintenance',
  ).length;
  const laptopsCount = allocatedAssets.filter(
    (assetItem) => assetItem.category === 'Laptop',
  ).length;
  const peripheralsCount = allocatedAssets.filter(
    (assetItem) => assetItem.category === 'Monitor' || assetItem.category === 'Accessories',
  ).length;

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-7 space-y-6 max-w-[1400px] w-full mx-auto animate-in fade-in duration-200 text-left">
      {/* 1. Page Header */}
      <PageHeader
        title={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.HEADER.TITLE}
        subtitle={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.HEADER.SUBTITLE}
        icon={Laptop}
        className="pb-2 border-b border-slate-200/80 dark:border-slate-800/80"
        actionsClassName="flex items-center gap-2.5"
      >
        <Button
          type="button"
          onClick={() => openRequestModal(undefined, 'NEW_ASSET')}
          className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs sm:text-sm font-semibold h-9 sm:h-10 px-4 rounded-xl shadow-xs gap-1.5 cursor-pointer"
        >
          <Plus className="size-4" />
          <span>{EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.HEADER.BUTTON}</span>
        </Button>
      </PageHeader>

      {/* 2. Top Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.TOTAL_DEVICES.TITLE}
          value={totalCount}
          badge={
            unusedCount > 0
              ? EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.TOTAL_DEVICES.BADGE_USAGE(
                  inUseCount,
                  unusedCount,
                )
              : EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.TOTAL_DEVICES.BADGE_ACTIVE
          }
          badgeBg="bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary"
          icon={Laptop}
          iconBg="bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary"
          barColor="from-primary to-primary/60"
          description={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.TOTAL_DEVICES.DESCRIPTION}
        />

        <StatCard
          title={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.LAPTOPS.TITLE}
          value={laptopsCount}
          badge={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.LAPTOPS.BADGE}
          badgeBg="bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
          icon={HardDrive}
          iconBg="bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400"
          barColor="from-indigo-500 to-purple-400"
          description={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.LAPTOPS.DESCRIPTION}
        />

        <StatCard
          title={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.PERIPHERALS.TITLE}
          value={peripheralsCount}
          badge={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.PERIPHERALS.BADGE}
          badgeBg="bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300"
          icon={Box}
          iconBg="bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400"
          barColor="from-amber-500 to-amber-300"
          description={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.PERIPHERALS.DESCRIPTION}
        />

        <StatCard
          title={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.COVERAGE.TITLE}
          value={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.COVERAGE.VALUE}
          badge={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.COVERAGE.BADGE}
          badgeBg="bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
          icon={ShieldCheck}
          iconBg="bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400"
          barColor="from-emerald-500 to-emerald-400"
          description={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.STAT_CARDS.COVERAGE.DESCRIPTION}
        />
      </div>

      {/* 3. Filter & Search Toolbar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.TOOLBAR.SEARCH_PLACEHOLDER}
            className="pl-9 pr-8 text-xs h-9 rounded-xl border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/60 focus-visible:ring-1 focus-visible:ring-primary"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>

        {/* Category Filter Pills & View Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/60 overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-primary text-primary-foreground shadow-2xs'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/50 dark:hover:bg-slate-700/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200/80 dark:border-slate-700/60 shrink-0">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.TOOLBAR.GRID_VIEW_ARIA}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-slate-900 text-primary shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <LayoutGrid className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              aria-label={EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.TOOLBAR.TABLE_VIEW_ARIA}
              className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-900 text-primary shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <List className="size-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Equipment List (Grid or Table) */}
      {filteredAssets.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-12 text-center space-y-3 shadow-xs">
          <div className="size-14 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto text-muted-foreground">
            <Box className="size-7" />
          </div>
          <div>
            <h3 className="text-base font-bold text-foreground">
              {EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.EMPTY_STATE.TITLE}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm mx-auto">
              {search || selectedCategory !== EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.DEFAULT_CATEGORY
                ? EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.EMPTY_STATE.DESCRIPTION_FILTERED
                : EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.EMPTY_STATE.DESCRIPTION_EMPTY}
            </p>
          </div>

          {search || selectedCategory !== EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.DEFAULT_CATEGORY ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch('');
                setSelectedCategory(EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.DEFAULT_CATEGORY);
              }}
              className="text-xs h-9 cursor-pointer"
            >
              {EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.EMPTY_STATE.RESET_BUTTON}
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => openRequestModal(undefined, 'NEW_ASSET')}
              className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs h-9 px-4 gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="size-3.5" />
              <span>{EMPLOYEE_MY_ASSETS_PAGE_CONSTANTS.EMPTY_STATE.REQUEST_BUTTON}</span>
            </Button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredAssets.map((asset) => (
            <EmployeeAssetCard
              key={asset.id}
              asset={asset}
              onViewDetails={(assetItem) => setSelectedAssetForDetails(assetItem)}
              onReturnAsset={(assetItem) => setSelectedAssetForReturn(assetItem)}
            />
          ))}
        </div>
      ) : (
        <EmployeeAssetTable
          assets={filteredAssets}
          onViewDetails={(assetItem) => setSelectedAssetForDetails(assetItem)}
          onReturnAsset={(assetItem) => setSelectedAssetForReturn(assetItem)}
        />
      )}

      {/* 5. Asset Detail Modal */}
      <EmployeeAssetDetailModal
        asset={selectedAssetForDetails}
        isOpen={Boolean(selectedAssetForDetails)}
        onClose={() => setSelectedAssetForDetails(null)}
        onReturnAsset={(assetItem) => {
          setSelectedAssetForDetails(null);
          setSelectedAssetForReturn(assetItem);
        }}
      />

      {/* 6. Return Asset Confirmation Modal */}
      <EmployeeReturnAssetModal
        asset={selectedAssetForReturn}
        isOpen={Boolean(selectedAssetForReturn)}
        onClose={() => setSelectedAssetForReturn(null)}
      />
    </div>
  );
}
