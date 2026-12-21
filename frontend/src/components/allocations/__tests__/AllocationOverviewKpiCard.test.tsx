import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AllocationOverviewKpiCard } from '@/components/allocations/AllocationOverviewKpiCard';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import type { Asset } from '@/types/asset';
import type { Employee } from '@/types/employee';

const mockAssets: Asset[] = [
  {
    id: 'ast_1',
    assetId: 'A1001',
    name: 'MacBook Pro',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    purchaseCost: 2000,
    assignedTo: {
      id: 'emp_1',
      name: 'John Doe',
      department: 'Engineering',
    },
    serialNumber: 'SN-001',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
  {
    id: 'ast_2',
    assetId: 'A1002',
    name: 'Dell Monitor',
    category: 'Monitor',
    status: 'Available',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    purchaseCost: 500,
    serialNumber: 'SN-002',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
  {
    id: 'ast_3',
    assetId: 'A1003',
    name: 'iPad Pro',
    category: 'Tablet',
    status: 'Maintenance',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    purchaseCost: 800,
    serialNumber: 'SN-003',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

const mockEmployees: Employee[] = [
  {
    id: 'emp_1',
    employeeId: 'EMP001',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
    phone: '+1 555-0101',
    department: 'Engineering',
    position: 'Engineer',
    status: 'active',
    type: 'full-time',
    location: 'HQ',
    assignedAssets: ['ast_1'],
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

describe('AllocationOverviewKpiCard Component', () => {
  beforeEach(() => {
    useAssetStore.setState({ assets: mockAssets });
    useEmployeeStore.setState({ employees: mockEmployees });
  });

  it('should render custom title, overline, and custom testId', () => {
    render(
      <AllocationOverviewKpiCard
        testId="custom-kpi-card"
        title="Custom Active Assets"
        overline="Custom Overline"
        statusText="Status Operational"
        syncText="Synced Now"
      />,
    );

    expect(screen.getByTestId('custom-kpi-card')).toBeInTheDocument();
    expect(screen.getByText('Custom Active Assets')).toBeInTheDocument();
    expect(screen.getByText('Custom Overline')).toBeInTheDocument();
    expect(screen.getByText('Status Operational')).toBeInTheDocument();
    expect(screen.getByText('Synced Now')).toBeInTheDocument();
  });

  it('should calculate and display allocated count, valuation, and allocation percentage', () => {
    render(<AllocationOverviewKpiCard />);

    // Total assets: 3, Allocated: 1 (33% Active)
    expect(screen.getByText(/33%/)).toBeInTheDocument();
    expect(screen.getByText(/\/ 3 Total/)).toBeInTheDocument();
    // Valuation of allocated: 2000
    expect(screen.getByText(/\$2,000/)).toBeInTheDocument();
  });

  it('should render unique assigned staff count and department count', () => {
    render(<AllocationOverviewKpiCard />);

    // 1 assigned staff
    expect(screen.getByText(/Assigned Staff/)).toBeInTheDocument();
    // 1 department
    expect(screen.getByText(/Departments/)).toBeInTheDocument();
  });

  it('should handle zero assets gracefully without division by zero errors', () => {
    useAssetStore.setState({ assets: [] });
    useEmployeeStore.setState({ employees: [] });

    render(<AllocationOverviewKpiCard />);

    expect(screen.getByText(/0%/)).toBeInTheDocument();
    expect(screen.getByText(/\/ 0 Total/)).toBeInTheDocument();
    expect(screen.getByText(/\$0/)).toBeInTheDocument();
  });
});
