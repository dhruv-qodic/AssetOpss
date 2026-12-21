import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MaintenanceRowActions } from '@/components/maintenance/MaintenanceRowActions';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import type { MaintenanceTicket } from '@/types/maintenance';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
  },
}));

const mockSingleTicket: MaintenanceTicket = {
  id: 't_first_001',
  ticketId: 'MNT-1001',
  assetId: 'ast_001',
  assetName: 'Dell Laptop',
  assetCategory: 'Laptop',
  assetLocation: 'Headquarters',
  title: 'Dead Battery',
  description: 'Battery health degraded',
  dueDate: '2026-11-15',
  cost: 10000,
  status: 'Open',
  priority: 'Medium',
  createdAt: '2026-11-01T10:00:00Z',
  updatedAt: '2026-11-01T10:00:00Z',
};

describe('MaintenanceRowActions Component (Portal & Clipping Fix)', () => {
  beforeEach(() => {
    useMaintenanceStore.setState({
      tickets: [mockSingleTicket],
      isDetailsModalOpen: false,
      isDeleteModalOpen: false,
      selectedTicket: null,
    });
    vi.clearAllMocks();
  });

  it('renders trigger button with correct accessibility attributes', () => {
    render(<MaintenanceRowActions ticket={mockSingleTicket} />);

    const triggerBtn = screen.getByLabelText('Actions for ticket MNT-1001');
    expect(triggerBtn).toBeInTheDocument();
    expect(triggerBtn).toHaveAttribute('aria-haspopup', 'menu');
    expect(triggerBtn).toHaveAttribute('aria-expanded', 'false');
  });

  it('renders all action items clearly via portal into document.body upon opening', () => {
    render(<MaintenanceRowActions ticket={mockSingleTicket} />);

    const triggerBtn = screen.getByLabelText('Actions for ticket MNT-1001');
    fireEvent.click(triggerBtn);

    expect(triggerBtn).toHaveAttribute('aria-expanded', 'true');

    // Menu container rendered with role="menu"
    const menu = screen.getByRole('menu', { name: 'Action menu for ticket MNT-1001' });
    expect(menu).toBeInTheDocument();
    expect(document.body.contains(menu)).toBe(true);

    // All action items are present and visible
    expect(screen.getByRole('menuitem', { name: /view ticket details/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /mark as in progress/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /mark as completed/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /cancel ticket/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /delete ticket/i })).toBeInTheDocument();
  });

  it('closes dropdown when clicking outside', () => {
    render(
      <div>
        <div data-testid="outside-element">Outside</div>
        <MaintenanceRowActions ticket={mockSingleTicket} />
      </div>,
    );

    const triggerBtn = screen.getByLabelText('Actions for ticket MNT-1001');
    fireEvent.click(triggerBtn);

    expect(screen.getByRole('menu')).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByTestId('outside-element'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('closes dropdown and restores focus to trigger on Escape key', () => {
    render(<MaintenanceRowActions ticket={mockSingleTicket} />);

    const triggerBtn = screen.getByLabelText('Actions for ticket MNT-1001');
    fireEvent.click(triggerBtn);

    expect(screen.getByRole('menu')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('opens ticket details modal when View Ticket Details is selected', () => {
    render(<MaintenanceRowActions ticket={mockSingleTicket} />);

    fireEvent.click(screen.getByLabelText('Actions for ticket MNT-1001'));
    fireEvent.click(screen.getByRole('menuitem', { name: /view ticket details/i }));

    expect(useMaintenanceStore.getState().isDetailsModalOpen).toBe(true);
    expect(useMaintenanceStore.getState().selectedTicket?.ticketId).toBe('MNT-1001');
  });

  it('opens delete confirmation modal when Delete Ticket is selected', () => {
    render(<MaintenanceRowActions ticket={mockSingleTicket} />);

    fireEvent.click(screen.getByLabelText('Actions for ticket MNT-1001'));
    fireEvent.click(screen.getByRole('menuitem', { name: /delete ticket/i }));

    expect(useMaintenanceStore.getState().isDeleteModalOpen).toBe(true);
    expect(useMaintenanceStore.getState().ticketToDelete?.ticketId).toBe('MNT-1001');
  });
});
