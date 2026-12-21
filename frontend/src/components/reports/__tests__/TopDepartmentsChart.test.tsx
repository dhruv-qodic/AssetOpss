import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TopDepartmentsChart } from '@/components/reports/TopDepartmentsChart';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import type { Asset } from '@/types/asset';
import type { Employee } from '@/types/employee';

const mockEmployees: Employee[] = [
  {
    id: 'emp-1',
    employeeId: 'EMP-01',
    firstName: 'Sarah',
    lastName: 'Connor',
    email: 'sarah@example.com',
    department: 'IT',
    position: 'Engineer',
    status: 'active',
    type: 'full-time',
    phone: '1234567890',
    assignedAssets: ['ast-1'],
    location: 'Headquarters',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
  {
    id: 'emp-2',
    employeeId: 'EMP-02',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    department: 'Finance',
    position: 'Accountant',
    status: 'active',
    type: 'full-time',
    phone: '1234567890',
    assignedAssets: ['ast-2'],
    location: 'Headquarters',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

const mockAssets: Asset[] = [
  {
    id: 'ast-1',
    assetId: 'A101',
    name: 'MacBook Pro 16',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    purchaseCost: 2500,
    serialNumber: 'SN-01',
    assignedTo: { id: 'emp-1', name: 'Sarah Connor', department: 'IT', assignedDate: '2023-01-01' },
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'ast-2',
    assetId: 'A102',
    name: 'Dell XPS 15',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseDate: '2023-02-01',
    purchaseCost: 2000,
    serialNumber: 'SN-02',
    assignedTo: {
      id: 'emp-2',
      name: 'John Doe',
      department: 'Finance',
      assignedDate: '2023-02-01',
    },
    createdAt: '2023-02-01T00:00:00Z',
    updatedAt: '2023-02-01T00:00:00Z',
  },
];

describe('TopDepartmentsChart Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useEmployeeStore.setState({ employees: mockEmployees });
    useAssetStore.setState({ assets: mockAssets });
  });

  it('should render chart title, top department bars, and total allocated summary', () => {
    render(<TopDepartmentsChart />);

    expect(screen.getByText('Top Departments')).toBeInTheDocument();
    expect(screen.getByText('IT')).toBeInTheDocument();
    expect(screen.getByText('Finance')).toBeInTheDocument();
    expect(screen.getByText(/2 Allocated/i)).toBeInTheDocument();
  });

  it('should apply highlighting to the selected department', () => {
    render(<TopDepartmentsChart selectedDepartment="IT" />);

    const itDepartmentText = screen.getByText('IT');
    expect(itDepartmentText).toHaveClass('text-primary');
  });

  it('should handle zero allocated assets gracefully with 0%', () => {
    useAssetStore.setState({ assets: [] });

    render(<TopDepartmentsChart />);

    expect(screen.getByText(/0 Allocated/i)).toBeInTheDocument();
  });
});
