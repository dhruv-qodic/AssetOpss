import { useState, useMemo, useTransition } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { getEmployeeHistoryRecords } from '@/utils/activityFiltering';
import {
  EMPLOYEE_HISTORY_PAGE_CONSTANTS,
  type EmployeeHistoryCategory,
} from '@/pages/constants/EmployeeHistoryPage.constants';
import EmployeeHistoryHeader from '@/components/employee/EmployeeHistoryHeader';
import EmployeeHistoryKpiCards from '@/components/employee/EmployeeHistoryKpiCards';
import EmployeeHistoryFilterBar from '@/components/employee/EmployeeHistoryFilterBar';
import EmployeeHistoryTable from '@/components/employee/EmployeeHistoryTable';
import type { HistoryRecord } from '@/types/activity';

/**
 * @description: Activity audit trail and history page for Employee Portal displaying personal requisitions, issue reports, hardware returns, and profile updates
 * @returns {JSX.Element} Employee history page view
 */
export default function EmployeeHistoryPage() {
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState<EmployeeHistoryCategory>(
    EMPLOYEE_HISTORY_PAGE_CONSTANTS.DEFAULTS.TAB,
  );
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<string>(
    EMPLOYEE_HISTORY_PAGE_CONSTANTS.DEFAULTS.ACTION_FILTER,
  );
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>(
    EMPLOYEE_HISTORY_PAGE_CONSTANTS.DEFAULTS.SORT_ORDER,
  );

  const user = useAuthStore((state) => state.user);
  const activities = useActivityStore((state) => state.activities);
  const assets = useAssetStore((state) => state.assets);
  const requests = useEmployeePortalStore((state) => state.requests);

  // 1. Filter all activities to only those relevant to current employee
  const employeeRecords = useMemo(() => {
    return getEmployeeHistoryRecords(activities, user, assets, requests);
  }, [activities, user, assets, requests]);

  /**
   * Helper checking whether a record belongs to a specific category tab
   */
  const matchCategoryTab = (record: HistoryRecord, category: EmployeeHistoryCategory): boolean => {
    switch (category) {
      case 'requests':
        return (
          record.metadata?.workflowMode === 'NEW_ASSET' ||
          record.action.toLowerCase().includes('request') ||
          (record.actionType === 'created' && record.category === 'asset')
        );
      case 'issues':
        return (
          record.metadata?.workflowMode === 'REPORT_ISSUE' ||
          record.action.toLowerCase().includes('issue') ||
          record.actionType === 'maintenance'
        );
      case 'allocations':
        return (
          record.category === 'allocation' ||
          record.actionType.includes('return') ||
          record.actionType.includes('allocat') ||
          record.action.toLowerCase().includes('returned') ||
          record.action.toLowerCase().includes('allocated')
        );
      case 'profile':
        return record.category === 'employee' || record.action.toLowerCase().includes('profile');
      case 'all':
      default:
        return true;
    }
  };

  // 2. Tab counts and unread badges
  const { tabCounts, tabUnreadCounts } = useMemo(() => {
    const counts: Record<EmployeeHistoryCategory, number> = {
      all: employeeRecords.length,
      requests: 0,
      issues: 0,
      allocations: 0,
      profile: 0,
    };

    const unreads: Record<EmployeeHistoryCategory, number> = {
      all: 0,
      requests: 0,
      issues: 0,
      allocations: 0,
      profile: 0,
    };

    for (const record of employeeRecords) {
      if (record.isUnread) unreads.all++;

      if (matchCategoryTab(record, 'requests')) {
        counts.requests++;
        if (record.isUnread) unreads.requests++;
      }
      if (matchCategoryTab(record, 'issues')) {
        counts.issues++;
        if (record.isUnread) unreads.issues++;
      }
      if (matchCategoryTab(record, 'allocations')) {
        counts.allocations++;
        if (record.isUnread) unreads.allocations++;
      }
      if (matchCategoryTab(record, 'profile')) {
        counts.profile++;
        if (record.isUnread) unreads.profile++;
      }
    }

    return { tabCounts: counts, tabUnreadCounts: unreads };
  }, [employeeRecords]);

  // 3. Filtered and sorted records for table view
  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();

    return employeeRecords
      .filter((record) => {
        // Tab Category filter
        if (activeTab !== 'all' && !matchCategoryTab(record, activeTab)) {
          return false;
        }

        // Action Filter dropdown
        if (actionFilter !== 'all') {
          const actLower = actionFilter.toLowerCase();
          const matchesAction = record.action.toLowerCase().includes(actLower);
          const matchesBadge = record.statusBadge?.label.toLowerCase().includes(actLower);
          const matchesActionType = record.actionType.toLowerCase().includes(actLower);

          if (!matchesAction && !matchesBadge && !matchesActionType) {
            return false;
          }
        }

        // Search query filter
        if (query) {
          const matchTitle = record.title.toLowerCase().includes(query);
          const matchDesc = record.description.toLowerCase().includes(query);
          const matchEntity =
            record.entityName.toLowerCase().includes(query) ||
            record.entityId.toLowerCase().includes(query);
          const matchAction = record.action.toLowerCase().includes(query);
          const matchDept = record.department?.toLowerCase().includes(query) ?? false;
          const matchLoc = record.location?.toLowerCase().includes(query) ?? false;

          if (
            !matchTitle &&
            !matchDesc &&
            !matchEntity &&
            !matchAction &&
            !matchDept &&
            !matchLoc
          ) {
            return false;
          }
        }

        return true;
      })
      .sort((itemA, itemB) => {
        const timeA = new Date(itemA.timestamp).getTime();
        const timeB = new Date(itemB.timestamp).getTime();
        return sortOrder === 'newest' ? timeB - timeA : timeA - timeB;
      });
  }, [employeeRecords, activeTab, actionFilter, search, sortOrder]);

  const handleClearFilters = () => {
    startTransition(() => {
      setSearch('');
      setActionFilter('all');
      setActiveTab('all');
    });
  };

  return (
    <div
      data-testid="employee-history-page"
      className="flex-1 p-4 sm:p-6 lg:p-7 space-y-6 max-w-[1400px] w-full mx-auto animate-in fade-in duration-200 text-left"
    >
      {/* 1. Page Header */}
      <EmployeeHistoryHeader
        records={filteredRecords}
        onRefresh={() => {
          // Trigger state re-evaluation
        }}
      />

      {/* 2. Top Summary KPI Cards */}
      <EmployeeHistoryKpiCards records={employeeRecords} />

      {/* 3. Filter Bar */}
      <EmployeeHistoryFilterBar
        activeTab={activeTab}
        onTabChange={(tab) => {
          startTransition(() => {
            setActiveTab(tab);
          });
        }}
        search={search}
        onSearchChange={(q) => {
          startTransition(() => {
            setSearch(q);
          });
        }}
        actionFilter={actionFilter}
        onActionFilterChange={(act) => {
          startTransition(() => {
            setActionFilter(act);
          });
        }}
        sortOrder={sortOrder}
        onSortOrderChange={(order) => {
          startTransition(() => {
            setSortOrder(order);
          });
        }}
        onClearFilters={handleClearFilters}
        tabCounts={tabCounts}
        tabUnreadCounts={tabUnreadCounts}
      />

      {/* 4. History Logs Table */}
      <EmployeeHistoryTable
        records={filteredRecords}
        onClearFilters={handleClearFilters}
        isPending={isPending}
      />
    </div>
  );
}
