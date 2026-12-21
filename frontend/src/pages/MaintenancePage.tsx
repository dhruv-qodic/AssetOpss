import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/common/PageHeader';
import { Pagination } from '@/components/common/Pagination';
import { Wrench, Plus } from 'lucide-react';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { useAuthStore } from '@/store/useAuthStore';
import { MaintenanceSummaryCards } from '@/components/maintenance/MaintenanceSummaryCards';
import { MaintenanceFiltersBar } from '@/components/maintenance/MaintenanceFiltersBar';
import { MaintenanceTable } from '@/components/maintenance/MaintenanceTable';
import { CreateMaintenanceTicketModal } from '@/components/maintenance/CreateMaintenanceTicketModal';
import { MaintenanceTicketDetailsModal } from '@/components/maintenance/MaintenanceTicketDetailsModal';
import { DeleteMaintenanceTicketModal } from '@/components/maintenance/DeleteMaintenanceTicketModal';
import { toast } from 'sonner';
import { MAINTENANCE_PAGE_CONSTANTS } from '@/pages/constants/MaintenancePage.constants';
import { isTicketOverdue } from '@/utils/maintenance';
import type { MaintenanceStatus } from '@/types/maintenance';

/**
 * @description: Maintenance ticketing and asset repairs page with status metrics and filtering
 * @returns {React.ReactElement} Maintenance page component JSX
 */
export function MaintenancePage() {
  const { t: translateMaintenance } = useTranslation('maintenance');
  const tickets = useMaintenanceStore((state) => state.tickets);
  const isLoading = useMaintenanceStore((state) => state.isLoading);
  const error = useMaintenanceStore((state) => state.error);
  const openCreateModal = useMaintenanceStore((state) => state.openCreateModal);
  const getAssetForTicket = useMaintenanceStore((state) => state.getAssetForTicket);
  const fetchTickets = useMaintenanceStore((state) => state.fetchTickets);
  const accessToken = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    if (accessToken) {
      void fetchTickets();
    }
  }, [accessToken, fetchTickets]);

  // UI Controls State
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<
    | MaintenanceStatus
    | typeof MAINTENANCE_PAGE_CONSTANTS.FILTERS.OVERDUE
    | typeof MAINTENANCE_PAGE_CONSTANTS.FILTERS.ALL
  >(MAINTENANCE_PAGE_CONSTANTS.FILTERS.ALL);
  const [categoryFilter, setCategoryFilter] = useState<string>(
    MAINTENANCE_PAGE_CONSTANTS.FILTERS.ALL,
  );
  const [currentPage, setCurrentPage] = useState(1);

  // Summary counts computed from store
  const getStats = useMaintenanceStore((state) => state.getStats);
  const counts = getStats();

  /**
   * @description: Update ticket search query and reset pagination to page 1
   * @param {string} val - New search string
   * @returns {void}
   */
  const handleSearchChange = (val: string) => {
    setSearch(val);
    setCurrentPage(1);
  };

  /**
   * @description: Filter tickets by status and reset pagination to page 1
   * @param {MaintenanceStatus | 'Overdue' | 'All'} val - Selected status filter
   * @returns {void}
   */
  const handleStatusFilterChange = (val: MaintenanceStatus | 'Overdue' | 'All') => {
    setStatusFilter(val);
    setCurrentPage(1);
  };

  /**
   * @description: Filter tickets by asset category and reset pagination to page 1
   * @param {string} val - Selected category filter
   * @returns {void}
   */
  const handleCategoryFilterChange = (val: string) => {
    setCategoryFilter(val);
    setCurrentPage(1);
  };

  /**
   * @description: Clear all maintenance filters and reset to first page
   * @returns {void}
   */
  const handleClearFilters = () => {
    if (
      search.trim() !== '' ||
      statusFilter !== MAINTENANCE_PAGE_CONSTANTS.FILTERS.ALL ||
      categoryFilter !== MAINTENANCE_PAGE_CONSTANTS.FILTERS.ALL
    ) {
      toast.info(
        translateMaintenance('toasts.filtersReset', {
          defaultValue: MAINTENANCE_PAGE_CONSTANTS.TOASTS.FILTERS_RESET,
        }),
      );
    }
    setSearch('');
    setStatusFilter(MAINTENANCE_PAGE_CONSTANTS.FILTERS.ALL);
    setCategoryFilter(MAINTENANCE_PAGE_CONSTANTS.FILTERS.ALL);
    setCurrentPage(1);
  };

  // Filter tickets by Status (including Overdue), Asset Category, and Search term
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      // 1. Status Filter
      if (statusFilter !== MAINTENANCE_PAGE_CONSTANTS.FILTERS.ALL) {
        if (statusFilter === MAINTENANCE_PAGE_CONSTANTS.FILTERS.OVERDUE) {
          const isOverdue =
            (ticket.status as string) === MAINTENANCE_PAGE_CONSTANTS.FILTERS.OVERDUE ||
            isTicketOverdue(ticket);
          if (!isOverdue) return false;
        } else if (ticket.status !== statusFilter) {
          return false;
        }
      }

      // 2. Category Filter
      if (categoryFilter !== MAINTENANCE_PAGE_CONSTANTS.FILTERS.ALL) {
        const ticketCategory = ticket.assetCategory || getAssetForTicket(ticket)?.category;
        if (!ticketCategory || ticketCategory.toLowerCase() !== categoryFilter.toLowerCase()) {
          return false;
        }
      }

      // 3. Search Filter
      const term = search.trim().toLowerCase();
      if (term) {
        const asset = getAssetForTicket(ticket);
        const ticketId = ticket.ticketId || '';
        const title = ticket.title || '';
        const description = ticket.description || '';
        const technician = ticket.assignedTechnician || '';
        const assetName = ticket.assetName || asset?.name || '';
        const assetId = ticket.assetId || asset?.id || '';
        const assetCode = asset?.assetId || ticket.assetDisplayId || '';
        const category = ticket.assetCategory || asset?.category || '';
        const location = ticket.assetLocation || asset?.location || '';

        const matches =
          ticketId.toLowerCase().includes(term) ||
          title.toLowerCase().includes(term) ||
          description.toLowerCase().includes(term) ||
          technician.toLowerCase().includes(term) ||
          assetName.toLowerCase().includes(term) ||
          assetId.toLowerCase().includes(term) ||
          assetCode.toLowerCase().includes(term) ||
          category.toLowerCase().includes(term) ||
          location.toLowerCase().includes(term);

        if (!matches) return false;
      }

      return true;
    });
  }, [tickets, statusFilter, categoryFilter, search, getAssetForTicket]);

  const isFiltered =
    search.trim() !== '' ||
    statusFilter !== MAINTENANCE_PAGE_CONSTANTS.FILTERS.ALL ||
    categoryFilter !== MAINTENANCE_PAGE_CONSTANTS.FILTERS.ALL;

  // Pagination calculations
  const PAGE_SIZE = MAINTENANCE_PAGE_CONSTANTS.PAGINATION.PAGE_SIZE;
  const totalFiltered = filteredTickets.length;
  const totalCount = tickets.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / PAGE_SIZE));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = totalFiltered === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, totalFiltered);
  const paginatedTickets = filteredTickets.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] mx-auto w-full text-left">
      {/* 1. Consistent AssetOps Dashboard-style Header */}
      <PageHeader
        title={translateMaintenance('title', {
          defaultValue: MAINTENANCE_PAGE_CONSTANTS.HEADER.TITLE,
        })}
        subtitle={translateMaintenance('subtitle', {
          defaultValue: MAINTENANCE_PAGE_CONSTANTS.HEADER.SUBTITLE,
        })}
        icon={Wrench}
        iconBg={MAINTENANCE_PAGE_CONSTANTS.STYLES.HEADER_ICON_BG}
      >
        <Button
          type="button"
          onClick={() => openCreateModal()}
          data-testid={MAINTENANCE_PAGE_CONSTANTS.TEST_IDS.CREATE_BUTTON}
          className="h-10 px-5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs sm:text-sm font-semibold rounded-xl shadow-sm shadow-primary/20 transition-all flex items-center gap-1.5 cursor-pointer active:scale-[0.98]"
        >
          <Plus className="size-4 stroke-[2.5]" />
          <span>
            {translateMaintenance('createButton', {
              defaultValue: MAINTENANCE_PAGE_CONSTANTS.HEADER.CREATE_BUTTON,
            })}
          </span>
        </Button>
      </PageHeader>

      {/* 2. Summary Metric KPI Cards (Open, In Progress, Overdue, Completed) */}
      <MaintenanceSummaryCards
        counts={counts}
        activeStatusFilter={statusFilter}
        onStatusClick={handleStatusFilterChange}
      />

      {/* 3. Main Data Container: Filter Toolbar + Tickets Table + Pagination */}
      <div className="space-y-4">
        {/* Filters Toolbar */}
        <MaintenanceFiltersBar
          search={search}
          onSearchChange={handleSearchChange}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusFilterChange}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={handleCategoryFilterChange}
          onClearFilters={handleClearFilters}
          totalFiltered={totalFiltered}
          totalCount={totalCount}
        />

        {/* Tickets Table Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
          <MaintenanceTable
            tickets={paginatedTickets}
            isLoading={isLoading}
            error={error}
            onCreateTicket={() => openCreateModal()}
            onClearFilters={handleClearFilters}
            isFiltered={isFiltered}
          />

          {/* Pagination UI */}
          {totalFiltered > 0 && (
            <Pagination
              totalFiltered={totalFiltered}
              startIndex={startIndex}
              endIndex={endIndex}
              totalPages={totalPages}
              currentPage={safePage}
              onPageChange={setCurrentPage}
              entityLabel={translateMaintenance('pagination.tickets', {
                defaultValue: MAINTENANCE_PAGE_CONSTANTS.PAGINATION.ENTITY_LABEL,
              })}
              className="px-4 py-3.5 border-t border-slate-100 dark:border-slate-800"
            />
          )}
        </div>
      </div>

      {/* Static Modals for Creation, Ticket Details, and Delete Confirmation */}
      <CreateMaintenanceTicketModal />
      <MaintenanceTicketDetailsModal />
      <DeleteMaintenanceTicketModal />
    </div>
  );
}

export default MaintenancePage;
