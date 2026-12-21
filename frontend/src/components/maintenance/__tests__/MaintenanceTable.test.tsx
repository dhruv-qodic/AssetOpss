import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MaintenanceTable } from '@/components/maintenance/MaintenanceTable';
import type { MaintenanceTicket } from '@/types/maintenance';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';

const mockTickets: MaintenanceTicket[] = [
  {
    id: 't_001',
    ticketId: 'MNT-1001',
    assetId: 'ast_001',
    assetName: 'Dell Latitude 5440',
    assetCategory: 'Laptop',
    assetLocation: 'Headquarters',
    title: 'Replace failing battery',
    description: 'Battery health degraded',
    dueDate: '2028-11-20',
    cost: 150,
    status: 'Open',
    priority: 'High',
    createdAt: '2026-10-25T10:00:00Z',
    updatedAt: '2026-10-25T10:00:00Z',
  },
  {
    id: 't_002',
    ticketId: 'MNT-1002',
    assetId: 'ast_002',
    assetName: 'Dell UltraSharp',
    assetCategory: 'Monitor',
    assetLocation: 'San Francisco',
    title: 'DisplayPort capacitor noise',
    description: 'High pitched coil whine',
    dueDate: '2026-10-15',
    cost: 85,
    status: 'In Progress',
    priority: 'Critical',
    createdAt: '2026-10-10T10:00:00Z',
    updatedAt: '2026-10-10T10:00:00Z',
  },
];

describe('MaintenanceTable Component', () => {
  beforeEach(() => {
    useMaintenanceStore.setState({
      tickets: mockTickets,
      isDetailsModalOpen: false,
      selectedTicket: null,
    });
  });

  it('should render table column headers correctly', () => {
    render(<MaintenanceTable tickets={mockTickets} />);

    expect(screen.getByText('Ticket ID')).toBeInTheDocument();
    expect(screen.getByText('Asset')).toBeInTheDocument();
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Due Date')).toBeInTheDocument();
    expect(screen.getByText('Cost')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Actions')).toBeInTheDocument();
  });

  it('should render ticket rows with details and status badges', () => {
    render(<MaintenanceTable tickets={mockTickets} />);

    expect(screen.getByText('MNT-1001')).toBeInTheDocument();
    expect(screen.getByText('Dell Latitude 5440')).toBeInTheDocument();
    expect(screen.getByText('Replace failing battery')).toBeInTheDocument();
    expect(screen.getByText('Open')).toBeInTheDocument();

    expect(screen.getByText('MNT-1002')).toBeInTheDocument();
    expect(screen.getByText('Dell UltraSharp')).toBeInTheDocument();
    expect(screen.getByText('DisplayPort capacitor noise')).toBeInTheDocument();
    expect(screen.getByText('Overdue')).toBeInTheDocument();
  });

  it('should render the asset ID code matching the Asset section', () => {
    render(<MaintenanceTable tickets={mockTickets} />);

    // ast_001 maps to A1001, ast_002 maps to A1002
    expect(screen.getByText('A1001')).toBeInTheDocument();
    expect(screen.getByText('A1002')).toBeInTheDocument();
  });

  it('should render Asset ID as a clickable button to open asset details', () => {
    render(<MaintenanceTable tickets={mockTickets} />);

    const assetBtn = screen.getByRole('button', { name: 'A1001' });
    expect(assetBtn).toBeInTheDocument();
    expect(assetBtn).toHaveClass('font-mono');
    fireEvent.click(assetBtn);
  });

  it('should open ticket details modal when clicking ticket ID or title', () => {
    render(<MaintenanceTable tickets={mockTickets} />);

    const ticketIdBtn = screen.getByRole('button', { name: 'MNT-1001' });
    fireEvent.click(ticketIdBtn);

    expect(useMaintenanceStore.getState().isDetailsModalOpen).toBe(true);
    expect(useMaintenanceStore.getState().selectedTicket?.ticketId).toBe('MNT-1001');
  });

  it('should render LoadingState when isLoading is true', () => {
    render(<MaintenanceTable tickets={mockTickets} isLoading={true} />);

    expect(screen.getByText(/loading maintenance tickets\.\.\./i)).toBeInTheDocument();
  });

  it('should render ErrorState with retry button when error is passed', () => {
    const handleRetry = vi.fn();
    render(
      <MaintenanceTable
        tickets={[]}
        error="Network error fetching tickets"
        onRetry={handleRetry}
      />,
    );

    expect(screen.getByText(/failed to load maintenance tickets/i)).toBeInTheDocument();
    expect(screen.getByText('Network error fetching tickets')).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /try again/i });
    fireEvent.click(retryBtn);
    expect(handleRetry).toHaveBeenCalled();
  });

  it('should render EmptyState with "No maintenance tickets available" when tickets array is empty', () => {
    const handleCreate = vi.fn();
    render(<MaintenanceTable tickets={[]} onCreateTicket={handleCreate} isFiltered={false} />);

    expect(screen.getByText(/no maintenance tickets available/i)).toBeInTheDocument();
    const createBtn = screen.getByRole('button', { name: /create maintenance ticket/i });
    fireEvent.click(createBtn);
    expect(handleCreate).toHaveBeenCalledTimes(1);
    expect(handleCreate).toHaveBeenCalledWith();
  });

  it('should render EmptyState with "No maintenance tickets found" when filtered and no matches', () => {
    const handleClear = vi.fn();
    render(<MaintenanceTable tickets={[]} isFiltered={true} onClearFilters={handleClear} />);

    expect(screen.getByText(/no maintenance tickets found/i)).toBeInTheDocument();
    const clearBtn = screen.getByRole('button', { name: /clear filters/i });
    fireEvent.click(clearBtn);
    expect(handleClear).toHaveBeenCalled();
  });
});
