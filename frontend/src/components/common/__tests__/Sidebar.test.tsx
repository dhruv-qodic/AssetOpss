import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Sidebar from '@/components/common/Sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';

function TestSidebarWrapper({
  children,
  defaultOpen = true,
  openMobile = false,
}: {
  children: React.ReactNode;
  defaultOpen?: boolean;
  openMobile?: boolean;
}) {
  return (
    <MemoryRouter>
      <SidebarProvider defaultOpen={defaultOpen} openMobile={openMobile}>
        {children}
      </SidebarProvider>
    </MemoryRouter>
  );
}

describe('Sidebar Component & RBAC Submenu Access', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });

    // Reset asset store modal states
    useAssetStore.setState({
      isAddModalOpen: false,
      isAllocateModalOpen: false,
    });

    // Reset employee store modal states
    useEmployeeStore.setState({
      isAddModalOpen: false,
    });
  });

  describe('ADMIN Role', () => {
    beforeEach(() => {
      useAuthStore.setState({
        user: {
          id: 'usr_admin_01',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });
    });

    it('should render all main navigation items for Admin', () => {
      render(
        <TestSidebarWrapper>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Assets')).toBeInTheDocument();
      expect(screen.getByText('Employees')).toBeInTheDocument();
      expect(screen.getByText('Allocations')).toBeInTheDocument();
      expect(screen.getByText('History')).toBeInTheDocument();
      expect(screen.getByText('Reports')).toBeInTheDocument();
      expect(screen.getByText('Settings')).toBeInTheDocument();

      // Items without sub-menus should not show expand icons
      expect(screen.queryByLabelText('Expand Dashboard')).not.toBeInTheDocument();
      expect(screen.queryByLabelText('Expand Maintenance')).not.toBeInTheDocument();
      expect(screen.queryByLabelText('Expand History')).not.toBeInTheDocument();
      expect(screen.queryByLabelText('Expand Reports')).not.toBeInTheDocument();
    });

    it('should enable all submenu items under Assets for Admin and trigger actions', () => {
      render(
        <TestSidebarWrapper>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      // Expand Assets submenu
      const expandAssetsBtn = screen.getByLabelText('Expand Assets');
      fireEvent.click(expandAssetsBtn);

      const addAssetBtn = screen.getByRole('button', { name: 'Add Asset' });
      const allocateAssetBtn = screen.getByRole('button', { name: 'Allocate Asset' });

      expect(addAssetBtn).toBeInTheDocument();
      expect(addAssetBtn).not.toBeDisabled();
      expect(allocateAssetBtn).toBeInTheDocument();
      expect(allocateAssetBtn).not.toBeDisabled();

      // Click Add Asset and verify modal state opens
      fireEvent.click(addAssetBtn);
      expect(useAssetStore.getState().isAddModalOpen).toBe(true);

      // Click Allocate Asset and verify modal state opens
      fireEvent.click(allocateAssetBtn);
      expect(useAssetStore.getState().isAllocateModalOpen).toBe(true);
    });

    it('should enable Add Employees submenu item under Employees for Admin', () => {
      render(
        <TestSidebarWrapper>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      // Expand Employees submenu
      const expandEmployeesBtn = screen.getByLabelText('Expand Employees');
      fireEvent.click(expandEmployeesBtn);

      const addEmployeeBtn = screen.getByRole('button', { name: 'Add Employees' });
      expect(addEmployeeBtn).toBeInTheDocument();
      expect(addEmployeeBtn).not.toBeDisabled();

      fireEvent.click(addEmployeeBtn);
      expect(useEmployeeStore.getState().isAddModalOpen).toBe(true);
    });

    it('should enable Allocations submenu items for Admin', () => {
      render(
        <TestSidebarWrapper>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      // Expand Allocations submenu
      const expandAllocationsBtn = screen.getByLabelText('Expand Allocations');
      fireEvent.click(expandAllocationsBtn);

      const newAllocationBtn = screen.getByRole('button', { name: 'New Allocation' });
      const activeAllocationsBtn = screen.getByRole('button', { name: 'Active Allocations' });

      expect(newAllocationBtn).toBeInTheDocument();
      expect(newAllocationBtn).not.toBeDisabled();
      expect(activeAllocationsBtn).toBeInTheDocument();
      expect(activeAllocationsBtn).not.toBeDisabled();

      // Click New Allocation and verify modal opens
      fireEvent.click(newAllocationBtn);
      expect(useAssetStore.getState().isAllocateModalOpen).toBe(true);

      // Click Active Allocations and verify it is clickable
      fireEvent.click(activeAllocationsBtn);
    });

    it('should enable Organization Lists submenu item under Settings for Admin', () => {
      render(
        <TestSidebarWrapper>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      // Expand Settings submenu
      const expandSettingsBtn = screen.getByLabelText('Expand Settings');
      fireEvent.click(expandSettingsBtn);

      const orgListBtn = screen.getByRole('button', { name: 'Organization Lists' });
      expect(orgListBtn).toBeInTheDocument();
      expect(orgListBtn).not.toBeDisabled();

      fireEvent.click(orgListBtn);
    });
  });

  describe('MANAGER Role', () => {
    beforeEach(() => {
      useAuthStore.setState({
        user: {
          id: 'usr_manager_01',
          name: 'Sarah Jenkins',
          email: 'manager@assetops.com',
          role: 'MANAGER',
        },
        isAuthenticated: true,
      });
    });

    it('should render allowed navigation items (including Allocations) and hide restricted modules for Manager', () => {
      render(
        <TestSidebarWrapper>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Assets')).toBeInTheDocument();
      expect(screen.getByText('Employees')).toBeInTheDocument();
      expect(screen.getByText('Allocations')).toBeInTheDocument();
      expect(screen.getByText('History')).toBeInTheDocument();

      // Restricted top-level modules should not be in document
      expect(screen.queryByText('Reports')).not.toBeInTheDocument();
      expect(screen.queryByText('Settings')).not.toBeInTheDocument();
    });

    it('should enable both Add Asset and Allocate Asset under Assets for Manager', () => {
      render(
        <TestSidebarWrapper>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      // Expand Assets submenu
      const expandAssetsBtn = screen.getByLabelText('Expand Assets');
      fireEvent.click(expandAssetsBtn);

      const addAssetBtn = screen.getByRole('button', { name: 'Add Asset' });
      const allocateAssetBtn = screen.getByRole('button', { name: 'Allocate Asset' });

      // Add Asset: enabled for Manager
      expect(addAssetBtn).not.toBeDisabled();
      fireEvent.click(addAssetBtn);
      expect(useAssetStore.getState().isAddModalOpen).toBe(true);

      // Allocate Asset: enabled for Manager
      expect(allocateAssetBtn).not.toBeDisabled();
      fireEvent.click(allocateAssetBtn);
      expect(useAssetStore.getState().isAllocateModalOpen).toBe(true);
    });

    it('should enable Allocations submenu items for Manager', () => {
      render(
        <TestSidebarWrapper>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      // Expand Allocations submenu
      const expandAllocationsBtn = screen.getByLabelText('Expand Allocations');
      fireEvent.click(expandAllocationsBtn);

      const newAllocationBtn = screen.getByRole('button', { name: 'New Allocation' });
      const activeAllocationsBtn = screen.getByRole('button', { name: 'Active Allocations' });

      expect(newAllocationBtn).toBeInTheDocument();
      expect(newAllocationBtn).not.toBeDisabled();
      expect(activeAllocationsBtn).toBeInTheDocument();
      expect(activeAllocationsBtn).not.toBeDisabled();

      fireEvent.click(newAllocationBtn);
      expect(useAssetStore.getState().isAllocateModalOpen).toBe(true);
    });

    it('should hide Add Employees and its expand icon under Employees for Manager (restricted user admin)', () => {
      render(
        <TestSidebarWrapper>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      expect(screen.queryByLabelText('Expand Employees')).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Add Employees' })).not.toBeInTheDocument();
      expect(useEmployeeStore.getState().isAddModalOpen).toBe(false);
    });
  });

  describe('VIEWER Role', () => {
    beforeEach(() => {
      useAuthStore.setState({
        user: {
          id: 'usr_viewer_01',
          name: 'Michael Vance',
          email: 'viewer@assetops.com',
          role: 'VIEWER',
        },
        isAuthenticated: true,
      });
    });

    it('should only show Dashboard, Assets, and History for Viewer', () => {
      render(
        <TestSidebarWrapper>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      expect(screen.getByText('Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Assets')).toBeInTheDocument();
      expect(screen.getByText('History')).toBeInTheDocument();

      // Employees, Allocations, Reports, Settings should be hidden
      expect(screen.queryByText('Employees')).not.toBeInTheDocument();
      expect(screen.queryByText('Allocations')).not.toBeInTheDocument();
      expect(screen.queryByText('Reports')).not.toBeInTheDocument();
      expect(screen.queryByText('Settings')).not.toBeInTheDocument();
    });

    it('should hide all unauthorized submenu items and expand icon under Assets for Viewer', () => {
      render(
        <TestSidebarWrapper>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      expect(screen.queryByLabelText('Expand Assets')).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Add Asset' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Allocate Asset' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Asset Requests' })).not.toBeInTheDocument();
    });
  });

  describe('Mobile Drawer RBAC', () => {
    beforeEach(() => {
      useAuthStore.setState({
        user: {
          id: 'usr_manager_01',
          name: 'Sarah Jenkins',
          email: 'manager@assetops.com',
          role: 'MANAGER',
        },
        isAuthenticated: true,
      });
    });

    it('should hide unauthorized submenus and their expand buttons in mobile drawer for Manager', () => {
      render(
        <TestSidebarWrapper openMobile={true}>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      // Find mobile expand buttons for Assets
      const expandAssetsButtons = screen.getAllByLabelText('Expand Assets');
      expect(expandAssetsButtons.length).toBeGreaterThan(0);
      expandAssetsButtons.forEach((btn) => fireEvent.click(btn));

      const addAssetButtons = screen.getAllByRole('button', { name: 'Add Asset' });
      const allocateAssetButtons = screen.getAllByRole('button', { name: 'Allocate Asset' });

      // Add Asset & Allocate Asset are enabled for Manager
      addAssetButtons.forEach((btn) => expect(btn).not.toBeDisabled());
      allocateAssetButtons.forEach((btn) => expect(btn).not.toBeDisabled());

      // Employees has no accessible submenus for Manager, so expand button and submenu are hidden
      expect(screen.queryAllByLabelText('Expand Employees')).toHaveLength(0);
      expect(screen.queryAllByRole('button', { name: 'Add Employees' })).toHaveLength(0);
    });
  });

  describe('Sidebar Skeleton & Collapse States', () => {
    beforeEach(() => {
      useAuthStore.setState({
        user: {
          id: 'usr_admin_01',
          name: 'Admin User',
          email: 'admin@assetops.com',
          role: 'ADMIN',
        },
        isAuthenticated: true,
      });
    });

    it('should render SidebarSkeleton when isLoading prop is true', () => {
      const { container } = render(
        <TestSidebarWrapper defaultOpen={true}>
          <Sidebar isLoading={true} />
        </TestSidebarWrapper>,
      );

      const skeleton = container.querySelector('[data-slot="sidebar-skeleton"]');
      expect(skeleton).toBeInTheDocument();
      expect(skeleton).toHaveClass('w-64');
    });

    it('should render collapsed SidebarSkeleton when isCollapsed is true and isLoading is true', () => {
      const { container } = render(
        <TestSidebarWrapper defaultOpen={false}>
          <Sidebar isLoading={true} />
        </TestSidebarWrapper>,
      );

      const skeleton = container.querySelector('[data-slot="sidebar-skeleton"]');
      expect(skeleton).toBeInTheDocument();
      expect(skeleton).toHaveClass('w-20');
    });

    it('should render icon-only collapsed desktop sidebar when isCollapsed is true', () => {
      const { container } = render(
        <TestSidebarWrapper defaultOpen={false}>
          <Sidebar />
        </TestSidebarWrapper>,
      );

      const sidebarContainer = container.querySelector('[data-slot="sidebar"]');
      expect(sidebarContainer).toBeInTheDocument();
      expect(sidebarContainer).toHaveAttribute('data-state', 'collapsed');
    });
  });
});
