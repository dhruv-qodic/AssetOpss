import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  EmployeeRequestFilterDropdown,
  type EmployeeRequestMultiFilters,
} from '@/components/employee/EmployeeRequestFilterDropdown';

describe('EmployeeRequestFilterDropdown Component', () => {
  const initialFilters: EmployeeRequestMultiFilters = {
    categories: [],
    statuses: [],
    priorities: [],
    dateRange: 'ALL',
    workflowMode: 'ALL',
  };

  it('renders trigger button with filter icon and label', () => {
    render(
      <EmployeeRequestFilterDropdown
        filters={initialFilters}
        onApplyFilters={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    const triggerBtn = screen.getByRole('button', { name: /Open filter popover/i });
    expect(triggerBtn).toBeInTheDocument();
    expect(triggerBtn).toHaveTextContent('Filter');
  });

  it('opens the multi-tab filter popover dialog with all tabs when clicked', () => {
    render(
      <EmployeeRequestFilterDropdown
        filters={initialFilters}
        onApplyFilters={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    const triggerBtn = screen.getByRole('button', { name: /Open filter popover/i });
    fireEvent.click(triggerBtn);

    // Dialog header
    const dialog = screen.getByRole('dialog', { name: /Filter panel/i });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(screen.getByText('0 Selected')).toBeInTheDocument();

    // Tabs
    expect(screen.getByRole('button', { name: /Category/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Status/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Priority/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Date Range/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Request Kind/i })).toBeInTheDocument();

    // Footer actions
    expect(screen.getByRole('button', { name: /Reset Filters/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cancel/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Apply Filters/i })).toBeInTheDocument();
  });

  it('allows toggling category checkboxes and executing Select All and Clear', () => {
    render(
      <EmployeeRequestFilterDropdown
        filters={initialFilters}
        onApplyFilters={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Open filter popover/i }));

    // Select All
    const selectAllBtn = screen.getByRole('button', { name: /Select All/i });
    fireEvent.click(selectAllBtn);
    expect(screen.getByText('7 Selected')).toBeInTheDocument();

    // Clear
    const clearBtn = screen.getByRole('button', { name: /Clear/i });
    fireEvent.click(clearBtn);
    expect(screen.getByText('0 Selected')).toBeInTheDocument();

    // Toggle single category: New Hardware
    const newHardwareLabel = screen.getByText('New Hardware');
    fireEvent.click(newHardwareLabel);
    expect(screen.getByText('1 Selected')).toBeInTheDocument();
  });

  it('switches between tabs and displays facet options with icons', () => {
    render(
      <EmployeeRequestFilterDropdown
        filters={initialFilters}
        onApplyFilters={vi.fn()}
        onResetFilters={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Open filter popover/i }));

    // Switch to Status tab
    const statusTab = screen.getByRole('button', { name: /^Status/i });
    fireEvent.click(statusTab);

    expect(screen.getByText('Request Statuses')).toBeInTheDocument();
    expect(screen.getByText('Pending Review')).toBeInTheDocument();
    expect(screen.getByText('Action Taken')).toBeInTheDocument();
    expect(screen.getByText('Resolved / Closed')).toBeInTheDocument();

    // Switch to Priority tab
    const priorityTab = screen.getByRole('button', { name: /^Priority/i });
    fireEvent.click(priorityTab);

    expect(screen.getByText('Priority Levels')).toBeInTheDocument();
    expect(screen.getByText('Critical Priority')).toBeInTheDocument();
    expect(screen.getByText('High Priority')).toBeInTheDocument();

    // Switch to Date Range tab
    const dateTab = screen.getByRole('button', { name: /Date Range/i });
    fireEvent.click(dateTab);

    expect(screen.getByText('Created Date Range')).toBeInTheDocument();
    expect(screen.getByText('Last 30 Days')).toBeInTheDocument();
  });

  it('commits changes when clicking Apply Filters', () => {
    const handleApplyFilters = vi.fn();

    render(
      <EmployeeRequestFilterDropdown
        filters={initialFilters}
        onApplyFilters={handleApplyFilters}
        onResetFilters={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Open filter popover/i }));

    // Check New Hardware
    fireEvent.click(screen.getByText('New Hardware'));

    // Click Apply Filters
    const applyBtn = screen.getByRole('button', { name: /Apply Filters/i });
    fireEvent.click(applyBtn);

    expect(handleApplyFilters).toHaveBeenCalledWith(
      expect.objectContaining({
        categories: ['NEW_HARDWARE'],
      }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('calls onResetFilters and closes when clicking Reset Filters in footer', () => {
    const handleResetFilters = vi.fn();

    render(
      <EmployeeRequestFilterDropdown
        filters={{
          ...initialFilters,
          categories: ['NEW_HARDWARE'],
        }}
        onApplyFilters={vi.fn()}
        onResetFilters={handleResetFilters}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Open filter popover/i }));

    const resetBtn = screen.getByRole('button', { name: /Reset Filters/i });
    fireEvent.click(resetBtn);

    expect(handleResetFilters).toHaveBeenCalled();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
