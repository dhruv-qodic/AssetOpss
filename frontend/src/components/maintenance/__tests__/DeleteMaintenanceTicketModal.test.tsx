import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DeleteMaintenanceTicketModal } from '@/components/maintenance/DeleteMaintenanceTicketModal';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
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

const mockTicket: MaintenanceTicket = {
  id: 'mnt_del_01',
  ticketId: 'MNT-1008',
  assetId: 'ast_001',
  assetName: 'Dell Laptop',
  assetCategory: 'Laptop',
  assetLocation: 'Headquarters',
  assetDisplayId: 'A1001',
  title: 'Keyboard replacement',
  description: 'Spilled liquid on keyboard',
  dueDate: '2026-11-15',
  cost: 120,
  status: 'Open',
  priority: 'Medium',
  createdAt: '2026-10-26T09:30:00Z',
  updatedAt: '2026-10-26T09:30:00Z',
};

describe('DeleteMaintenanceTicketModal Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useMaintenanceStore.setState({
      tickets: [mockTicket],
      isDeleteModalOpen: true,
      ticketToDelete: mockTicket,
    });
  });

  it('should not render anything when ticketToDelete is null', () => {
    useMaintenanceStore.setState({ ticketToDelete: null });
    const { container } = render(<DeleteMaintenanceTicketModal />);
    expect(container).toBeEmptyDOMElement();
  });

  it('should not render dialog content when isDeleteModalOpen is false', () => {
    useMaintenanceStore.setState({ isDeleteModalOpen: false });
    render(<DeleteMaintenanceTicketModal />);
    expect(screen.queryByTestId('delete-maintenance-ticket-modal')).not.toBeInTheDocument();
  });

  it('should render dialog with title, description, and ticket summary details', () => {
    render(<DeleteMaintenanceTicketModal />);

    expect(screen.getByTestId('delete-maintenance-ticket-modal')).toBeInTheDocument();
    expect(screen.getByText('Delete Maintenance Ticket')).toBeInTheDocument();
    expect(
      screen.getByText(/Are you sure you want to delete this maintenance ticket\?/i),
    ).toBeInTheDocument();
    expect(screen.getByText('MNT-1008')).toBeInTheDocument();
    expect(screen.getByText('Keyboard replacement')).toBeInTheDocument();
    expect(screen.getByText('Dell Laptop')).toBeInTheDocument();
    expect(screen.getByText('A1001')).toBeInTheDocument();
    expect(screen.getByText('Open')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
  });

  it('should display active ticket warning when status is Open or In Progress', () => {
    render(<DeleteMaintenanceTicketModal />);
    expect(
      screen.getByText(
        /Deleting this active ticket will restore the linked hardware asset status/i,
      ),
    ).toBeInTheDocument();
  });

  it('should close dialog when Cancel button is clicked without deleting ticket', () => {
    render(<DeleteMaintenanceTicketModal />);

    const cancelBtn = screen.getByTestId('delete-ticket-cancel');
    fireEvent.click(cancelBtn);

    expect(useMaintenanceStore.getState().isDeleteModalOpen).toBe(false);
    expect(useMaintenanceStore.getState().ticketToDelete).toBeNull();
    expect(useMaintenanceStore.getState().tickets.length).toBe(1);
    expect(toast.success).not.toHaveBeenCalled();
  });

  it('should delete ticket, close dialog, and show success toast when Delete button is clicked', () => {
    render(<DeleteMaintenanceTicketModal />);

    const confirmBtn = screen.getByTestId('delete-ticket-confirm');
    fireEvent.click(confirmBtn);

    expect(useMaintenanceStore.getState().tickets.length).toBe(0);
    expect(useMaintenanceStore.getState().isDeleteModalOpen).toBe(false);
    expect(useMaintenanceStore.getState().ticketToDelete).toBeNull();
    expect(toast.success).toHaveBeenCalledWith('Maintenance ticket MNT-1008 deleted successfully');
  });

  it('should show error toast if deleteTicket fails', () => {
    vi.spyOn(useMaintenanceStore.getState(), 'deleteTicket').mockReturnValue(false);

    render(<DeleteMaintenanceTicketModal />);

    const confirmBtn = screen.getByTestId('delete-ticket-confirm');
    fireEvent.click(confirmBtn);

    expect(toast.error).toHaveBeenCalled();
  });
});
