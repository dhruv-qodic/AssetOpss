import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EmployeeDashboardPage from '@/pages/employee/EmployeeDashboardPage';
import EmployeeMyAssetsPage from '@/pages/employee/EmployeeMyAssetsPage';
import EmployeeRequestsPage from '@/pages/employee/EmployeeRequestsPage';
import EmployeeProfilePage from '@/pages/employee/EmployeeProfilePage';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import type { User } from '@/types/auth';
import type { Asset } from '@/types/asset';
import type { EmployeeAssetRequest } from '@/types/employeePortal';
import { formatDate } from '@/utils/date';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

// Mock Recharts ResponsiveContainer to support JSDOM sizing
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
  name: 'John Doe',
  email: 'john@company.com',
  role: 'EMPLOYEE',
  employeeId: 'E001',
  department: 'IT',
  position: 'Senior Systems Engineer',
  phone: '+1 (555) 010-0001',
  location: 'Headquarters',
  status: 'active',
};

const mockAllocatedAsset: Asset = {
  id: 'ast_001',
  assetId: 'A1001',
  name: 'Dell Latitude Laptop',
  model: 'Latitude 5440',
  category: 'Laptop',
  status: 'Allocated',
  location: 'Headquarters',
  assignedTo: {
    id: 'emp_001',
    name: 'John Doe',
    email: 'john@company.com',
    department: 'IT',
    assignedDate: '2023-09-10',
  },
  serialNumber: 'DL-5440-98214',
  purchaseDate: '2023-08-15',
  purchaseCost: 1299,
  warrantyExpiry: '2026-08-15',
  createdAt: '2023-08-15T00:00:00.000Z',
  updatedAt: '2023-09-10T00:00:00.000Z',
  specifications: {
    Processor: 'Intel Core i7-1365U',
    RAM: '16GB DDR5',
    Storage: '512GB SSD',
  },
  notes: 'Primary workstation laptop.',
};

const mockRequest: EmployeeAssetRequest = {
  id: 'req_test_01',
  requestId: 'REQ-2024-001',
  employeeId: 'emp_001',
  employeeName: 'John Doe',
  employeeEmail: 'john@company.com',
  department: 'IT',
  type: 'NEW_HARDWARE',
  title: 'External 4K Monitor',
  description: 'Need a secondary 4K monitor for development.',
  priority: 'MEDIUM',
  status: 'PENDING',
  createdAt: '2024-03-01T10:00:00Z',
  updatedAt: '2024-03-01T10:00:00Z',
  workflowMode: 'NEW_ASSET',
};

describe('Employee Portal UI Components & Pages', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuthStore.setState({
      user: mockEmployeeUser,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });

    useAssetStore.setState({
      assets: [mockAllocatedAsset],
      isLoading: false,
      error: null,
    });

    useEmployeePortalStore.setState({
      requests: [],
      isRequestModalOpen: false,
      selectedAssetForRequest: null,
      requestWorkflowMode: 'NEW_ASSET',
    });
  });

  describe('EmployeeDashboardPage', () => {
    it('renders hero welcome greeting with user first name and department', () => {
      render(
        <MemoryRouter>
          <EmployeeDashboardPage />
        </MemoryRouter>,
      );

      expect(screen.getByText(/Welcome back, John/i)).toBeInTheDocument();
      expect(screen.getByText(/IT Department/i)).toBeInTheDocument();
      expect(screen.getByText(/Assigned Hardware/i)).toBeInTheDocument();
      expect(screen.getByText(/Open Requests/i)).toBeInTheDocument();
    });

    it('renders quick action triggers', () => {
      render(
        <MemoryRouter>
          <EmployeeDashboardPage />
        </MemoryRouter>,
      );

      expect(screen.getByText(/Request New Asset/i)).toBeInTheDocument();
      expect(screen.getByText(/Report an Issue/i)).toBeInTheDocument();
      expect(screen.getByText(/Return Asset/i)).toBeInTheDocument();
    });

    it('renders equipment breakdown and request activity charts', () => {
      render(
        <MemoryRouter>
          <EmployeeDashboardPage />
        </MemoryRouter>,
      );

      expect(screen.getByTestId('employee-asset-distribution-chart')).toBeInTheDocument();
      expect(screen.getByTestId('employee-request-activity-chart')).toBeInTheDocument();
      expect(screen.getByText('Equipment Breakdown')).toBeInTheDocument();
      expect(screen.getByText('Requisition & Ticket Activity')).toBeInTheDocument();
    });
  });

  describe('EmployeeMyAssetsPage', () => {
    it('renders page header, stat cards, search toolbar, and assigned asset cards', () => {
      render(
        <MemoryRouter>
          <EmployeeMyAssetsPage />
        </MemoryRouter>,
      );

      expect(screen.getByText(/My Assigned Equipment/i)).toBeInTheDocument();
      expect(screen.getByText(/Total Assigned Devices/i)).toBeInTheDocument();
      expect(screen.getByText('Dell Latitude Laptop')).toBeInTheDocument();
      expect(screen.getByText('A1001')).toBeInTheDocument();
      // Should show dynamic "In Use" badge when status is Allocated
      expect(screen.getByText('In Use')).toBeInTheDocument();
    });

    it('displays dynamic status "Unused" when assigned asset is in Maintenance', () => {
      useAssetStore.setState({
        assets: [
          {
            ...mockAllocatedAsset,
            status: 'Maintenance',
          },
        ],
      });

      render(
        <MemoryRouter>
          <EmployeeMyAssetsPage />
        </MemoryRouter>,
      );

      expect(screen.getByText('Unused')).toBeInTheDocument();
    });

    it('highlights warranty date in red when expired, and in green when active in card view', () => {
      const expiredAsset: Asset = {
        ...mockAllocatedAsset,
        id: 'ast_expired_01',
        assetId: 'A1002',
        name: 'Expired Test Asset',
        warrantyExpiry: '2021-05-10',
      };
      const activeAsset: Asset = {
        ...mockAllocatedAsset,
        id: 'ast_active_01',
        assetId: 'A1003',
        name: 'Active Test Asset',
        warrantyExpiry: '2030-05-10',
      };

      useAssetStore.setState({
        assets: [expiredAsset, activeAsset],
      });

      render(
        <MemoryRouter>
          <EmployeeMyAssetsPage />
        </MemoryRouter>,
      );

      const expiredFormatted = formatDate('2021-05-10');
      const activeFormatted = formatDate('2030-05-10');

      const expiredDateEl = screen.getByText(expiredFormatted);
      const activeDateEl = screen.getByText(activeFormatted);

      expect(expiredDateEl).toHaveClass('text-red-600');
      expect(expiredDateEl).not.toHaveClass('text-emerald-600');

      expect(activeDateEl).toHaveClass('text-emerald-600');
      expect(activeDateEl).not.toHaveClass('text-red-600');
    });

    it('switches between grid and table views and displays dynamic status column', () => {
      render(
        <MemoryRouter>
          <EmployeeMyAssetsPage />
        </MemoryRouter>,
      );

      const tableBtn = screen.getByLabelText(/Table View/i);
      fireEvent.click(tableBtn);

      expect(screen.getByRole('table')).toBeInTheDocument();
      expect(screen.getByText('Equipment & Model')).toBeInTheDocument();
      expect(screen.getByText('Status')).toBeInTheDocument();
      expect(screen.getByText('In Use')).toBeInTheDocument();
    });

    it('filters equipment list when user types in search query', () => {
      render(
        <MemoryRouter>
          <EmployeeMyAssetsPage />
        </MemoryRouter>,
      );

      const searchInput = screen.getByPlaceholderText(/Search by device name/i);
      fireEvent.change(searchInput, { target: { value: 'NonexistentDevice' } });

      expect(screen.getByText(/No matching equipment found/i)).toBeInTheDocument();
    });

    it('allows employee to return allocated asset, updating status to Available in general pool', async () => {
      render(
        <MemoryRouter>
          <EmployeeMyAssetsPage />
        </MemoryRouter>,
      );

      // Locate the Return button on the asset card
      const returnBtn = screen.getByRole('button', { name: /Return/i });
      expect(returnBtn).toBeInTheDocument();
      fireEvent.click(returnBtn);

      // Return Confirmation Modal should open
      expect(
        await screen.findByRole('heading', { name: /Return Allocated Hardware/i }),
      ).toBeInTheDocument();
      expect(screen.getByText(/Notice of Hardware Relinquishment/i)).toBeInTheDocument();

      // Confirm return
      const confirmBtn = screen.getByRole('button', { name: /Confirm Return/i });
      fireEvent.click(confirmBtn);

      // Check that asset in store is now deallocated (Available) and unassigned
      await waitFor(() => {
        const updatedAsset = useAssetStore.getState().assets.find((a) => a.id === 'ast_001');
        expect(updatedAsset?.status).toBe('Available');
        expect(updatedAsset?.assignedTo).toBeNull();
      });
    });
  });

  describe('EmployeeRequestsPage', () => {
    it('renders clean empty state stating "No Reports & Requests Found" when no requests submitted', () => {
      render(
        <MemoryRouter>
          <EmployeeRequestsPage />
        </MemoryRouter>,
      );

      expect(
        screen.getByRole('heading', { level: 1, name: /Reports & Requests/i }),
      ).toBeInTheDocument();
      expect(screen.getByText(/No Reports & Requests Found/i)).toBeInTheDocument();
      expect(
        screen.getByText(
          /You haven't submitted any equipment requisitions or reported issues yet/i,
        ),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Submit First Request/i })).toBeInTheDocument();
    });

    it('renders status tabs, filter toolbar, and requests list when employee has created requests', () => {
      useEmployeePortalStore.setState({
        requests: [mockRequest],
      });

      render(
        <MemoryRouter>
          <EmployeeRequestsPage />
        </MemoryRouter>,
      );

      expect(
        screen.getByRole('heading', { level: 1, name: /Reports & Requests/i }),
      ).toBeInTheDocument();
      expect(screen.getByText(/All Requests/i)).toBeInTheDocument();
      expect(screen.getByText('External 4K Monitor')).toBeInTheDocument();
      expect(screen.getAllByText(/Pending/i).length).toBeGreaterThanOrEqual(1);
    });

    it('filters requests by search input when matching query does not exist', () => {
      useEmployeePortalStore.setState({
        requests: [mockRequest],
      });

      render(
        <MemoryRouter>
          <EmployeeRequestsPage />
        </MemoryRouter>,
      );

      const searchInput = screen.getByPlaceholderText(/Search.*title/i);
      fireEvent.change(searchInput, { target: { value: 'RandomSearchQueryThatDoesNotExist' } });

      expect(screen.getByText(/No matching requests found/i)).toBeInTheDocument();
    });
  });

  describe('EmployeeProfilePage', () => {
    it('renders profile header with employee information', () => {
      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      expect(screen.getByText(/My Profile & Hardware Custody/i)).toBeInTheDocument();
      expect(screen.getAllByText('John Doe').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText(/Senior Systems Engineer/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(/Work & Employment Details/i)).toBeInTheDocument();
      expect(screen.getByText(/Assigned Assets/i)).toBeInTheDocument();
    });
  });
});
