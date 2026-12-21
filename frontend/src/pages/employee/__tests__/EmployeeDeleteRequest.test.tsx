import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, within, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EmployeeRequestsPage from '@/pages/employee/EmployeeRequestsPage';
import { EmployeeDashboardRequests } from '@/components/employee/EmployeeDashboardRequests';
import AssetRequestsPage from '@/pages/AssetRequestsPage';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import type { User } from '@/types/auth';
import type { Asset } from '@/types/asset';
import type { EmployeeAssetRequest } from '@/types/employeePortal';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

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

const mockAdminUser: User = {
  id: 'adm_001',
  name: 'Admin User',
  email: 'admin@company.com',
  role: 'ADMIN',
  employeeId: 'ADM01',
  department: 'IT Operations',
  position: 'IT Director',
  status: 'active',
};

const mockAsset: Asset = {
  id: 'ast_test_1',
  assetId: 'A-2001',
  name: 'MacBook Pro 16',
  model: 'M3 Pro',
  category: 'Laptop',
  status: 'Allocated',
  location: 'Headquarters',
  assignedTo: {
    id: 'emp_001',
    name: 'John Doe',
    email: 'john@company.com',
    department: 'IT',
    assignedDate: '2024-01-01',
  },
  serialNumber: 'SN-MBP-1234',
  purchaseDate: '2024-01-01',
  purchaseCost: 2499,
  warrantyExpiry: '2027-01-01',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const mockAssetRequest: EmployeeAssetRequest = {
  id: 'req_asset_01',
  requestId: 'REQ-1001',
  employeeId: 'emp_001',
  employeeName: 'John Doe',
  employeeEmail: 'john@company.com',
  department: 'IT',
  type: 'NEW_HARDWARE',
  title: 'Secondary 27" Display',
  description: 'Need a second monitor for dual screen workflow.',
  priority: 'MEDIUM',
  status: 'PENDING',
  workflowMode: 'NEW_ASSET',
  createdAt: '2024-03-01T10:00:00Z',
  updatedAt: '2024-03-01T10:00:00Z',
};

const mockIssueReport: EmployeeAssetRequest = {
  id: 'req_issue_01',
  requestId: 'REQ-1002',
  employeeId: 'emp_001',
  employeeName: 'John Doe',
  employeeEmail: 'john@company.com',
  department: 'IT',
  type: 'MAINTENANCE',
  title: 'Flickering Screen and Trackpad Glitch',
  description: 'The internal display intermittently flickers when tilted.',
  priority: 'HIGH',
  status: 'PENDING',
  workflowMode: 'REPORT_ISSUE',
  assetId: 'ast_test_1',
  assetName: 'MacBook Pro 16',
  createdAt: '2024-03-02T11:00:00Z',
  updatedAt: '2024-03-02T11:00:00Z',
};

describe('Employee Portal Delete Feature for Requests and Issue Reports', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuthStore.setState({
      user: mockEmployeeUser,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });

    useAssetStore.setState({
      assets: [mockAsset],
      linkedRequestIdForAllocation: null,
      isLoading: false,
      error: null,
    });

    useMaintenanceStore.setState({
      tickets: [],
      linkedRequestIdForMaintenance: null,
      isLoading: false,
      error: null,
    });

    useEmployeePortalStore.setState({
      requests: [mockAssetRequest, mockIssueReport],
      isRequestModalOpen: false,
      selectedAssetForRequest: null,
      requestWorkflowMode: 'NEW_ASSET',
    });
  });

  describe('Deleting New Asset Requests', () => {
    it('allows an employee to open delete confirmation dialog and delete a new asset request from table view', async () => {
      render(
        <MemoryRouter>
          <EmployeeRequestsPage />
        </MemoryRouter>,
      );

      // Verify the request is present in table view
      expect(screen.getByText('REQ-1001')).toBeInTheDocument();
      expect(screen.getByText('Secondary 27" Display')).toBeInTheDocument();

      // Find the delete button for REQ-1001
      const deleteBtn = screen.getByRole('button', { name: /Delete Request REQ-1001/i });
      expect(deleteBtn).toBeInTheDocument();
      fireEvent.click(deleteBtn);

      // Delete confirmation modal should open
      expect(
        await screen.findByRole('heading', { name: /Delete Asset Request/i }),
      ).toBeInTheDocument();
      expect(screen.getByTestId('delete-request-confirm-modal')).toBeInTheDocument();
      expect(
        screen.getByText(
          /Deleting this asset request will completely remove it across the entire system—including from the Admin and Manager portals/i,
        ),
      ).toBeInTheDocument();

      // Click "Yes, Delete Asset Request"
      const confirmDeleteBtn = screen.getByRole('button', { name: /Yes, Delete Asset Request/i });
      fireEvent.click(confirmDeleteBtn);

      // Verify request is removed from the store
      await waitFor(() => {
        const remaining = useEmployeePortalStore.getState().requests;
        expect(remaining.find((r) => r.id === 'req_asset_01')).toBeUndefined();
      });

      // Verify it is no longer rendered on the page
      expect(screen.queryByText('Secondary 27" Display')).not.toBeInTheDocument();
    });

    it('cancels deletion when employee clicks Cancel in the confirmation modal', async () => {
      render(
        <MemoryRouter>
          <EmployeeRequestsPage />
        </MemoryRouter>,
      );

      const deleteBtn = screen.getByRole('button', { name: /Delete Request REQ-1001/i });
      fireEvent.click(deleteBtn);

      expect(
        await screen.findByRole('heading', { name: /Delete Asset Request/i }),
      ).toBeInTheDocument();

      // Click Cancel
      const cancelBtn = screen.getByRole('button', { name: /Cancel/i });
      fireEvent.click(cancelBtn);

      // Modal closes and item remains in store
      await waitFor(() => {
        expect(
          screen.queryByRole('heading', { name: /Delete Asset Request/i }),
        ).not.toBeInTheDocument();
      });
      expect(useEmployeePortalStore.getState().requests.length).toBe(2);
      expect(screen.getByText('Secondary 27" Display')).toBeInTheDocument();
    });
  });

  describe('Deleting Issue Reports', () => {
    it('allows an employee to delete an issue report from grid view', async () => {
      render(
        <MemoryRouter>
          <EmployeeRequestsPage />
        </MemoryRouter>,
      );

      // Switch to grid view
      const gridBtn = screen.getByLabelText(/Grid View/i);
      fireEvent.click(gridBtn);

      // Find the delete button for REQ-1002 (issue report)
      const deleteBtn = screen.getByRole('button', { name: /Delete Issue Report REQ-1002/i });
      expect(deleteBtn).toBeInTheDocument();
      fireEvent.click(deleteBtn);

      // Confirmation modal should indicate Issue Report
      expect(
        await screen.findByRole('heading', { name: /Delete Issue Report/i }),
      ).toBeInTheDocument();

      const confirmDeleteBtn = screen.getByRole('button', { name: /Yes, Delete Issue Report/i });
      fireEvent.click(confirmDeleteBtn);

      await waitFor(() => {
        const remaining = useEmployeePortalStore.getState().requests;
        expect(remaining.find((r) => r.id === 'req_issue_01')).toBeUndefined();
      });

      expect(screen.queryByText('Flickering Screen and Trackpad Glitch')).not.toBeInTheDocument();
    });

    it('allows deleting a request from within EmployeeRequestDetailModal', async () => {
      render(
        <MemoryRouter>
          <EmployeeRequestsPage />
        </MemoryRouter>,
      );

      // Open View Details on the request
      const viewDetailsButtons = screen.getAllByRole('button', { name: /View Details/i });
      fireEvent.click(viewDetailsButtons[0]);

      // Details modal is opened
      const detailsDialog = await screen.findByRole('dialog');
      expect(
        within(detailsDialog).getByText(/Dynamic Real-time Request Lifecycle/i),
      ).toBeInTheDocument();

      // Delete button inside details modal footer
      const deleteModalBtn = within(detailsDialog).getByRole('button', {
        name: /^Delete Asset Request$/i,
      });
      expect(deleteModalBtn).toBeInTheDocument();
      fireEvent.click(deleteModalBtn);

      // Delete confirmation modal should open
      expect(
        await screen.findByRole('heading', { name: /Delete Asset Request/i }),
      ).toBeInTheDocument();

      const confirmDeleteBtn = screen.getByRole('button', { name: /Yes, Delete Asset Request/i });
      fireEvent.click(confirmDeleteBtn);

      await waitFor(() => {
        const remaining = useEmployeePortalStore.getState().requests;
        expect(remaining.find((r) => r.id === 'req_asset_01')).toBeUndefined();
      });
    });
  });

  describe('Deleting from Employee Dashboard', () => {
    it('allows deleting a recent request directly from EmployeeDashboardRequests', async () => {
      render(
        <MemoryRouter>
          <EmployeeDashboardRequests />
        </MemoryRouter>,
      );

      expect(screen.getByText('REQ-1001')).toBeInTheDocument();
      expect(screen.getByText('Secondary 27" Display')).toBeInTheDocument();

      const deleteBtn = screen.getByRole('button', { name: /Delete Request REQ-1001/i });
      fireEvent.click(deleteBtn);

      expect(
        await screen.findByRole('heading', { name: /Delete Asset Request/i }),
      ).toBeInTheDocument();

      const confirmDeleteBtn = screen.getByRole('button', { name: /Yes, Delete Asset Request/i });
      fireEvent.click(confirmDeleteBtn);

      await waitFor(() => {
        expect(screen.queryByText('Secondary 27" Display')).not.toBeInTheDocument();
      });
      expect(
        useEmployeePortalStore.getState().requests.find((r) => r.id === 'req_asset_01'),
      ).toBeUndefined();
    });
  });

  describe('System-wide Propagation to Admin & Manager Portals', () => {
    it('completely removes the deleted request from Admin/Manager AssetRequestsPage', () => {
      // 1. Initial state: Admin sees both requests
      useAuthStore.setState({ user: mockAdminUser });

      const { rerender } = render(
        <MemoryRouter>
          <AssetRequestsPage />
        </MemoryRouter>,
      );

      expect(screen.getByText('Secondary 27" Display')).toBeInTheDocument();
      expect(screen.getByText('Flickering Screen and Trackpad Glitch')).toBeInTheDocument();

      // 2. Employee deletes REQ-1001
      act(() => {
        useEmployeePortalStore.getState().deleteRequest('req_asset_01');
      });

      // 3. Admin portal re-renders
      rerender(
        <MemoryRouter>
          <AssetRequestsPage />
        </MemoryRouter>,
      );

      // Deleted request must be completely gone everywhere from Admin portal
      expect(screen.queryByText('Secondary 27" Display')).not.toBeInTheDocument();
      // Non-deleted issue report remains
      expect(screen.getByText('Flickering Screen and Trackpad Glitch')).toBeInTheDocument();
    });

    it('clears linkedRequestIdForAllocation in useAssetStore and linkedRequestIdForMaintenance in useMaintenanceStore', () => {
      useAssetStore.setState({ linkedRequestIdForAllocation: 'req_asset_01' });
      useMaintenanceStore.setState({ linkedRequestIdForMaintenance: 'req_asset_01' });

      // Delete the request
      useEmployeePortalStore.getState().deleteRequest('req_asset_01');

      // Store references must be reset
      expect(useAssetStore.getState().linkedRequestIdForAllocation).toBeNull();
      expect(useMaintenanceStore.getState().linkedRequestIdForMaintenance).toBeNull();
    });

    it('deletes linked maintenance ticket and restores asset status when an issue report is deleted', () => {
      // Asset is currently in Maintenance due to an issue ticket
      useAssetStore.setState({
        assets: [
          {
            ...mockAsset,
            status: 'Maintenance',
          },
        ],
      });

      // A maintenance ticket was generated linked to this issue report
      useMaintenanceStore.getState().tickets = [
        {
          id: 'ticket_001',
          ticketId: 'MNT-1001',
          assetId: 'ast_test_1',
          title: 'Repair screen flicker',
          dueDate: '2024-03-10',
          status: 'Open',
          previousAssetStatus: 'Allocated',
          createdAt: '2024-03-02T12:00:00Z',
          updatedAt: '2024-03-02T12:00:00Z',
          linkedRequestId: 'req_issue_01',
        },
      ];

      // Employee deletes the issue report
      useEmployeePortalStore.getState().deleteRequest('req_issue_01');

      // 1. Issue report is deleted from requests
      expect(
        useEmployeePortalStore.getState().requests.find((r) => r.id === 'req_issue_01'),
      ).toBeUndefined();

      // 2. Linked maintenance ticket is completely removed
      expect(
        useMaintenanceStore.getState().tickets.find((t) => t.id === 'ticket_001'),
      ).toBeUndefined();

      // 3. Asset status is reverted back to Allocated
      const asset = useAssetStore.getState().assets.find((a) => a.id === 'ast_test_1');
      expect(asset?.status).toBe('Allocated');
    });
  });
});
