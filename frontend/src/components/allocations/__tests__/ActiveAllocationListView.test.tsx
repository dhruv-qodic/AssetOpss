import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ActiveAllocationListView } from '@/components/allocations/ActiveAllocationListView';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import type { Asset } from '@/types/asset';
import type { Employee } from '@/types/employee';

const mockEmployees: Employee[] = [
  {
    id: 'emp_1',
    employeeId: 'EMP-001',
    firstName: 'Sarah',
    lastName: 'Connor',
    email: 'sarah.connor@example.com',
    department: 'IT',
    position: 'Engineer',
    status: 'active',
    type: 'full-time',
    phone: '1234567890',
    assignedAssets: ['ast_1'],
    location: 'Headquarters',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

const mockAllocations: Asset[] = [
  {
    id: 'ast_1',
    assetId: 'A1001',
    name: 'MacBook Pro 16',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    assignedTo: {
      id: 'emp_1',
      name: 'Sarah Connor',
      department: 'IT',
      assignedDate: '2023-05-10',
    },
    serialNumber: 'SN-001',
    purchaseDate: '2023-01-01',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

describe('ActiveAllocationListView Component', () => {
  beforeEach(() => {
    useEmployeeStore.setState({ employees: mockEmployees });
  });

  it('should render table headers correctly', () => {
    render(<ActiveAllocationListView allocations={mockAllocations} />);

    expect(screen.getByTestId('active-allocations-list-view')).toBeInTheDocument();
    expect(screen.getByText('Allocation ID')).toBeInTheDocument();
    expect(screen.getByText('Asset')).toBeInTheDocument();
    expect(screen.getByText('Assigned Employee')).toBeInTheDocument();
    expect(screen.getByText('Department')).toBeInTheDocument();
    expect(screen.getByText('Location')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Allocated On')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  it('should render allocated asset details and assigned employee information', () => {
    render(<ActiveAllocationListView allocations={mockAllocations} />);

    expect(screen.getByText('MacBook Pro 16')).toBeInTheDocument();
    expect(screen.getByText('Sarah Connor')).toBeInTheDocument();
    expect(screen.getByText('EMP-001')).toBeInTheDocument();
    expect(screen.getByText('IT')).toBeInTheDocument();
    expect(screen.getByText('Headquarters')).toBeInTheDocument();
  });

  it('should render gracefully when allocations array is empty', () => {
    render(<ActiveAllocationListView allocations={[]} />);

    expect(screen.getByTestId('active-allocations-list-view')).toBeInTheDocument();
    expect(screen.queryByText('MacBook Pro 16')).not.toBeInTheDocument();
  });

  it('should render Allocation ID as a clickable button that opens AllocationDetailsModal', () => {
    render(<ActiveAllocationListView allocations={mockAllocations} />);

    const allocBtn = screen.getByRole('button', { name: 'AL1001' });
    expect(allocBtn).toBeInTheDocument();
    expect(allocBtn).toHaveClass('font-mono');

    fireEvent.click(allocBtn);

    expect(screen.getByTestId('allocation-details-modal')).toBeInTheDocument();
    expect(screen.getByText('Allocation Details')).toBeInTheDocument();

    const closeBtn = screen.getByRole('button', { name: 'Close' });
    fireEvent.click(closeBtn);
    expect(screen.queryByTestId('allocation-details-modal')).not.toBeInTheDocument();
  });
});
