import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import NotificationDropdown from '@/components/common/NotificationDropdown';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useAuthStore } from '@/store/useAuthStore';
import type { Asset } from '@/types/asset';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderNotificationDropdown = (props?: { autoSyncWarranty?: boolean }) => {
  return render(
    <MemoryRouter>
      <NotificationDropdown {...props} />
    </MemoryRouter>,
  );
};

const createMockAsset = (overrides: Partial<Asset> = {}): Asset => ({
  id: 'ast_test_1',
  assetId: 'AST-1001',
  name: 'MacBook Pro 16',
  category: 'Laptop',
  status: 'Allocated',
  location: 'Headquarters',
  assignedTo: null,
  serialNumber: 'SN-MBP16',
  purchaseDate: '2023-01-01',
  purchaseCost: 2499,
  warrantyExpiry: '2026-11-15',
  createdAt: '2023-01-01T00:00:00Z',
  updatedAt: '2023-01-01T00:00:00Z',
  ...overrides,
});

describe('NotificationDropdown Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useActivityStore.getState().clearActivities();
    useAssetStore.setState({ assets: [] });
    useAuthStore.setState({ user: null, accessToken: null, isAuthenticated: false });
  });

  it('should render notification bell trigger button', () => {
    renderNotificationDropdown();
    expect(screen.getByTestId('notification-bell-btn')).toBeInTheDocument();
  });

  it('should display unread count badge when there are unread activities', () => {
    useActivityStore.getState().logActivity({
      title: 'New Hardware Added',
      entityName: 'Dell Monitor',
      isUnread: true,
    });
    useActivityStore.getState().logActivity({
      title: 'Employee Onboarded',
      entityName: 'John Doe',
      isUnread: true,
    });

    renderNotificationDropdown();

    const badge = screen.getByTestId('notification-unread-badge');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent('2');
  });

  it('should toggle notification panel when clicking bell icon', () => {
    useActivityStore.getState().logActivity({
      title: 'New Hardware Added',
      entityName: 'Dell Monitor',
      isUnread: true,
    });

    renderNotificationDropdown();

    expect(screen.queryByTestId('notification-panel')).not.toBeInTheDocument();

    const bellBtn = screen.getByTestId('notification-bell-btn');
    fireEvent.click(bellBtn);

    expect(screen.getByTestId('notification-panel')).toBeInTheDocument();
    expect(screen.getByText('Notifications')).toBeInTheDocument();
    expect(screen.getByText('New Hardware Added')).toBeInTheDocument();
  });

  it('should mark all notifications as read when clicking Mark all read', () => {
    useActivityStore.getState().logActivity({
      title: 'New Hardware Added',
      entityName: 'Dell Monitor',
      isUnread: true,
    });
    useActivityStore.getState().logActivity({
      title: 'Employee Onboarded',
      entityName: 'John Doe',
      isUnread: true,
    });

    renderNotificationDropdown();

    const bellBtn = screen.getByTestId('notification-bell-btn');
    fireEvent.click(bellBtn);

    const markAllBtn = screen.getByTestId('mark-all-read-btn');
    fireEvent.click(markAllBtn);

    expect(useActivityStore.getState().getUnreadCount('all')).toBe(0);
    expect(screen.queryByTestId('notification-unread-badge')).not.toBeInTheDocument();
    expect(screen.getByText('All caught up')).toBeInTheDocument();
  });

  it('should render empty state message when no activities are present', () => {
    renderNotificationDropdown();

    const bellBtn = screen.getByTestId('notification-bell-btn');
    fireEvent.click(bellBtn);

    expect(screen.getByText('No notifications yet')).toBeInTheDocument();
  });

  describe('Warranty Alerts Integration', () => {
    it('should surface upcoming warranty alerts in notification bell and panel', () => {
      // 10 days in future -> expiring-soon (< 30 days)
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      const expiryStr = futureDate.toISOString().split('T')[0];

      useAssetStore.setState({
        assets: [
          createMockAsset({
            assetId: 'AST-SOON',
            name: 'ThinkPad Laptop',
            warrantyExpiry: expiryStr,
          }),
        ],
      });

      renderNotificationDropdown();

      // Badge displays 1 unread notification
      const badge = screen.getByTestId('notification-unread-badge');
      expect(badge).toBeInTheDocument();
      expect(badge).toHaveTextContent('1');

      // Open panel
      fireEvent.click(screen.getByTestId('notification-bell-btn'));

      expect(
        screen.getByText(/Warranty (Expiring|Ending) Soon: ThinkPad Laptop/),
      ).toBeInTheDocument();
      expect(screen.getByText('ThinkPad Laptop (AST-SOON)')).toBeInTheDocument();
    });

    it('should surface expired warranty alerts in notification bell and panel', () => {
      useAssetStore.setState({
        assets: [
          createMockAsset({
            assetId: 'AST-EXP',
            name: 'Legacy Server',
            warrantyExpiry: '2025-01-01',
          }),
        ],
      });

      renderNotificationDropdown();

      expect(screen.getByTestId('notification-unread-badge')).toHaveTextContent('1');

      fireEvent.click(screen.getByTestId('notification-bell-btn'));

      expect(screen.getByText('Warranty Expired: Legacy Server')).toBeInTheDocument();
      expect(screen.getByText('Legacy Server (AST-EXP)')).toBeInTheDocument();
    });

    it('should verify assets without warranty dates or active warranties generate no alerts', () => {
      // Future active > 30 days
      const farFuture = new Date();
      farFuture.setFullYear(farFuture.getFullYear() + 2);

      useAssetStore.setState({
        assets: [
          createMockAsset({ assetId: 'AST-NO-1', warrantyExpiry: undefined }),
          createMockAsset({ assetId: 'AST-NO-2', warrantyExpiry: null as unknown as string }),
          createMockAsset({ assetId: 'AST-NO-3', warrantyExpiry: '' }),
          createMockAsset({ assetId: 'AST-NO-4', warrantyExpiry: '   ' }),
          createMockAsset({ assetId: 'AST-NO-5', warrantyExpiry: 'invalid-date' }),
          createMockAsset({
            assetId: 'AST-ACTIVE',
            warrantyExpiry: farFuture.toISOString().split('T')[0],
          }),
        ],
      });

      renderNotificationDropdown();

      expect(screen.queryByTestId('notification-unread-badge')).not.toBeInTheDocument();

      fireEvent.click(screen.getByTestId('notification-bell-btn'));
      expect(screen.getByText('No notifications yet')).toBeInTheDocument();
    });

    it('should navigate to associated asset when warranty alert is clicked and mark as read', () => {
      useAssetStore.setState({
        assets: [
          createMockAsset({
            assetId: 'AST-NAV-1',
            name: 'Target Laptop',
            warrantyExpiry: '2024-01-01',
          }),
        ],
      });

      renderNotificationDropdown();

      fireEvent.click(screen.getByTestId('notification-bell-btn'));

      const alertItem = screen.getByText('Warranty Expired: Target Laptop');
      const alertButton = alertItem.closest('[role="button"]');
      expect(alertButton).not.toBeNull();
      if (alertButton) {
        fireEvent.click(alertButton);
      }

      expect(mockNavigate).toHaveBeenCalledWith('/assets/AST-NAV-1');
      expect(useActivityStore.getState().getUnreadCount('all')).toBe(0);
    });

    it('should preserve existing notification navigation to /history for non-warranty activities', () => {
      useActivityStore.getState().logActivity({
        title: 'New Hardware Added',
        entityName: 'Dell Monitor',
        isUnread: true,
      });

      renderNotificationDropdown();

      fireEvent.click(screen.getByTestId('notification-bell-btn'));

      const item = screen.getByText('New Hardware Added');
      const itemButton = item.closest('[role="button"]');
      expect(itemButton).not.toBeNull();
      if (itemButton) {
        fireEvent.click(itemButton);
      }

      expect(mockNavigate).toHaveBeenCalledWith('/history');
      expect(useActivityStore.getState().getUnreadCount('all')).toBe(0);
    });

    it('should prevent duplicate notifications when re-rendering or syncing multiple times', () => {
      useAssetStore.setState({
        assets: [
          createMockAsset({
            assetId: 'AST-DUP',
            name: 'Single Alert Asset',
            warrantyExpiry: '2024-01-01',
          }),
        ],
      });

      const { rerender } = renderNotificationDropdown();

      expect(useActivityStore.getState().activities).toHaveLength(1);

      // Re-render multiple times
      rerender(
        <MemoryRouter>
          <NotificationDropdown />
        </MemoryRouter>,
      );
      rerender(
        <MemoryRouter>
          <NotificationDropdown />
        </MemoryRouter>,
      );

      // Must still be exactly 1 alert
      expect(useActivityStore.getState().activities).toHaveLength(1);
    });
  });

  describe('Tabbed Interface & Automated System Alerts', () => {
    it('should render the tabbed interface with All, Warning, and Other tabs', () => {
      useActivityStore.getState().logActivity({
        title: 'New Hardware Added',
        entityName: 'Dell Monitor',
        isUnread: true,
      });

      renderNotificationDropdown();
      fireEvent.click(screen.getByTestId('notification-bell-btn'));

      expect(screen.getByTestId('notification-tab-all')).toBeInTheDocument();
      expect(screen.getByTestId('notification-tab-warning')).toBeInTheDocument();
      expect(screen.getByTestId('notification-tab-other')).toBeInTheDocument();
    });

    it('should filter notifications properly between Warning and Other tabs', () => {
      // 1 general activity
      useActivityStore.getState().logActivity({
        title: 'Employee Onboarded',
        actionType: 'employee_onboarded',
        entityName: 'Jane Smith',
        isUnread: true,
      });

      // 1 warranty alert
      useActivityStore.getState().logActivity({
        title: 'Warranty Expiring Soon: Office Laptop',
        actionType: 'warranty_expiring_soon',
        entityName: 'Office Laptop (AST-101)',
        metadata: { isWarrantyAlert: true, isWarningAlert: true },
        isUnread: true,
      });

      // 1 maintenance due alert
      useActivityStore.getState().logActivity({
        title: 'Maintenance Due: Core Server',
        actionType: 'maintenance_due',
        entityName: 'Core Server (AST-102)',
        metadata: { isMaintenanceAlert: true, isWarningAlert: true },
        isUnread: true,
      });

      renderNotificationDropdown();
      fireEvent.click(screen.getByTestId('notification-bell-btn'));

      // In "All" tab: all 3 should be visible
      expect(screen.getByText('Employee Onboarded')).toBeInTheDocument();
      expect(screen.getByText('Warranty Expiring Soon: Office Laptop')).toBeInTheDocument();
      expect(screen.getByText('Maintenance Due: Core Server')).toBeInTheDocument();

      // Click "Warning" tab: only warranty and maintenance alerts should be visible
      fireEvent.click(screen.getByTestId('notification-tab-warning'));
      expect(screen.getByText('Warranty Expiring Soon: Office Laptop')).toBeInTheDocument();
      expect(screen.getByText('Maintenance Due: Core Server')).toBeInTheDocument();
      expect(screen.queryByText('Employee Onboarded')).not.toBeInTheDocument();

      // Click "Other" tab: only Employee Onboarded should be visible
      fireEvent.click(screen.getByTestId('notification-tab-other'));
      expect(screen.getByText('Employee Onboarded')).toBeInTheDocument();
      expect(screen.queryByText('Warranty Expiring Soon: Office Laptop')).not.toBeInTheDocument();
      expect(screen.queryByText('Maintenance Due: Core Server')).not.toBeInTheDocument();
    });

    it('should show tab-specific empty states when no items match the active tab', () => {
      // Only log a regular activity
      useActivityStore.getState().logActivity({
        title: 'Profile Updated',
        actionType: 'employee_updated',
        entityName: 'Alice',
      });

      renderNotificationDropdown();
      fireEvent.click(screen.getByTestId('notification-bell-btn'));

      // Switch to Warning tab (which has 0 warnings)
      fireEvent.click(screen.getByTestId('notification-tab-warning'));
      expect(screen.getByTestId('notification-empty-warning')).toBeInTheDocument();
      expect(screen.getByText('No warning alerts')).toBeInTheDocument();
    });

    it('should automatically navigate to /maintenance when a maintenance alert is clicked', () => {
      useActivityStore.getState().logActivity({
        title: 'Maintenance Due: HVAC Unit',
        actionType: 'maintenance_due',
        entityName: 'HVAC Unit (AST-999)',
        metadata: { isMaintenanceAlert: true, isWarningAlert: true },
        isUnread: true,
      });

      renderNotificationDropdown();
      fireEvent.click(screen.getByTestId('notification-bell-btn'));

      const maintenanceItem = screen.getByText('Maintenance Due: HVAC Unit');
      const itemBtn = maintenanceItem.closest('[role="button"]');
      expect(itemBtn).not.toBeNull();
      if (itemBtn) {
        fireEvent.click(itemBtn);
      }

      expect(mockNavigate).toHaveBeenCalledWith('/maintenance');
      expect(useActivityStore.getState().getUnreadCount('all')).toBe(0);
    });

    it('should show only employee-specific notifications and navigate to /employee/history when Employee is logged in', () => {
      useAuthStore.setState({
        user: {
          id: 'usr_emp_test',
          employeeId: 'EMP-999',
          name: 'Alex Rivera',
          email: 'alex@company.com',
          role: 'EMPLOYEE',
        },
        isAuthenticated: true,
      });

      // 1. Admin company-wide activity (should NOT be displayed to Alex)
      useActivityStore.getState().logActivity({
        title: 'MacBook Pro Added to Pool',
        entityName: 'MacBook Pro 16',
        actor: {
          name: 'Admin Boss',
          email: 'admin@assetops.com',
          role: 'IT Administrator',
          avatarInitials: 'AB',
        },
        isUnread: true,
      });

      // 2. Alex's own asset request (SHOULD be displayed to Alex)
      useActivityStore.getState().logActivity({
        title: 'Requested 4K Monitor',
        entityName: '4K Monitor',
        actor: {
          name: 'Alex Rivera',
          email: 'alex@company.com',
          role: 'Employee',
          avatarInitials: 'AR',
        },
        isUnread: true,
        metadata: {
          requestId: 'REQ-5001',
          employeeId: 'EMP-999',
          employeeEmail: 'alex@company.com',
          workflowMode: 'NEW_ASSET',
        },
      });

      renderNotificationDropdown();

      // Unread count should only be 1 for Alex Rivera
      const badge = screen.getByTestId('notification-unread-badge');
      expect(badge).toHaveTextContent('1');

      fireEvent.click(screen.getByTestId('notification-bell-btn'));

      // Alex's request should be visible
      expect(screen.getByText('Requested 4K Monitor')).toBeInTheDocument();
      // Admin company-wide activity should NOT be visible
      expect(screen.queryByText('MacBook Pro Added to Pool')).not.toBeInTheDocument();

      // Clicking "View all history" should route Alex to /employee/history
      const viewAllBtn = screen.getByTestId('notification-view-all-btn');
      fireEvent.click(viewAllBtn);
      expect(mockNavigate).toHaveBeenCalledWith('/employee/history');
    });

    it('should navigate to /employee/requests when an employee clicks a request notification', () => {
      useAuthStore.setState({
        user: {
          id: 'usr_emp_test',
          employeeId: 'EMP-999',
          name: 'Alex Rivera',
          email: 'alex@company.com',
          role: 'EMPLOYEE',
        },
        isAuthenticated: true,
      });

      useActivityStore.getState().logActivity({
        title: 'Issue Reported: Screen Flickering',
        action: 'Issue Reported',
        entityName: 'Dell Monitor',
        actor: {
          name: 'Alex Rivera',
          email: 'alex@company.com',
          role: 'Employee',
          avatarInitials: 'AR',
        },
        isUnread: true,
        metadata: {
          requestId: 'REQ-5002',
          employeeId: 'EMP-999',
          employeeEmail: 'alex@company.com',
          workflowMode: 'REPORT_ISSUE',
        },
      });

      renderNotificationDropdown();
      fireEvent.click(screen.getByTestId('notification-bell-btn'));

      const issueItem = screen.getByText('Issue Reported: Screen Flickering');
      const itemBtn = issueItem.closest('[role="button"]');
      if (itemBtn) {
        fireEvent.click(itemBtn);
      }

      expect(mockNavigate).toHaveBeenCalledWith('/employee/requests');
    });

    it('should fetch history even when a warranty alert is already present in activities', () => {
      const fetchHistorySpy = vi
        .spyOn(useActivityStore.getState(), 'fetchHistory')
        .mockResolvedValue([]);

      // Simulate expired warranty alert already added by useAutomatedAlerts before NotificationDropdown mounts
      useActivityStore.getState().logActivity({
        id: 'warranty-alert-AST-1001-expired',
        actionType: 'warranty_expired',
        title: 'Warranty Expired: Dell Latitude 5440',
        entityName: 'Dell Latitude 5440 (AST-1001)',
        isUnread: true,
        metadata: { isWarrantyAlert: true, isWarningAlert: true },
      });

      useAuthStore.setState({
        user: {
          id: 'usr_admin',
          name: 'Admin User',
          email: 'admin@company.com',
          role: 'ADMIN',
        },
        accessToken: 'test-token',
        isAuthenticated: true,
      });

      renderNotificationDropdown({ autoSyncWarranty: false });

      expect(fetchHistorySpy).toHaveBeenCalledTimes(1);
      fetchHistorySpy.mockRestore();
    });
  });
});
