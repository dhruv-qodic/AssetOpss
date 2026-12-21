import { useState, useMemo, useTransition, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import HistoryHeader from '@/components/history/HistoryHeader';
import HistoryKpiCards from '@/components/history/HistoryKpiCards';
import HistoryFilterBar from '@/components/history/HistoryFilterBar';
import HistoryTable from '@/components/history/HistoryTable';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { syncSystemAlerts } from '@/utils/systemAlerts';
import { matchesWarrantyFilter } from '@/utils/date';
import type { HistoryCategory } from '@/types/activity';
import { HISTORY_PAGE_CONSTANTS } from './constants/HistoryPage.constants';

/**
 * @description: Activity audit trail and asset history page featuring KPI cards, filtering, and table view
 * @returns {JSX.Element} History page component
 */
export function HistoryPage() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);

  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<HistoryCategory>(HISTORY_PAGE_CONSTANTS.DEFAULTS.TAB);
  const [search, setSearch] = useState<string>(HISTORY_PAGE_CONSTANTS.DEFAULTS.SEARCH);
  const [actionFilter, setActionFilter] = useState<string>(
    HISTORY_PAGE_CONSTANTS.DEFAULTS.ACTION_FILTER,
  );
  const [warrantyFilter, setWarrantyFilter] = useState<string>(
    HISTORY_PAGE_CONSTANTS.DEFAULTS.WARRANTY_FILTER,
  );
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>(
    HISTORY_PAGE_CONSTANTS.DEFAULTS.SORT_ORDER,
  );

  const activities = useActivityStore((state) => state.activities);
  const fetchHistory = useActivityStore((state) => state.fetchHistory);
  const assets = useAssetStore((state) => state.assets);
  const fetchAssets = useAssetStore((state) => state.fetchAssets);
  const tickets = useMaintenanceStore((state) => state.tickets);

  useEffect(() => {
    if (!accessToken) return;
    void fetchHistory().then(() => {
      if (!user || user.role !== 'EMPLOYEE') {
        syncSystemAlerts({
          assets: useAssetStore.getState().assets,
          tickets: useMaintenanceStore.getState().tickets,
        });
      }
    });
    if (useAssetStore.getState().assets.length === 0 && !useAssetStore.getState().isLoading) {
      void fetchAssets();
    }
  }, [accessToken, fetchHistory, fetchAssets, user]);

  useEffect(() => {
    if (!user || user.role !== 'EMPLOYEE') {
      syncSystemAlerts({ assets, tickets });
    }
  }, [assets, tickets, user]);

  const assetMap = useMemo(() => {
    const map = new Map<string, (typeof assets)[0]>();
    for (const a of assets) {
      map.set(a.id, a);
      if (a.assetId) {
        map.set(a.assetId, a);
      }
    }
    return map;
  }, [assets]);

  /**
   * @description: Reset history filters and sort order back to default
   * @returns {void}
   */
  const handleClearFilters = () => {
    startTransition(() => {
      setSearch(HISTORY_PAGE_CONSTANTS.DEFAULTS.SEARCH);
      setActionFilter(HISTORY_PAGE_CONSTANTS.DEFAULTS.ACTION_FILTER);
      setWarrantyFilter(HISTORY_PAGE_CONSTANTS.DEFAULTS.WARRANTY_FILTER);
    });
  };

  /**
   * @description: Filtered and sorted history records from dynamic store
   * @param {HistoryCategory} activeTab - Filter by category
   * @param {string} search - Search query
   * @param {string} actionFilter - Filter by action type
   * @param {string} warrantyFilter - Filter by warranty expiry status ('all' | 'ending' | 'expired')
   * @param {'newest' | 'oldest'} sortOrder - Sort order
   * @returns {HistoryRecord[]} Filtered and sorted history records
   */
  const filteredRecords = useMemo(() => {
    const searchQuery = search.trim().toLowerCase();

    return activities
      .filter((item) => {
        // 1. Tab category filter
        if (activeTab !== HISTORY_PAGE_CONSTANTS.DEFAULTS.TAB && item.category !== activeTab) {
          return false;
        }

        // 2. Action type filter
        if (actionFilter !== HISTORY_PAGE_CONSTANTS.DEFAULTS.ACTION_FILTER) {
          const actLower = actionFilter.toLowerCase();
          const matchesStatus = item.statusBadge?.label.toLowerCase() === actLower;
          const matchesAction = item.action.toLowerCase() === actLower;
          const matchesActionType = item.actionType.toLowerCase() === actLower;

          const isWarrantyEndingAction = (
            HISTORY_PAGE_CONSTANTS.ACTION_FILTER_KEYWORDS.WARRANTY_ENDING as readonly string[]
          ).includes(actLower);
          const isWarrantyExpiredAction = (
            HISTORY_PAGE_CONSTANTS.ACTION_FILTER_KEYWORDS.WARRANTY_EXPIRED as readonly string[]
          ).includes(actLower);
          const isMaintenanceDueAction = (
            HISTORY_PAGE_CONSTANTS.ACTION_FILTER_KEYWORDS.MAINTENANCE_DUE as readonly string[]
          ).includes(actLower);

          let matchesWarrantyAction = false;
          let matchesMaintenanceDueAction = false;
          if (isWarrantyEndingAction) {
            matchesWarrantyAction =
              item.actionType === HISTORY_PAGE_CONSTANTS.ACTION_TYPES.WARRANTY_EXPIRING_SOON ||
              item.metadata?.warrantyStatus ===
                HISTORY_PAGE_CONSTANTS.WARRANTY_STATUSES.EXPIRING_SOON ||
              item.statusBadge?.label
                .toLowerCase()
                .includes(HISTORY_PAGE_CONSTANTS.KEYWORDS.EXPIRING) === true;
          } else if (isWarrantyExpiredAction) {
            matchesWarrantyAction =
              item.actionType === HISTORY_PAGE_CONSTANTS.ACTION_TYPES.WARRANTY_EXPIRED ||
              item.metadata?.warrantyStatus === HISTORY_PAGE_CONSTANTS.WARRANTY_STATUSES.EXPIRED ||
              item.statusBadge?.label.toLowerCase() === HISTORY_PAGE_CONSTANTS.KEYWORDS.EXPIRED;
          } else if (isMaintenanceDueAction) {
            matchesMaintenanceDueAction =
              item.actionType === HISTORY_PAGE_CONSTANTS.ACTION_TYPES.MAINTENANCE_DUE ||
              item.metadata?.isMaintenanceAlert === true ||
              item.action.toLowerCase().includes(HISTORY_PAGE_CONSTANTS.KEYWORDS.MAINTENANCE_DUE) ||
              item.statusBadge?.label
                .toLowerCase()
                .includes(HISTORY_PAGE_CONSTANTS.KEYWORDS.MAINTENANCE) === true;
          }

          if (
            !matchesStatus &&
            !matchesAction &&
            !matchesActionType &&
            !matchesWarrantyAction &&
            !matchesMaintenanceDueAction
          ) {
            return false;
          }
        }

        // 3. Warranty status filter
        if (warrantyFilter !== HISTORY_PAGE_CONSTANTS.WARRANTY_FILTERS.ALL) {
          const isEndingFilter =
            warrantyFilter === HISTORY_PAGE_CONSTANTS.WARRANTY_FILTERS.ENDING ||
            warrantyFilter === HISTORY_PAGE_CONSTANTS.WARRANTY_FILTERS.DAYS_30 ||
            warrantyFilter === HISTORY_PAGE_CONSTANTS.WARRANTY_FILTERS.EXPIRING_SOON;
          const isExpiredFilter =
            warrantyFilter === HISTORY_PAGE_CONSTANTS.WARRANTY_FILTERS.EXPIRED;

          if (isEndingFilter) {
            const isDirectEndingAlert =
              item.actionType === HISTORY_PAGE_CONSTANTS.ACTION_TYPES.WARRANTY_EXPIRING_SOON ||
              item.metadata?.warrantyStatus ===
                HISTORY_PAGE_CONSTANTS.WARRANTY_STATUSES.EXPIRING_SOON ||
              (item.action.toLowerCase().includes(HISTORY_PAGE_CONSTANTS.KEYWORDS.WARRANTY) &&
                (item.action.toLowerCase().includes(HISTORY_PAGE_CONSTANTS.KEYWORDS.EXPIRING) ||
                  item.action.toLowerCase().includes(HISTORY_PAGE_CONSTANTS.KEYWORDS.ENDING))) ||
              item.statusBadge?.label
                .toLowerCase()
                .includes(HISTORY_PAGE_CONSTANTS.KEYWORDS.EXPIRING) === true;

            const asset =
              item.category === HISTORY_PAGE_CONSTANTS.CATEGORIES.ASSET ||
              item.entityType === HISTORY_PAGE_CONSTANTS.ENTITY_TYPES.ASSET
                ? assetMap.get(item.entityId) ||
                  (item.metadata?.assetId ? assetMap.get(String(item.metadata.assetId)) : undefined)
                : undefined;

            const matchesAssetEnding =
              (asset &&
                matchesWarrantyFilter(
                  asset.warrantyExpiry,
                  HISTORY_PAGE_CONSTANTS.WARRANTY_FILTERS.DAYS_30,
                )) ||
              (item.metadata?.warrantyExpiry &&
                matchesWarrantyFilter(
                  String(item.metadata.warrantyExpiry),
                  HISTORY_PAGE_CONSTANTS.WARRANTY_FILTERS.DAYS_30,
                ));

            if (!isDirectEndingAlert && !matchesAssetEnding) {
              return false;
            }
          } else if (isExpiredFilter) {
            const isDirectExpiredAlert =
              item.actionType === HISTORY_PAGE_CONSTANTS.ACTION_TYPES.WARRANTY_EXPIRED ||
              item.metadata?.warrantyStatus === HISTORY_PAGE_CONSTANTS.WARRANTY_STATUSES.EXPIRED ||
              (item.action.toLowerCase().includes(HISTORY_PAGE_CONSTANTS.KEYWORDS.WARRANTY) &&
                item.action.toLowerCase().includes(HISTORY_PAGE_CONSTANTS.KEYWORDS.EXPIRED)) ||
              item.statusBadge?.label.toLowerCase() === HISTORY_PAGE_CONSTANTS.KEYWORDS.EXPIRED;

            const asset =
              item.category === HISTORY_PAGE_CONSTANTS.CATEGORIES.ASSET ||
              item.entityType === HISTORY_PAGE_CONSTANTS.ENTITY_TYPES.ASSET
                ? assetMap.get(item.entityId) ||
                  (item.metadata?.assetId ? assetMap.get(String(item.metadata.assetId)) : undefined)
                : undefined;

            const matchesAssetExpired =
              (asset &&
                matchesWarrantyFilter(
                  asset.warrantyExpiry,
                  HISTORY_PAGE_CONSTANTS.WARRANTY_FILTERS.EXPIRED,
                )) ||
              (item.metadata?.warrantyExpiry &&
                matchesWarrantyFilter(
                  String(item.metadata.warrantyExpiry),
                  HISTORY_PAGE_CONSTANTS.WARRANTY_FILTERS.EXPIRED,
                ));

            if (!isDirectExpiredAlert && !matchesAssetExpired) {
              return false;
            }
          }
        }

        // 4. Search query filter
        if (searchQuery) {
          const matchTitle = item.title.toLowerCase().includes(searchQuery);
          const matchDesc = item.description.toLowerCase().includes(searchQuery);
          const matchEntity =
            item.entityName.toLowerCase().includes(searchQuery) ||
            item.entityId.toLowerCase().includes(searchQuery);
          const actorName = item.actor.name;
          const actorRole = item.actor.role;
          const matchActor =
            actorName.toLowerCase().includes(searchQuery) ||
            actorRole.toLowerCase().includes(searchQuery);
          const matchDept = item.department?.toLowerCase().includes(searchQuery) ?? false;
          const matchLoc = item.location?.toLowerCase().includes(searchQuery) ?? false;

          if (!matchTitle && !matchDesc && !matchEntity && !matchActor && !matchDept && !matchLoc) {
            return false;
          }
        }

        return true;
      })
      .sort((firstRecord, secondRecord) => {
        const timeA = new Date(firstRecord.timestamp).getTime();
        const timeB = new Date(secondRecord.timestamp).getTime();
        return sortOrder === HISTORY_PAGE_CONSTANTS.SORT_ORDERS.NEWEST
          ? timeB - timeA
          : timeA - timeB;
      });
  }, [activities, activeTab, search, actionFilter, warrantyFilter, sortOrder, assetMap]);

  if (user?.role === HISTORY_PAGE_CONSTANTS.ROLES.EMPLOYEE) {
    return <Navigate to={HISTORY_PAGE_CONSTANTS.PATHS.EMPLOYEE_HISTORY} replace />;
  }

  return (
    <div
      data-testid={HISTORY_PAGE_CONSTANTS.TEST_IDS.PAGE}
      className={HISTORY_PAGE_CONSTANTS.STYLES.CONTAINER}
    >
      {/* 1. Page Header */}
      <HistoryHeader filteredRecords={filteredRecords} activeTab={activeTab} />

      {/* 2. KPI Cards */}
      <HistoryKpiCards />

      {/* 3. Filter Bar with Tabs and Unread Badges */}
      <HistoryFilterBar
        activeTab={activeTab}
        onTabChange={(tab) => {
          startTransition(() => {
            setActiveTab(tab);
          });
        }}
        search={search}
        onSearchChange={(query) => {
          startTransition(() => {
            setSearch(query);
          });
        }}
        actionFilter={actionFilter}
        onActionFilterChange={(action) => {
          startTransition(() => {
            setActionFilter(action);
          });
        }}
        warrantyFilter={warrantyFilter}
        onWarrantyFilterChange={(wFilter) => {
          startTransition(() => {
            setWarrantyFilter(wFilter);
          });
        }}
        sortOrder={sortOrder}
        onSortOrderChange={(order) => {
          startTransition(() => {
            setSortOrder(order);
          });
        }}
      />

      {/* 4. History Logs Table */}
      <HistoryTable
        records={filteredRecords}
        onClearFilters={handleClearFilters}
        isPending={isPending}
      />
    </div>
  );
}

export default HistoryPage;
