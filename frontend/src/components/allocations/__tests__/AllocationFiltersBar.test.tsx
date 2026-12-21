import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AllocationFiltersBar } from '@/components/allocations/AllocationFiltersBar';
import type { Employee } from '@/types/employee';

const mockEmployees: Employee[] = [
  {
    id: 'emp_1',
    employeeId: 'EMP-001',
    firstName: 'Sarah',
    lastName: 'Connor',
    email: 'sarah@example.com',
    phone: '+1 555-0101',
    department: 'DevOps',
    position: 'Engineer',
    status: 'active',
    type: 'full-time',
    location: 'Headquarters',
    assignedAssets: ['ast_1'],
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

describe('AllocationFiltersBar Component', () => {
  const defaultProps = {
    search: '',
    onSearchChange: vi.fn(),
    assetCategory: 'All',
    onAssetCategoryChange: vi.fn(),
    employeeFilter: 'All',
    onEmployeeFilterChange: vi.fn(),
    statusFilter: 'All',
    onStatusFilterChange: vi.fn(),
    locationFilter: 'All',
    onLocationFilterChange: vi.fn(),
    onClearFilters: vi.fn(),
    employees: mockEmployees,
  };

  it('should render search input and filter labels', () => {
    render(<AllocationFiltersBar {...defaultProps} />);

    expect(
      screen.getByPlaceholderText(/search by asset, employee, or department\.\.\./i),
    ).toBeInTheDocument();
    expect(screen.getByText('Asset')).toBeInTheDocument();
    expect(screen.getByText('Employee')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Location')).toBeInTheDocument();
  });

  it('should call onSearchChange when typing in search input', () => {
    const onSearchChange = vi.fn();
    render(<AllocationFiltersBar {...defaultProps} onSearchChange={onSearchChange} />);

    const input = screen.getByPlaceholderText(/search by asset, employee, or department\.\.\./i);
    fireEvent.change(input, { target: { value: 'MacBook' } });

    expect(onSearchChange).toHaveBeenCalledWith('MacBook');
  });

  it('should show clear search icon when search is not empty and clear search on click', () => {
    const onSearchChange = vi.fn();
    const { container } = render(
      <AllocationFiltersBar {...defaultProps} search="Laptop" onSearchChange={onSearchChange} />,
    );

    // Search input has clear button with lucide-x
    const clearBtn = container.querySelector('button .lucide-x')?.closest('button');
    expect(clearBtn).toBeInTheDocument();
    if (clearBtn) {
      fireEvent.click(clearBtn);
      expect(onSearchChange).toHaveBeenCalledWith('');
    }
  });

  it('should highlight Clear Filters button when any filter is active and trigger onClearFilters', () => {
    const onClearFilters = vi.fn();
    render(
      <AllocationFiltersBar
        {...defaultProps}
        assetCategory="Laptop"
        onClearFilters={onClearFilters}
      />,
    );

    const clearFiltersBtn = screen.getByRole('button', { name: /clear filters/i });
    expect(clearFiltersBtn).toBeInTheDocument();
    expect(clearFiltersBtn).toHaveClass('text-primary');

    fireEvent.click(clearFiltersBtn);
    expect(onClearFilters).toHaveBeenCalledTimes(1);
  });

  it('should render disabled-style Clear Filters button when all filters are at default values', () => {
    render(<AllocationFiltersBar {...defaultProps} />);

    const clearFiltersBtn = screen.getByRole('button', { name: /clear filters/i });
    expect(clearFiltersBtn).toHaveClass('text-slate-400');
  });
});
