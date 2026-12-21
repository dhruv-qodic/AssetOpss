import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AllocationTable } from '@/components/allocations/AllocationTable';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import type { Asset } from '@/types/asset';
import type { Employee } from '@/types/employee';

const mockEmployees: Employee[] = [
  {
    id: 'emp_1',
    employeeId: 'EMP-001',
    firstName: 'Alex',
    lastName: 'Morgan',
    email: 'alex@example.com',
    phone: '+1 555-0101',
    department: 'Marketing',
    position: 'Lead',
    status: 'active',
    type: 'full-time',
    location: 'Headquarters',
    assignedAssets: ['ast_1'],
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

const mockAllocations: Asset[] = [
  {
    id: 'ast_1',
    assetId: 'A1001',
    name: 'MacBook Air M2',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    assignedTo: {
      id: 'emp_1',
      name: 'Alex Morgan',
      department: 'Marketing',
      assignedDate: '2023-06-15',
    },
    serialNumber: 'SN-001',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

describe('AllocationTable Component', () => {
  beforeEach(() => {
    useEmployeeStore.setState({ employees: mockEmployees });
  });

  it('should render loading state when isLoading is true', () => {
    render(<AllocationTable allocations={[]} isLoading={true} />);

    expect(screen.getByText('Loading asset allocations...')).toBeInTheDocument();
  });

  it('should render error state with retry button when error is provided', () => {
    const onRetry = vi.fn();
    render(<AllocationTable allocations={[]} error="Network error occurred" onRetry={onRetry} />);

    expect(screen.getByText('Network error occurred')).toBeInTheDocument();
    const retryBtn = screen.getByRole('button', { name: /try again/i });
    fireEvent.click(retryBtn);

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('should render empty state when allocations array is empty', () => {
    const onNewAllocation = vi.fn();
    render(<AllocationTable allocations={[]} onNewAllocation={onNewAllocation} />);

    expect(screen.getByText('No allocations found')).toBeInTheDocument();
    const newAllocationBtn = screen.getByRole('button', { name: /new allocation/i });
    fireEvent.click(newAllocationBtn);

    expect(onNewAllocation).toHaveBeenCalledTimes(1);
  });

  it('should render table headers and allocated asset data in success state', () => {
    render(<AllocationTable allocations={mockAllocations} />);

    expect(screen.getByText('Allocation ID')).toBeInTheDocument();
    expect(screen.getByText('Asset')).toBeInTheDocument();
    expect(screen.getByText('Employee')).toBeInTheDocument();
    expect(screen.getByText('Department')).toBeInTheDocument();
    expect(screen.getByText('Allocated On')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();

    expect(screen.getByText('MacBook Air M2')).toBeInTheDocument();
    expect(screen.getByText('Alex Morgan')).toBeInTheDocument();
    expect(screen.getByText('Marketing')).toBeInTheDocument();
  });

  it('should open AllocationDetailsModal when clicking on Allocation ID', () => {
    render(<AllocationTable allocations={mockAllocations} />);

    // Allocation ID button
    const allocIdBtn = screen.getByRole('button', { name: 'AL1001' });
    expect(allocIdBtn).toBeInTheDocument();
    expect(allocIdBtn).toHaveClass('font-mono');

    // Click to open details modal
    fireEvent.click(allocIdBtn);

    expect(screen.getByTestId('allocation-details-modal')).toBeInTheDocument();
    expect(screen.getByText('Allocation Details')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /view asset page/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /view employee profile/i })).toBeInTheDocument();

    // Close modal
    const closeBtn = screen.getByRole('button', { name: 'Close' });
    fireEvent.click(closeBtn);
    expect(screen.queryByTestId('allocation-details-modal')).not.toBeInTheDocument();
  });
});
