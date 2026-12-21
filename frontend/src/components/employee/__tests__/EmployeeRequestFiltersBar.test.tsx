import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  EmployeeRequestFiltersBar,
  type EmployeeRequestFilters,
} from '@/components/employee/EmployeeRequestFiltersBar';
import { matchesDateRange } from '@/components/employee/constants/EmployeeRequestFiltersBar.constants';

describe('EmployeeRequestFiltersBar Component', () => {
  const initialFilters: EmployeeRequestFilters = {
    search: '',
    status: 'ALL',
    type: 'ALL',
    priority: 'ALL',
    dateRange: 'ALL',
    workflowMode: 'ALL',
  };

  it('renders search input and filter popover button on the clean toolbar', () => {
    render(
      <EmployeeRequestFiltersBar
        filters={initialFilters}
        onSearchChange={vi.fn()}
        onStatusChange={vi.fn()}
        onTypeChange={vi.fn()}
        onPriorityChange={vi.fn()}
        onDateRangeChange={vi.fn()}
        onWorkflowModeChange={vi.fn()}
        onResetFilters={vi.fn()}
        totalFiltered={12}
        totalCount={12}
      />,
    );

    // Search input
    expect(
      screen.getByPlaceholderText(/Search by request ID, title, asset, or description/i),
    ).toBeInTheDocument();

    // Reusable Filter Popover trigger button matching the screenshot design
    expect(screen.getByRole('button', { name: /Open filter popover/i })).toBeInTheDocument();

    // Quick dropdowns are removed from the toolbar (consolidated inside the filter dialog)
    expect(screen.queryByRole('combobox', { name: /Filter by Status/i })).not.toBeInTheDocument();
    expect(
      screen.queryByRole('combobox', { name: /Filter by Date Range/i }),
    ).not.toBeInTheDocument();

    // Showing count
    expect(screen.getByText(/Showing/i)).toHaveTextContent('Showing 12 of 12 requests');
  });

  it('calls onSearchChange when typing into the search input', () => {
    const handleSearchChange = vi.fn();

    render(
      <EmployeeRequestFiltersBar
        filters={initialFilters}
        onSearchChange={handleSearchChange}
        onStatusChange={vi.fn()}
        onTypeChange={vi.fn()}
        onPriorityChange={vi.fn()}
        onDateRangeChange={vi.fn()}
        onWorkflowModeChange={vi.fn()}
        onResetFilters={vi.fn()}
        totalFiltered={5}
        totalCount={10}
      />,
    );

    const input = screen.getByPlaceholderText(/Search by request ID/i);
    fireEvent.change(input, { target: { value: 'Monitor' } });

    expect(handleSearchChange).toHaveBeenCalledWith('Monitor');
  });

  it('shows clear button and Reset Filters button when active filters exist', () => {
    const handleResetFilters = vi.fn();
    const handleSearchChange = vi.fn();

    render(
      <EmployeeRequestFiltersBar
        filters={{
          ...initialFilters,
          search: 'Laptop',
          status: 'PENDING',
        }}
        onSearchChange={handleSearchChange}
        onStatusChange={vi.fn()}
        onTypeChange={vi.fn()}
        onPriorityChange={vi.fn()}
        onDateRangeChange={vi.fn()}
        onWorkflowModeChange={vi.fn()}
        onResetFilters={handleResetFilters}
        totalFiltered={2}
        totalCount={10}
      />,
    );

    // Reset button should be visible
    const resetBtn = screen.getByRole('button', { name: /Reset Filters/i });
    expect(resetBtn).toBeInTheDocument();
    fireEvent.click(resetBtn);
    expect(handleResetFilters).toHaveBeenCalled();

    // Clear search button should be visible
    const clearSearchBtn = screen.getByTestId('clear-request-search');
    expect(clearSearchBtn).toBeInTheDocument();
    fireEvent.click(clearSearchBtn);
    expect(handleSearchChange).toHaveBeenCalledWith('');
  });

  it('renders View Mode switcher and Page Size dropdown when props are supplied', () => {
    const handleViewModeChange = vi.fn();
    const handlePageSizeChange = vi.fn();

    render(
      <EmployeeRequestFiltersBar
        filters={initialFilters}
        onSearchChange={vi.fn()}
        onStatusChange={vi.fn()}
        onTypeChange={vi.fn()}
        onPriorityChange={vi.fn()}
        onDateRangeChange={vi.fn()}
        onWorkflowModeChange={vi.fn()}
        onResetFilters={vi.fn()}
        totalFiltered={20}
        totalCount={20}
        pageSize={10}
        onPageSizeChange={handlePageSizeChange}
        viewMode="table"
        onViewModeChange={handleViewModeChange}
      />,
    );

    const gridBtn = screen.getByLabelText(/Grid View/i);
    expect(gridBtn).toBeInTheDocument();
    fireEvent.click(gridBtn);
    expect(handleViewModeChange).toHaveBeenCalledWith('grid');
  });

  describe('matchesDateRange helper', () => {
    it('accurately filters by date windows', () => {
      const now = new Date();
      const todayIso = now.toISOString();

      const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString();
      const fortyDaysAgo = new Date(now.getTime() - 40 * 24 * 60 * 60 * 1000).toISOString();

      expect(matchesDateRange(todayIso, 'TODAY')).toBe(true);
      expect(matchesDateRange(threeDaysAgo, 'TODAY')).toBe(false);

      expect(matchesDateRange(threeDaysAgo, 'LAST_7_DAYS')).toBe(true);
      expect(matchesDateRange(fortyDaysAgo, 'LAST_7_DAYS')).toBe(false);

      expect(matchesDateRange(fortyDaysAgo, 'LAST_90_DAYS')).toBe(true);
      expect(matchesDateRange(todayIso, 'ALL')).toBe(true);
    });

    it('accurately filters by custom start and end date range', () => {
      const targetDate = '2026-05-15T12:00:00Z';
      expect(matchesDateRange(targetDate, 'ALL', '2026-05-01', '2026-05-31')).toBe(true);
      expect(matchesDateRange(targetDate, 'ALL', '2026-06-01', '2026-06-30')).toBe(false);
      expect(matchesDateRange(targetDate, 'ALL', '2026-01-01', '2026-05-14')).toBe(false);
    });
  });
});
