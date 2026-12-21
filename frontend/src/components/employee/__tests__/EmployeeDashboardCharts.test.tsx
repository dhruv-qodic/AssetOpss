import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EmployeeAssetDistributionChart } from '@/components/employee/EmployeeAssetDistributionChart';
import { EmployeeRequestActivityChart } from '@/components/employee/EmployeeRequestActivityChart';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import type { User } from '@/types/auth';
import type { Asset } from '@/types/asset';
import type { EmployeeAssetRequest } from '@/types/employeePortal';

// Mock Recharts ResponsiveContainer for JSDOM
vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="responsive-container" style={{ width: 600, height: 300 }}>
        {children}
      </div>
    ),
  };
});

const mockEmployeeUser: User = {
  id: 'emp_001',
  name: 'Alex Johnson',
  email: 'alex@company.com',
  role: 'EMPLOYEE',
  employeeId: 'E101',
  department: 'Engineering',
};

const mockAssets: Asset[] = [
  {
    id: 'ast_laptop_01',
    assetId: 'A-201',
    name: 'MacBook Pro 14"',
    model: 'M3 Pro',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseCost: 1999,
    warrantyExpiry: '2028-12-31',
    assignedTo: {
      id: 'emp_001',
      name: 'Alex Johnson',
      email: 'alex@company.com',
      department: 'Engineering',
      assignedDate: '2024-01-15',
    },
    serialNumber: 'MBP-2024-01',
    purchaseDate: '2024-01-10',
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'ast_monitor_01',
    assetId: 'A-202',
    name: 'Dell UltraSharp 27"',
    model: 'U2723QE',
    category: 'Monitor',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseCost: 599,
    warrantyExpiry: '2027-06-30',
    assignedTo: {
      id: 'emp_001',
      name: 'Alex Johnson',
      email: 'alex@company.com',
      department: 'Engineering',
      assignedDate: '2024-01-15',
    },
    serialNumber: 'MN-2024-02',
    purchaseDate: '2024-01-10',
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
];

const mockRequests: EmployeeAssetRequest[] = [
  {
    id: 'req_001',
    requestId: 'REQ-1001',
    employeeId: 'E101',
    employeeName: 'Alex Johnson',
    employeeEmail: 'alex@company.com',
    department: 'Engineering',
    type: 'NEW_HARDWARE',
    title: 'Secondary 4K Monitor',
    description: 'Need dual screen setup for development',
    priority: 'HIGH',
    status: 'RESOLVED',
    isResolved: true,
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-02-05T14:00:00Z',
  },
  {
    id: 'req_002',
    requestId: 'REQ-1002',
    employeeId: 'E101',
    employeeName: 'Alex Johnson',
    employeeEmail: 'alex@company.com',
    department: 'Engineering',
    type: 'ACCESSORY',
    title: 'Ergonomic Keyboard',
    description: 'Split mechanical keyboard request',
    priority: 'MEDIUM',
    status: 'IN_PROGRESS',
    isActionTaken: true,
    createdAt: '2024-02-10T10:00:00Z',
    updatedAt: '2024-02-11T12:00:00Z',
  },
  {
    id: 'req_003',
    requestId: 'REQ-1003',
    employeeId: 'E101',
    employeeName: 'Alex Johnson',
    employeeEmail: 'alex@company.com',
    department: 'Engineering',
    type: 'MAINTENANCE',
    title: 'Battery drain diagnostics',
    description: 'Laptop battery depleting rapidly during build cycles',
    priority: 'CRITICAL',
    status: 'PENDING',
    createdAt: '2024-02-15T10:00:00Z',
    updatedAt: '2024-02-15T10:00:00Z',
  },
];

describe('EmployeeDashboardCharts', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuthStore.setState({
      user: mockEmployeeUser,
      isAuthenticated: true,
    });

    useAssetStore.setState({
      assets: mockAssets,
    });

    useEmployeePortalStore.setState({
      requests: mockRequests,
      isRequestModalOpen: false,
      selectedAssetForRequest: null,
      requestWorkflowMode: 'NEW_ASSET',
    });
  });

  describe('EmployeeAssetDistributionChart', () => {
    it('renders equipment breakdown header, count badge, and valuation metrics', () => {
      render(<EmployeeAssetDistributionChart />);

      expect(screen.getByText('Equipment Breakdown')).toBeInTheDocument();
      expect(screen.getByText('2 Devices')).toBeInTheDocument();
      expect(screen.getByText('Laptop')).toBeInTheDocument();
      expect(screen.getByText('Monitor')).toBeInTheDocument();
      // Total value: 1999 + 599 = 2,598
      expect(screen.getByText('$2,598')).toBeInTheDocument();
      expect(screen.getByText('2/2 Devices')).toBeInTheDocument();
    });

    it('toggles between By Category and By Status views', () => {
      render(<EmployeeAssetDistributionChart />);

      const statusTab = screen.getByRole('button', { name: /By Status/i });
      fireEvent.click(statusTab);

      expect(screen.getByText('In Use')).toBeInTheDocument();

      const categoryTab = screen.getByRole('button', { name: /By Category/i });
      fireEvent.click(categoryTab);

      expect(screen.getByText('Laptop')).toBeInTheDocument();
      expect(screen.getByText('Monitor')).toBeInTheDocument();
    });

    it('renders empty state when employee has zero assigned devices', () => {
      useAssetStore.setState({ assets: [] });

      render(<EmployeeAssetDistributionChart />);

      expect(screen.getByText('No Assigned Hardware')).toBeInTheDocument();
      const requestBtn = screen.getByRole('button', { name: /Request Equipment/i });
      expect(requestBtn).toBeInTheDocument();

      fireEvent.click(requestBtn);
      expect(useEmployeePortalStore.getState().isRequestModalOpen).toBe(true);
    });
  });

  describe('EmployeeRequestActivityChart', () => {
    it('renders requisition & ticket activity header, count badge, and KPI metrics', () => {
      render(<EmployeeRequestActivityChart />);

      expect(screen.getByText('Requisition & Ticket Activity')).toBeInTheDocument();
      expect(screen.getByText('3 Requests')).toBeInTheDocument();

      // Resolution rate: 1 resolved out of 3 = 33%
      expect(screen.getByText('33%')).toBeInTheDocument();
      // In progress count: 1 pending + 1 in progress = 2 active
      expect(screen.getByText(/2 Active/i)).toBeInTheDocument();
      expect(screen.getByText(/1 Done/i)).toBeInTheDocument();
    });

    it('toggles between By Type and By Status views', () => {
      render(<EmployeeRequestActivityChart />);

      const statusTab = screen.getByRole('button', { name: /By Status/i });
      fireEvent.click(statusTab);

      const typeTab = screen.getByRole('button', { name: /By Type/i });
      fireEvent.click(typeTab);
      expect(typeTab).toBeInTheDocument();
    });

    it('renders empty state when employee has submitted zero requests', () => {
      useEmployeePortalStore.setState({ requests: [] });

      render(<EmployeeRequestActivityChart />);

      expect(screen.getByText('No Requisitions or Tickets')).toBeInTheDocument();
      const submitBtn = screen.getByRole('button', { name: /Submit First Request/i });
      expect(submitBtn).toBeInTheDocument();

      fireEvent.click(submitBtn);
      expect(useEmployeePortalStore.getState().isRequestModalOpen).toBe(true);
    });
  });
});
