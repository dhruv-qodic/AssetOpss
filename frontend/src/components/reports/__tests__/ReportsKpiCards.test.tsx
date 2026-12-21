import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ReportsKpiCards } from '@/components/reports/ReportsKpiCards';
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
  {
    id: 'ast-3',
    assetId: 'A103',
    name: 'Studio Display',
    category: 'Monitor',
    status: 'Available',
    location: 'Headquarters',
    purchaseDate: '2023-03-01',
    purchaseCost: 1500,
    serialNumber: 'SN-03',
    createdAt: '2023-03-01T00:00:00Z',
    updatedAt: '2023-03-01T00:00:00Z',
  },
  {
    id: 'ast-4',
    assetId: 'A104',
    name: 'Broken Printer',
    category: 'Accessories',
    status: 'Maintenance',
    location: 'Headquarters',
    purchaseDate: '2023-04-01',
    purchaseCost: 300,
    serialNumber: 'SN-04',
    createdAt: '2023-04-01T00:00:00Z',
    updatedAt: '2023-04-01T00:00:00Z',
  },
];

describe('ReportsKpiCards Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useEmployeeStore.setState({ employees: mockEmployees });
    useAssetStore.setState({ assets: mockAssets });
  });

  it('should render all 4 report KPI metrics cards with accurate totals when department is All', () => {
    render(<ReportsKpiCards />);

    // Total: 4, Allocated: 2, Available: 1, Maintenance: 1
    expect(screen.getByText('Total Assets')).toBeInTheDocument();
    expect(screen.getByText('Allocated')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('Maintenance')).toBeInTheDocument();

    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getAllByText('1').length).toBeGreaterThanOrEqual(2);
  });

  it('should filter counts when a specific department is provided', () => {
    render(<ReportsKpiCards departmentFilter="IT" />);

    // IT has 1 asset: ast-1 (Allocated)
    expect(screen.getAllByText('1').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(2);
  });

  it('should adapt comparative time delta labels based on timeRange prop', () => {
    const { rerender } = render(<ReportsKpiCards timeRange="Last 7 Days" />);
    expect(screen.getAllByText(/vs\. last week/i).length).toBeGreaterThanOrEqual(1);

    rerender(<ReportsKpiCards timeRange="Last 90 Days" />);
    expect(screen.getAllByText(/vs\. last quarter/i).length).toBeGreaterThanOrEqual(1);

    rerender(<ReportsKpiCards timeRange="Last 30 Days" />);
    expect(screen.getAllByText(/vs\. last month/i).length).toBeGreaterThanOrEqual(1);
  });

  it('should handle empty assets list gracefully without errors', () => {
    useAssetStore.setState({ assets: [] });

    render(<ReportsKpiCards />);

    expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(4);
  });
});
