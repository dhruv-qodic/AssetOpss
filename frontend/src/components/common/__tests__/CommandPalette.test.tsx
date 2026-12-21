import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import CommandPalette from '@/components/common/CommandPalette';
import Navbar from '@/components/common/Navbar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useThemeStore } from '@/store/useThemeStore';
import { useCommandPaletteStore } from '@/store/useCommandPaletteStore';
import type { User } from '@/types/auth';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockAdminUser: User = {
  id: 'usr-admin-1',
  name: 'Admin User',
  email: 'admin@assetops.com',
  role: 'ADMIN',
};

const mockViewerUser: User = {
  id: 'usr-viewer-1',
  name: 'Viewer User',
  email: 'viewer@assetops.com',
  role: 'VIEWER',
};

const mockManagerUser: User = {
  id: 'usr-manager-1',
  name: 'Manager User',
  email: 'manager@assetops.com',
  role: 'MANAGER',
};

function renderPalette(props: Partial<React.ComponentProps<typeof CommandPalette>> = {}) {
  return render(
    <MemoryRouter>
      <CommandPalette {...props} />
    </MemoryRouter>,
  );
}

function renderNavbar() {
  return render(
    <MemoryRouter>
      <SidebarProvider defaultOpen={true}>
        <Navbar />
      </SidebarProvider>
    </MemoryRouter>,
  );
}

describe('CommandPalette Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuthStore.setState({
      user: mockAdminUser,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });

    useCommandPaletteStore.setState({ isOpen: false });

    useAssetStore.setState({
      isAddModalOpen: false,
      isAllocateModalOpen: false,
    });

    useEmployeeStore.setState({
      isAddModalOpen: false,
    });

    useThemeStore.setState({
      theme: 'light',
      resolvedTheme: 'light',
    });
  });

  describe('Opening and Closing', () => {
    it('should not render dialog content when closed', () => {
      renderPalette({ open: false });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should render dialog content and focus input when open', () => {
      renderPalette({ open: true });
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByPlaceholderText(/type a command or search/i)).toBeInTheDocument();
    });

    it('should open and close via store state in uncontrolled mode', () => {
      renderPalette();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      act(() => {
        useCommandPaletteStore.getState().open();
      });
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      act(() => {
        useCommandPaletteStore.getState().close();
      });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should toggle open state with Ctrl+K shortcut', () => {
      renderPalette();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      // Press Ctrl+K to open
      fireEvent.keyDown(window, {
        key: 'k',
        ctrlKey: true,
        bubbles: true,
      });
      expect(screen.getByRole('dialog')).toBeInTheDocument();

      // Press Ctrl+K again to close
      fireEvent.keyDown(window, {
        key: 'k',
        ctrlKey: true,
        bubbles: true,
      });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('should close when Escape key is pressed', () => {
      const onOpenChange = vi.fn();
      renderPalette({ open: true, onOpenChange });

      const dialog = screen.getByRole('dialog');
      fireEvent.keyDown(dialog, { key: 'Escape', bubbles: true });

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('should close when the dialog close button is clicked', () => {
      const onOpenChange = vi.fn();
      renderPalette({ open: true, onOpenChange });

      const closeBtn = screen.getByLabelText(/close dialog/i);
      fireEvent.click(closeBtn);

      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe('Searching and Filtering', () => {
    it('should filter commands by title', () => {
      renderPalette({ open: true });

      const input = screen.getByPlaceholderText(/type a command or search/i);
      fireEvent.change(input, { target: { value: 'Assets' } });

      // Should show Assets page
      expect(screen.getByText('Assets')).toBeInTheDocument();
      // Should not show Reports
      expect(screen.queryByText('Reports')).not.toBeInTheDocument();
    });

    it('should filter commands by keyword', () => {
      renderPalette({ open: true });

      const input = screen.getByPlaceholderText(/type a command or search/i);
      fireEvent.change(input, { target: { value: 'inventory' } });

      // Assets page has 'inventory' in keywords
      expect(screen.getByText('Assets')).toBeInTheDocument();
      expect(screen.queryByText('Employees')).not.toBeInTheDocument();
    });

    it('should filter commands by category', () => {
      renderPalette({ open: true });

      const input = screen.getByPlaceholderText(/type a command or search/i);
      fireEvent.change(input, { target: { value: 'Preferences' } });

      expect(screen.getByText(/Switch to Dark Mode/i)).toBeInTheDocument();
    });

    it('should show empty message when query does not match any commands', () => {
      renderPalette({ open: true });

      const input = screen.getByPlaceholderText(/type a command or search/i);
      fireEvent.change(input, { target: { value: 'NonexistentCommandXYZ' } });

      expect(screen.getByText(/No commands found for/i)).toBeInTheDocument();
      expect(screen.getByText(/NonexistentCommandXYZ/i)).toBeInTheDocument();
    });

    it('should clear search input when clear button is clicked', () => {
      renderPalette({ open: true });

      const input = screen.getByPlaceholderText(/type a command or search/i);
      fireEvent.change(input, { target: { value: 'reports' } });
      expect(input).toHaveValue('reports');

      const clearBtn = screen.getByLabelText(/clear search input/i);
      fireEvent.click(clearBtn);

      expect(input).toHaveValue('');
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });
  });

  describe('Keyboard Navigation', () => {
    it('should navigate down with ArrowDown and up with ArrowUp', () => {
      renderPalette({ open: true });

      const input = screen.getByPlaceholderText(/type a command or search/i);

      // Initial active item should be first item (Dashboard)
      const dashboardItem = screen.getByRole('option', { name: /dashboard/i });
      expect(dashboardItem).toHaveAttribute('data-selected', 'true');

      // Arrow Down moves to next item (Assets)
      fireEvent.keyDown(input, { key: 'ArrowDown', bubbles: true });
      const assetsItem = screen.getByRole('option', { name: /assets/i });
      expect(assetsItem).toHaveAttribute('data-selected', 'true');
      expect(dashboardItem).toHaveAttribute('data-selected', 'false');

      // Arrow Up wraps back to previous item (Dashboard)
      fireEvent.keyDown(input, { key: 'ArrowUp', bubbles: true });
      expect(dashboardItem).toHaveAttribute('data-selected', 'true');
    });

    it('should navigate to first item with Home and last item with End', () => {
      renderPalette({ open: true });

      const input = screen.getByPlaceholderText(/type a command or search/i);

      // Press End to jump to last command
      fireEvent.keyDown(input, { key: 'End', bubbles: true });
      const logoutItem = screen.getByRole('option', { name: /log\s*out|logout/i });
      expect(logoutItem).toHaveAttribute('data-selected', 'true');

      // Press Home to jump back to first command
      fireEvent.keyDown(input, { key: 'Home', bubbles: true });
      const dashboardItem = screen.getByRole('option', { name: /dashboard/i });
      expect(dashboardItem).toHaveAttribute('data-selected', 'true');
    });

    it('should execute active item when Enter is pressed', () => {
      const onOpenChange = vi.fn();
      renderPalette({ open: true, onOpenChange });

      const input = screen.getByPlaceholderText(/type a command or search/i);

      // Filter for Assets and press Enter
      fireEvent.change(input, { target: { value: 'Assets' } });
      fireEvent.keyDown(input, { key: 'Enter', bubbles: true });

      expect(mockNavigate).toHaveBeenCalledWith('/assets');
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe('Page Navigation & Action Execution', () => {
    it('should navigate to page when clicking a page command', () => {
      const onOpenChange = vi.fn();
      renderPalette({ open: true, onOpenChange });

      const assetsOption = screen.getByRole('option', { name: /assets/i });
      fireEvent.click(assetsOption);

      expect(mockNavigate).toHaveBeenCalledWith('/assets');
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('should trigger openAddModal when clicking "Add Asset"', () => {
      const onOpenChange = vi.fn();
      renderPalette({ open: true, onOpenChange });

      const addAssetOption = screen.getByRole('option', { name: /add asset/i });
      fireEvent.click(addAssetOption);

      expect(useAssetStore.getState().isAddModalOpen).toBe(true);
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('should trigger openAllocateModal when clicking "Allocate Asset"', () => {
      const onOpenChange = vi.fn();
      renderPalette({ open: true, onOpenChange });

      const allocateAssetOption = screen.getByRole('option', { name: /allocate asset/i });
      fireEvent.click(allocateAssetOption);

      expect(useAssetStore.getState().isAllocateModalOpen).toBe(true);
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('should trigger openAddEmployeeModal when clicking "Add Employee"', () => {
      const onOpenChange = vi.fn();
      renderPalette({ open: true, onOpenChange });

      const addEmployeeOption = screen.getByRole('option', { name: /add employee/i });
      fireEvent.click(addEmployeeOption);

      expect(useEmployeeStore.getState().isAddModalOpen).toBe(true);
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('should toggle theme when clicking "Switch to Dark Mode"', () => {
      const onOpenChange = vi.fn();
      renderPalette({ open: true, onOpenChange });

      const themeOption = screen.getByRole('option', { name: /switch to dark mode/i });
      fireEvent.click(themeOption);

      expect(useThemeStore.getState().theme).toBe('dark');
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });

    it('should logout and navigate to /login when clicking "Log Out"', () => {
      const onOpenChange = vi.fn();
      renderPalette({ open: true, onOpenChange });

      const logoutOption = screen.getByRole('option', { name: /log\s*out|logout/i });
      fireEvent.click(logoutOption);

      expect(useAuthStore.getState().isAuthenticated).toBe(false);
      expect(useAuthStore.getState().user).toBeNull();
      expect(mockNavigate).toHaveBeenCalledWith('/login');
      expect(onOpenChange).toHaveBeenCalledWith(false);
    });
  });

  describe('Role-Based Access Control (RBAC)', () => {
    it('ADMIN role: sees all pages and actions', () => {
      useAuthStore.setState({ user: mockAdminUser, isAuthenticated: true });
      renderPalette({ open: true });

      expect(screen.getByRole('option', { name: /^dashboard/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^assets/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^employees/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^allocations/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^active allocations/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^history/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^reports/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^settings/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /add asset/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /allocate asset/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /add employee/i })).toBeInTheDocument();
    });

    it('VIEWER role: hides unauthorized pages and actions when filterUnauthorized is true', () => {
      useAuthStore.setState({ user: mockViewerUser, isAuthenticated: true });
      renderPalette({ open: true, filterUnauthorized: true });

      // Allowed
      expect(screen.getByRole('option', { name: /^dashboard/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^assets/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^history/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /switch to dark mode/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /log\s*out|logout/i })).toBeInTheDocument();

      // Hidden
      expect(screen.queryByRole('option', { name: /^employees/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /^allocations/i })).not.toBeInTheDocument();
      expect(
        screen.queryByRole('option', { name: /^active allocations/i }),
      ).not.toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /^reports/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /^settings/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /add asset/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /allocate asset/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /add employee/i })).not.toBeInTheDocument();
    });

    it('VIEWER role: displays unauthorized commands as disabled/restricted when filterUnauthorized is false', () => {
      useAuthStore.setState({ user: mockViewerUser, isAuthenticated: true });
      renderPalette({ open: true, filterUnauthorized: false });

      const reportsOption = screen.getByRole('option', { name: /^reports/i });
      expect(reportsOption).toBeInTheDocument();
      expect(reportsOption).toHaveAttribute('aria-disabled', 'true');
      expect(reportsOption).toHaveAttribute('data-disabled', 'true');
      expect(screen.getAllByText('Restricted').length).toBeGreaterThan(0);

      // Attempting to click disabled command should not trigger navigation
      fireEvent.click(reportsOption);
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('MANAGER role: sees permitted pages and actions but hides Admin-only commands', () => {
      useAuthStore.setState({ user: mockManagerUser, isAuthenticated: true });
      renderPalette({ open: true, filterUnauthorized: true });

      // Allowed for Manager
      expect(screen.getByRole('option', { name: /^dashboard/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^assets/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^employees/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^allocations/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /^active allocations/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /add asset/i })).toBeInTheDocument();
      expect(screen.getByRole('option', { name: /allocate asset/i })).toBeInTheDocument();

      // Prohibited for Manager (Admin only)
      expect(screen.queryByRole('option', { name: /^reports/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /^settings/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('option', { name: /add employee/i })).not.toBeInTheDocument();
    });
  });

  describe('Navbar Integration', () => {
    it('should render search button in Navbar and open Command Palette when clicked', () => {
      renderNavbar();

      const searchBtn = screen.getByRole('button', { name: /open command palette/i });
      expect(searchBtn).toBeInTheDocument();

      expect(useCommandPaletteStore.getState().isOpen).toBe(false);
      fireEvent.click(searchBtn);
      expect(useCommandPaletteStore.getState().isOpen).toBe(true);
    });
  });
});
