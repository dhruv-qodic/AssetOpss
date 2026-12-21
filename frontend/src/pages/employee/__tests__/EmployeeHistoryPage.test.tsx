import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import EmployeeHistoryPage from '../EmployeeHistoryPage';
import { useAuthStore } from '@/store/useAuthStore';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import * as historyExport from '@/utils/historyExport';

const mockNavigate = vi.fn();

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('EmployeeHistoryPage Component', () => {
  const mockUser = {
    id: 'usr_emp_42',
    employeeId: 'EMP-042',
    name: 'David Miller',
    email: 'david@company.com',
    role: 'EMPLOYEE' as const,
    department: 'Engineering',
    location: 'Headquarters',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    useActivityStore.getState().clearActivities();
    useAssetStore.setState({ assets: [] });
    useEmployeePortalStore.setState({ requests: [] });
    useAuthStore.setState({
      user: mockUser,
      isAuthenticated: true,
    });
  });

  const renderPage = () => {
    return render(
      <MemoryRouter>
        <EmployeeHistoryPage />
      </MemoryRouter>,
    );
  };

  it('renders employee history page header, kpi cards, filter bar, and empty state when no activities exist', () => {
    renderPage();

    expect(screen.getByTestId('employee-history-page')).toBeInTheDocument();
    expect(screen.getByText('My Activity History')).toBeInTheDocument();
    expect(screen.getByTestId('employee-history-kpi-cards')).toBeInTheDocument();
    expect(screen.getByTestId('employee-history-filter-bar')).toBeInTheDocument();
    expect(screen.getByTestId('employee-history-empty')).toBeInTheDocument();
  });

  it('displays activities belonging to the logged-in employee and ignores other users activities', () => {
    // 1. Activity by logged-in employee
    useActivityStore.getState().logActivity({
      title: 'Requested MacBook Pro 16',
      description: 'Employee requisition REQ-1001 for MacBook Pro 16 submitted.',
      entityName: 'MacBook Pro 16',
      entityId: 'REQ-1001',
      actor: {
        name: 'David Miller',
        email: 'david@company.com',
        role: 'Employee',
        avatarInitials: 'DM',
      },
      metadata: {
        requestId: 'REQ-1001',
        employeeId: 'EMP-042',
        employeeEmail: 'david@company.com',
        workflowMode: 'NEW_ASSET',
      },
    });

    // 2. Activity by another employee (should NOT be visible to David)
    useActivityStore.getState().logActivity({
      title: 'Requested Mechanical Keyboard',
      description: 'Employee requisition for keyboard.',
      entityName: 'Mechanical Keyboard',
      entityId: 'REQ-1002',
      actor: {
        name: 'Alice Cooper',
        email: 'alice@company.com',
        role: 'Employee',
        avatarInitials: 'AC',
      },
      metadata: {
        requestId: 'REQ-1002',
        employeeId: 'EMP-099',
        employeeEmail: 'alice@company.com',
        workflowMode: 'NEW_ASSET',
      },
    });

    // 3. Admin company-wide activity (should NOT be visible to David)
    useActivityStore.getState().logActivity({
      title: 'Added Server Rack to Company Pool',
      entityName: 'Server Rack',
      entityId: 'AST-8888',
      actor: {
        name: 'Admin Boss',
        email: 'admin@assetops.com',
        role: 'IT Administrator',
        avatarInitials: 'AB',
      },
    });

    renderPage();

    expect(screen.getByText('Requested MacBook Pro 16')).toBeInTheDocument();
    expect(screen.queryByText('Requested Mechanical Keyboard')).not.toBeInTheDocument();
    expect(screen.queryByText('Added Server Rack to Company Pool')).not.toBeInTheDocument();
  });

  it('opens detail modal displaying full activity details when clicking a history row or view button', () => {
    const activity = useActivityStore.getState().logActivity({
      title: 'Issue Reported: Battery Draining',
      description: 'Battery drains rapidly within 1 hour of normal use.',
      entityName: 'Dell XPS 15',
      entityId: 'AST-2020',
      action: 'Issue Reported',
      actor: {
        name: 'David Miller',
        email: 'david@company.com',
        role: 'Employee',
        avatarInitials: 'DM',
      },
      metadata: {
        requestId: 'REQ-3001',
        issueCategory: 'Battery & Power',
        priority: 'HIGH',
        employeeId: 'EMP-042',
        employeeEmail: 'david@company.com',
        workflowMode: 'REPORT_ISSUE',
      },
      statusBadge: { label: 'Issue Reported', variant: 'amber' },
      isUnread: true,
    });

    renderPage();

    const viewBtn = screen.getByTestId(`view-detail-btn-${activity.id}`);
    fireEvent.click(viewBtn);

    const modal = screen.getByTestId('employee-history-detail-modal');
    expect(modal).toBeInTheDocument();
    expect(within(modal).getByText('Issue Reported: Battery Draining')).toBeInTheDocument();
    expect(
      within(modal).getByText('Battery drains rapidly within 1 hour of normal use.'),
    ).toBeInTheDocument();
    expect(within(modal).getByText('Dell XPS 15')).toBeInTheDocument();
    expect(within(modal).getByText('AST-2020')).toBeInTheDocument();
    expect(within(modal).getByText('Battery & Power')).toBeInTheDocument();
    expect(within(modal).getByText('HIGH')).toBeInTheDocument();
    expect(within(modal).getByText('REQ-3001')).toBeInTheDocument();

    // Context navigation button
    const contextBtn = screen.getByTestId('detail-modal-context-btn');
    expect(contextBtn).toHaveTextContent('View in Reports & Requests');
    fireEvent.click(contextBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/employee/requests');
  });

  it('filters history records by category tabs', () => {
    // Requisition
    useActivityStore.getState().logActivity({
      title: 'Requested 4K Monitor',
      entityName: 'Dell 4K Monitor',
      actor: {
        name: 'David Miller',
        email: 'david@company.com',
        role: 'Employee',
        avatarInitials: 'DM',
      },
      metadata: { workflowMode: 'NEW_ASSET', employeeEmail: 'david@company.com' },
    });

    // Issue Report
    useActivityStore.getState().logActivity({
      title: 'Issue Reported: Keyboard Keys Stuck',
      action: 'Issue Reported',
      actionType: 'maintenance',
      entityName: 'MacBook Pro 16',
      actor: {
        name: 'David Miller',
        email: 'david@company.com',
        role: 'Employee',
        avatarInitials: 'DM',
      },
      metadata: { workflowMode: 'REPORT_ISSUE', employeeEmail: 'david@company.com' },
    });

    // Profile Update
    useActivityStore.getState().logActivity({
      title: 'Updated David Miller Profile',
      action: 'Profile Updated',
      actionType: 'employee_updated',
      category: 'employee',
      entityName: 'David Miller (EMP-042)',
      entityId: 'EMP-042',
      actor: {
        name: 'David Miller',
        email: 'david@company.com',
        role: 'Employee',
        avatarInitials: 'DM',
      },
      metadata: { employeeEmail: 'david@company.com' },
    });

    renderPage();

    expect(screen.getByText('Requested 4K Monitor')).toBeInTheDocument();
    expect(screen.getByText('Issue Reported: Keyboard Keys Stuck')).toBeInTheDocument();
    expect(screen.getByText('Updated David Miller Profile')).toBeInTheDocument();

    // Click "Asset Requests" tab
    fireEvent.click(screen.getByTestId('history-tab-requests'));
    expect(screen.getByText('Requested 4K Monitor')).toBeInTheDocument();
    expect(screen.queryByText('Issue Reported: Keyboard Keys Stuck')).not.toBeInTheDocument();
    expect(screen.queryByText('Updated David Miller Profile')).not.toBeInTheDocument();

    // Click "Issue Reports" tab
    fireEvent.click(screen.getByTestId('history-tab-issues'));
    expect(screen.queryByText('Requested 4K Monitor')).not.toBeInTheDocument();
    expect(screen.getByText('Issue Reported: Keyboard Keys Stuck')).toBeInTheDocument();
    expect(screen.queryByText('Updated David Miller Profile')).not.toBeInTheDocument();

    // Click "Profile Updates" tab
    fireEvent.click(screen.getByTestId('history-tab-profile'));
    expect(screen.queryByText('Requested 4K Monitor')).not.toBeInTheDocument();
    expect(screen.queryByText('Issue Reported: Keyboard Keys Stuck')).not.toBeInTheDocument();
    expect(screen.getByText('Updated David Miller Profile')).toBeInTheDocument();
  });

  it('filters history records by search keyword', () => {
    useActivityStore.getState().logActivity({
      title: 'Requested Logitech MX Master 3S',
      description: 'Ergonomic wireless mouse',
      entityName: 'Logitech Mouse',
      entityId: 'AST-MOUSE',
      actor: {
        name: 'David Miller',
        email: 'david@company.com',
        role: 'Employee',
        avatarInitials: 'DM',
      },
      metadata: { employeeEmail: 'david@company.com' },
    });

    useActivityStore.getState().logActivity({
      title: 'Requested UltraWide Screen',
      description: '34-inch curved display',
      entityName: 'LG UltraWide',
      entityId: 'AST-LG',
      actor: {
        name: 'David Miller',
        email: 'david@company.com',
        role: 'Employee',
        avatarInitials: 'DM',
      },
      metadata: { employeeEmail: 'david@company.com' },
    });

    renderPage();

    const searchInput = screen.getByTestId('history-search-input');
    fireEvent.change(searchInput, { target: { value: 'Logitech' } });

    expect(screen.getByText('Requested Logitech MX Master 3S')).toBeInTheDocument();
    expect(screen.queryByText('Requested UltraWide Screen')).not.toBeInTheDocument();
  });

  it('triggers Excel export when clicking Export Logs', () => {
    const exportSpy = vi.spyOn(historyExport, 'exportHistoryToExcel').mockReturnValue({
      success: true,
      count: 1,
      filename: 'my_activity_history.xlsx',
    });

    useActivityStore.getState().logActivity({
      title: 'Hardware Returned to Inventory Pool',
      entityName: 'ThinkPad X1',
      entityId: 'AST-777',
      actor: {
        name: 'David Miller',
        email: 'david@company.com',
        role: 'Employee',
        avatarInitials: 'DM',
      },
      metadata: { employeeEmail: 'david@company.com' },
    });

    renderPage();

    const exportBtn = screen.getByTestId('history-export-btn');
    fireEvent.click(exportBtn);

    expect(exportSpy).toHaveBeenCalled();
  });
});
