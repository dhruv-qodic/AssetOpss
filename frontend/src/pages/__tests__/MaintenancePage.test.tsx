import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MaintenancePage } from '@/pages/MaintenancePage';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { useAssetStore } from '@/store/useAssetStore';
import { MOCK_ASSETS } from '@/mocks/seed/assets';
import { toast } from 'sonner';

import type { MaintenanceTicket } from '@/types/maintenance';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
  },
}));

const testMockTickets: MaintenanceTicket[] = [
  {
    id: 'mnt_001',
    ticketId: 'MNT-1001',
    assetId: 'ast_001',
    assetName: 'Dell Laptop',
    assetCategory: 'Laptop',
    assetLocation: 'Headquarters',
    title: 'Battery degraded below threshold & thermal repaste',
    description: 'Diagnostic tool reports battery health is at 52%.',
    dueDate: '2028-11-15',
    cost: 145,
    status: 'Open',
    priority: 'High',
    assignedTechnician: 'Alex Rivera (Hardware Ops)',
    createdAt: '2026-10-26T09:30:00Z',
    updatedAt: '2026-10-26T09:30:00Z',
  },
  {
    id: 'mnt_002',
    ticketId: 'MNT-1002',
    assetId: 'ast_002',
    assetName: 'Dell UltraSharp Monitor',
    assetCategory: 'Monitor',
    assetLocation: 'San Francisco',
    title: 'Intermittent screen flickering on DisplayPort 1.4',
    description: 'Monitor randomly goes black for 2-3 seconds.',
    dueDate: '2026-11-10',
    cost: 210,
    status: 'In Progress',
    priority: 'Critical',
    assignedTechnician: 'Marcus Vance (Display Lab)',
    createdAt: '2026-10-22T14:15:00Z',
    updatedAt: '2026-10-28T11:00:00Z',
  },
  {
    id: 'mnt_003',
    ticketId: 'MNT-1003',
    assetId: 'ast_003',
    assetName: 'HP EliteBook',
    assetCategory: 'Laptop',
    assetLocation: 'New York Office',
    title: 'Stuck keyboard spacebar & spilled liquid residue',
    description: 'Requires ultrasonic keycap cleaning.',
    dueDate: '2026-10-20',
    cost: 75,
    status: 'Open',
    priority: 'High',
    assignedTechnician: 'Chloe Bennett (IT Depot)',
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: '2026-10-21T08:30:00Z',
  },
  {
    id: 'mnt_006',
    ticketId: 'MNT-1006',
    assetId: 'ast_006',
    assetName: 'Cisco Catalyst 9200',
    assetCategory: 'Networking',
    assetLocation: 'Headquarters',
    title: 'Redundant cooling fan 2 RPM low alert & bearing noise',
    description: 'SNMP monitoring warning for fan.',
    dueDate: '2026-11-05',
    cost: 95,
    status: 'In Progress',
    priority: 'High',
    assignedTechnician: 'Robert Torres (Infrastructure)',
    createdAt: '2026-10-24T08:00:00Z',
    updatedAt: '2026-10-28T14:20:00Z',
  },
  {
    id: 'mnt_007',
    ticketId: 'MNT-1007',
    assetId: 'ast_007',
    assetName: 'Apple iPad Pro 12.9"',
    assetCategory: 'Tablet',
    assetLocation: 'Remote',
    title: 'Digitizer ghost touch & hairline corner glass crack',
    description: 'Screen registers erratic touches.',
    dueDate: '2026-10-18',
    cost: 290,
    status: 'Cancelled',
    priority: 'Critical',
    assignedTechnician: 'Chloe Bennett (IT Depot)',
    createdAt: '2026-10-05T13:40:00Z',
    updatedAt: '2026-10-19T09:10:00Z',
  },
];

describe('MaintenancePage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useMaintenanceStore.setState({
      tickets: [...testMockTickets],
      isCreateModalOpen: false,
      isDetailsModalOpen: false,
      isDeleteModalOpen: false,
      selectedTicket: null,
      ticketToDelete: null,
    });

    useAssetStore.setState({
      assets: [...MOCK_ASSETS],
    });
  });

  it('should display "No maintenance tickets available" along with an option to create a ticket when store is empty', () => {
    useMaintenanceStore.setState({ tickets: [] });
    render(<MaintenancePage />);

    expect(screen.getByText('No maintenance tickets available')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /create maintenance ticket/i })).toHaveLength(2);
  });

  it('should successfully open create ticket dialog when clicking the create ticket button in the empty state', () => {
    useMaintenanceStore.setState({ tickets: [] });
    render(<MaintenancePage />);

    const emptyStateButton = screen.getAllByRole('button', {
      name: /create maintenance ticket/i,
    })[1];
    fireEvent.click(emptyStateButton);

    expect(useMaintenanceStore.getState().isCreateModalOpen).toBe(true);
    expect(screen.getByText(/select hardware asset/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/issue \/ maintenance title/i)).toBeInTheDocument();
  });

  it('should render the dashboard-style header, subtitle, and create ticket button', () => {
    render(<MaintenancePage />);

    expect(screen.getByRole('heading', { name: /maintenance tickets/i })).toBeInTheDocument();
    expect(
      screen.getByText(/track, schedule, and resolve hardware maintenance tickets/i),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create maintenance ticket/i })).toBeInTheDocument();
  });

  it('should render summary cards for Open, In Progress, Overdue, and Completed tickets', () => {
    render(<MaintenancePage />);

    expect(screen.getByTestId('stat-card-open')).toBeInTheDocument();
    expect(screen.getByTestId('stat-card-in-progress')).toBeInTheDocument();
    expect(screen.getByTestId('stat-card-overdue')).toBeInTheDocument();
    expect(screen.getByTestId('stat-card-completed')).toBeInTheDocument();

    expect(screen.getByText('Open Tickets')).toBeInTheDocument();
    expect(
      within(screen.getByTestId('stat-card-in-progress')).getByText('In Progress'),
    ).toBeInTheDocument();
    expect(screen.getByText('Overdue Tickets')).toBeInTheDocument();
    expect(screen.getByText('Completed Tickets')).toBeInTheDocument();
  });

  it('should render the ticket table with all required columns: Ticket ID, Asset, Title, Due Date, Cost, Status, Actions', () => {
    render(<MaintenancePage />);

    expect(screen.getByText('Ticket ID')).toBeInTheDocument();
    expect(screen.getByText('Asset')).toBeInTheDocument();
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Due Date')).toBeInTheDocument();
    expect(screen.getByText('Cost')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  it('should open create ticket dialog when clicking the Create Maintenance Ticket button', () => {
    render(<MaintenancePage />);

    const createBtn = screen.getByRole('button', { name: /create maintenance ticket/i });
    fireEvent.click(createBtn);

    expect(useMaintenanceStore.getState().isCreateModalOpen).toBe(true);
    expect(screen.getByText(/select hardware asset/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/issue \/ maintenance title/i)).toBeInTheDocument();
  });

  it('should open ticket details modal when clicking on a ticket ID in the table and display the Asset section Asset ID', () => {
    render(<MaintenancePage />);

    // In the table, MNT-1001 is linked to ast_001 which has Asset ID A1001
    expect(screen.getAllByText('A1001').length).toBeGreaterThanOrEqual(1);

    const ticketBtn = screen.getByRole('button', { name: 'MNT-1001' });
    fireEvent.click(ticketBtn);

    expect(useMaintenanceStore.getState().isDetailsModalOpen).toBe(true);
    expect(useMaintenanceStore.getState().selectedTicket?.ticketId).toBe('MNT-1001');
    // Details modal shows Linked Hardware Asset with A1001
    expect(screen.getByText('Linked Hardware Asset')).toBeInTheDocument();
    expect(screen.getAllByText('A1001').length).toBeGreaterThanOrEqual(2);
  });

  it('should filter tickets via search input and restore when cleared', () => {
    render(<MaintenancePage />);

    expect(screen.getByText('MNT-1001')).toBeInTheDocument();
    expect(screen.getByText('MNT-1002')).toBeInTheDocument();

    const searchInput = screen.getByTestId('maintenance-search-input');
    fireEvent.change(searchInput, { target: { value: 'DisplayPort' } });

    expect(screen.queryByText('MNT-1001')).not.toBeInTheDocument();
    expect(screen.getByText('MNT-1002')).toBeInTheDocument();

    // Clear search using the X button
    const clearBtn = screen.getByTestId('clear-search-button');
    fireEvent.click(clearBtn);

    expect(screen.getByText('MNT-1001')).toBeInTheDocument();
    expect(screen.getByText('MNT-1002')).toBeInTheDocument();
  });

  it('should filter tickets by status using the status dropdown and show active badge', () => {
    render(<MaintenancePage />);

    const statusCombobox = screen.getByTestId('maintenance-status-filter');
    fireEvent.click(statusCombobox);

    const inProgressOption = screen.getByRole('option', { name: 'In Progress' });
    fireEvent.click(inProgressOption);

    // MNT-1002 and MNT-1006 are In Progress; MNT-1001 is Open
    expect(screen.getByText('MNT-1002')).toBeInTheDocument();
    expect(screen.queryByText('MNT-1001')).not.toBeInTheDocument();
    expect(screen.getByTestId('active-status-badge')).toHaveTextContent('Status: In Progress');
  });

  it('should filter tickets by category using the category dropdown and show active badge', () => {
    render(<MaintenancePage />);

    const categoryCombobox = screen.getByTestId('maintenance-category-filter');
    fireEvent.click(categoryCombobox);

    const monitorOption = screen.getByRole('option', { name: 'Monitor' });
    fireEvent.click(monitorOption);

    // MNT-1002 is Monitor; MNT-1001 is Laptop
    expect(screen.getByText('MNT-1002')).toBeInTheDocument();
    expect(screen.queryByText('MNT-1001')).not.toBeInTheDocument();
    expect(screen.getByTestId('active-category-badge')).toHaveTextContent('Category: Monitor');
  });

  it('should filter tickets by clicking summary KPI card and toggle back on second click', () => {
    render(<MaintenancePage />);

    const inProgressCard = screen.getByTestId('stat-card-in-progress');
    fireEvent.click(inProgressCard);

    expect(screen.getByText('MNT-1002')).toBeInTheDocument();
    expect(screen.queryByText('MNT-1001')).not.toBeInTheDocument();
    expect(screen.getByTestId('active-status-badge')).toHaveTextContent('Status: In Progress');

    // Click again to toggle back to 'All'
    fireEvent.click(inProgressCard);
    expect(screen.getByText('MNT-1001')).toBeInTheDocument();
    expect(screen.getByText('MNT-1002')).toBeInTheDocument();
    expect(screen.queryByTestId('active-status-badge')).not.toBeInTheDocument();
  });

  it('should filter tickets when clicking the Overdue KPI card', () => {
    render(<MaintenancePage />);

    const overdueCard = screen.getByTestId('stat-card-overdue');
    fireEvent.click(overdueCard);

    // MNT-1003 is overdue (due 2026-10-20), MNT-1001 is not (due 2028-11-15)
    expect(screen.getByText('MNT-1003')).toBeInTheDocument();
    expect(screen.queryByText('MNT-1001')).not.toBeInTheDocument();
    expect(screen.getByTestId('active-status-badge')).toHaveTextContent('Status: Overdue');
  });

  it('should reset all filters when clicking the toolbar Reset button', () => {
    render(<MaintenancePage />);

    const searchInput = screen.getByTestId('maintenance-search-input');
    fireEvent.change(searchInput, { target: { value: 'Dell' } });

    const resetBtn = screen.getByTestId('maintenance-reset-filters');
    fireEvent.click(resetBtn);

    expect(screen.getByText('MNT-1001')).toBeInTheDocument();
    expect(screen.getByText('MNT-1006')).toBeInTheDocument();
  });

  it('should show empty state when no tickets match and allow clearing filters', () => {
    render(<MaintenancePage />);

    const searchInput = screen.getByTestId('maintenance-search-input');
    fireEvent.change(searchInput, { target: { value: 'NonExistentXYZSearchTerm' } });

    expect(screen.getByText(/no maintenance tickets found/i)).toBeInTheDocument();
    const clearFiltersBtn = screen.getByRole('button', { name: /clear filters/i });
    fireEvent.click(clearFiltersBtn);

    expect(screen.getByText('MNT-1001')).toBeInTheDocument();
    expect(toast.info).toHaveBeenCalledWith('Filters have been reset');
  });

  it('should allow cancelling a ticket via the row actions dropdown and show toast', () => {
    render(<MaintenancePage />);

    // Ticket MNT-1001 is initially Open
    const actionsBtn = screen.getByLabelText('Actions for ticket MNT-1001');
    fireEvent.click(actionsBtn);

    const cancelOption = screen.getByRole('menuitem', { name: /cancel ticket/i });
    fireEvent.click(cancelOption);

    const ticket = useMaintenanceStore.getState().tickets.find((t) => t.ticketId === 'MNT-1001');
    expect(ticket?.status).toBe('Cancelled');
    expect(toast.success).toHaveBeenCalledWith('Ticket MNT-1001 cancelled successfully');
  });

  it('should allow cancelling a ticket via the ticket details modal and show toast', () => {
    render(<MaintenancePage />);

    // Open details modal for MNT-1001
    const ticketBtn = screen.getByRole('button', { name: 'MNT-1001' });
    fireEvent.click(ticketBtn);

    const cancelBtn = screen.getByRole('button', { name: /cancel ticket/i });
    fireEvent.click(cancelBtn);

    const ticket = useMaintenanceStore.getState().tickets.find((t) => t.ticketId === 'MNT-1001');
    expect(ticket?.status).toBe('Cancelled');
    expect(useMaintenanceStore.getState().isDetailsModalOpen).toBe(false);
    expect(toast.success).toHaveBeenCalledWith('Ticket MNT-1001 cancelled successfully');
  });

  it('should allow reopening a cancelled ticket via the row actions dropdown and show toast', () => {
    render(<MaintenancePage />);

    // Filter to Cancelled or find MNT-1007 which is Cancelled in seed
    const statusCombobox = screen.getByTestId('maintenance-status-filter');
    fireEvent.click(statusCombobox);
    const cancelledOption = screen.getByRole('option', { name: 'Cancelled' });
    fireEvent.click(cancelledOption);

    expect(screen.getByText('MNT-1007')).toBeInTheDocument();

    const actionsBtn = screen.getByLabelText('Actions for ticket MNT-1007');
    fireEvent.click(actionsBtn);

    const reopenOption = screen.getByRole('menuitem', { name: /reopen ticket/i });
    fireEvent.click(reopenOption);

    const ticket = useMaintenanceStore.getState().tickets.find((t) => t.ticketId === 'MNT-1007');
    expect(ticket?.status).toBe('Open');
    expect(toast.success).toHaveBeenCalledWith('Ticket MNT-1007 reopened successfully');
  });

  it('should open confirmation dialog when deleting ticket from row actions, and cancel properly', () => {
    render(<MaintenancePage />);

    const actionsBtn = screen.getByLabelText('Actions for ticket MNT-1001');
    fireEvent.click(actionsBtn);

    const deleteOption = screen.getByRole('menuitem', { name: /delete ticket/i });
    fireEvent.click(deleteOption);

    // Confirmation dialog should appear
    expect(screen.getByTestId('delete-maintenance-ticket-modal')).toBeInTheDocument();
    expect(screen.getByText('Delete Maintenance Ticket')).toBeInTheDocument();

    // Cancel deletion
    const cancelBtn = screen.getByTestId('delete-ticket-cancel');
    fireEvent.click(cancelBtn);

    // Modal should close and ticket should not be deleted
    expect(screen.queryByTestId('delete-maintenance-ticket-modal')).not.toBeInTheDocument();
    expect(useMaintenanceStore.getState().tickets.some((t) => t.ticketId === 'MNT-1001')).toBe(
      true,
    );
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('should delete ticket and show toast when confirming deletion in confirmation dialog', () => {
    render(<MaintenancePage />);

    const actionsBtn = screen.getByLabelText('Actions for ticket MNT-1001');
    fireEvent.click(actionsBtn);

    const deleteOption = screen.getByRole('menuitem', { name: /delete ticket/i });
    fireEvent.click(deleteOption);

    // Confirm deletion
    const confirmBtn = screen.getByTestId('delete-ticket-confirm');
    fireEvent.click(confirmBtn);

    expect(useMaintenanceStore.getState().tickets.some((t) => t.ticketId === 'MNT-1001')).toBe(
      false,
    );
    expect(toast.success).toHaveBeenCalledWith('Maintenance ticket MNT-1001 deleted successfully');
  });

  it('should open confirmation dialog when clicking Delete Ticket in details modal', () => {
    render(<MaintenancePage />);

    // Open details modal
    const ticketBtn = screen.getByRole('button', { name: 'MNT-1001' });
    fireEvent.click(ticketBtn);

    // Click delete inside details modal
    const deleteBtn = screen.getByRole('button', { name: /delete ticket/i });
    fireEvent.click(deleteBtn);

    // Details modal closes, Confirmation dialog opens
    expect(useMaintenanceStore.getState().isDetailsModalOpen).toBe(false);
    expect(screen.getByTestId('delete-maintenance-ticket-modal')).toBeInTheDocument();

    // Confirm deletion
    const confirmBtn = screen.getByTestId('delete-ticket-confirm');
    fireEvent.click(confirmBtn);

    expect(useMaintenanceStore.getState().tickets.some((t) => t.ticketId === 'MNT-1001')).toBe(
      false,
    );
    expect(toast.success).toHaveBeenCalledWith('Maintenance ticket MNT-1001 deleted successfully');
  });

  it('should show toast when marking ticket as In Progress from row actions', () => {
    render(<MaintenancePage />);

    const actionsBtn = screen.getByLabelText('Actions for ticket MNT-1001');
    fireEvent.click(actionsBtn);

    const inProgressOption = screen.getByRole('menuitem', { name: /mark as in progress/i });
    fireEvent.click(inProgressOption);

    const ticket = useMaintenanceStore.getState().tickets.find((t) => t.ticketId === 'MNT-1001');
    expect(ticket?.status).toBe('In Progress');
    expect(toast.success).toHaveBeenCalledWith('Ticket MNT-1001 marked as In Progress');
  });

  it('should show toast when marking ticket as Completed from row actions', () => {
    render(<MaintenancePage />);

    const actionsBtn = screen.getByLabelText('Actions for ticket MNT-1001');
    fireEvent.click(actionsBtn);

    const completedOption = screen.getByRole('menuitem', { name: /mark as completed/i });
    fireEvent.click(completedOption);

    const ticket = useMaintenanceStore.getState().tickets.find((t) => t.ticketId === 'MNT-1001');
    expect(ticket?.status).toBe('Completed');
    expect(toast.success).toHaveBeenCalledWith('Ticket MNT-1001 marked as Completed');
  });
});
