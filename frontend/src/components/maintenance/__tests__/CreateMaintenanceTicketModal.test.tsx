import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { CreateMaintenanceTicketModal } from '@/components/maintenance/CreateMaintenanceTicketModal';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { useAssetStore } from '@/store/useAssetStore';
import { MOCK_ASSETS } from '@/mocks/seed/assets';
import type { Asset } from '@/types/asset';
import { toast } from 'sonner';

const TEST_ASSETS: Asset[] = [
  {
    ...MOCK_ASSETS[0],
    id: 'ast_001',
    assetId: 'A1001',
    name: 'Dell Laptop',
    category: 'Laptop',
  },
  {
    ...MOCK_ASSETS[1],
    id: 'ast_002',
    assetId: 'A1002',
    name: 'Dell UltraSharp Monitor',
    category: 'Monitor',
  },
  {
    ...MOCK_ASSETS[2],
    id: 'ast_003',
    assetId: 'A1003',
    name: 'HP EliteBook',
    category: 'Laptop',
  },
];

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('CreateMaintenanceTicketModal Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useMaintenanceStore.setState({
      tickets: [],
      isCreateModalOpen: true,
      preselectedAssetId: null,
    });

    useAssetStore.setState({
      assets: TEST_ASSETS,
    });
  });

  it('should render dialog with title, description, and required form fields', () => {
    render(<CreateMaintenanceTicketModal />);

    expect(screen.getByRole('heading', { name: /create maintenance ticket/i })).toBeInTheDocument();
    expect(screen.getByText(/select hardware asset/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/issue \/ maintenance title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/target due date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/estimated cost/i)).toBeInTheDocument();
  });

  it('should NOT pre-select any asset by default when opened without preselectedAssetId', () => {
    render(<CreateMaintenanceTicketModal />);

    const assetDropdown = screen.getByRole('combobox', { name: /select hardware asset/i });
    expect(assetDropdown).toHaveTextContent(/select an asset/i);
    expect(assetDropdown).not.toHaveTextContent('A1001 - Dell Laptop');
  });

  it('should pre-select asset when preselectedAssetId is explicitly provided', () => {
    useMaintenanceStore.setState({
      preselectedAssetId: 'ast_002',
    });

    render(<CreateMaintenanceTicketModal />);

    const assetDropdown = screen.getByRole('combobox', { name: /select hardware asset/i });
    expect(assetDropdown).toHaveTextContent(/A1002/i);
  });

  it('should prevent ticket creation and display validation error messages when required fields are missing', () => {
    render(<CreateMaintenanceTicketModal />);

    const submitBtn = screen.getByRole('button', { name: /create ticket/i });
    fireEvent.click(submitBtn);

    // Modal should stay open
    expect(useMaintenanceStore.getState().isCreateModalOpen).toBe(true);

    // Error messages should be visible
    expect(screen.getByText(/please select a hardware asset/i)).toBeInTheDocument();
    expect(screen.getByText(/issue \/ maintenance title is required/i)).toBeInTheDocument();
    expect(toast.error).toHaveBeenCalledWith('Please fill in all required fields');
  });

  it('should validate empty target due date and negative cost', () => {
    render(<CreateMaintenanceTicketModal />);

    // Clear due date
    const dueDateInput = screen.getByLabelText(/target due date/i);
    fireEvent.change(dueDateInput, { target: { value: '' } });

    // Enter negative cost
    const costInput = screen.getByPlaceholderText('0.00');
    fireEvent.change(costInput, { target: { value: '-10' } });

    const submitBtn = screen.getByRole('button', { name: /create ticket/i });
    fireEvent.click(submitBtn);

    expect(screen.getByText(/target due date is required/i)).toBeInTheDocument();
    expect(
      screen.getByText(/estimated cost must be a positive number or zero/i),
    ).toBeInTheDocument();
    expect(useMaintenanceStore.getState().isCreateModalOpen).toBe(true);
  });

  it('should display full list of available assets when dropdown is opened without searching', () => {
    render(<CreateMaintenanceTicketModal />);

    const assetDropdown = screen.getByRole('combobox', { name: /select hardware asset/i });
    fireEvent.click(assetDropdown);

    const listbox = screen.getByRole('listbox');
    expect(listbox).toBeInTheDocument();

    // Verify assets from MOCK_ASSETS are present
    expect(within(listbox).getByText(/A1001/i)).toBeInTheDocument();
    expect(within(listbox).getByText(/A1002/i)).toBeInTheDocument();
    expect(within(listbox).getByText(/A1003/i)).toBeInTheDocument();
  });

  it('should filter assets when user searches in the asset dropdown', () => {
    render(<CreateMaintenanceTicketModal />);

    const assetDropdown = screen.getByRole('combobox', { name: /select hardware asset/i });
    fireEvent.click(assetDropdown);

    const searchInput = screen.getByPlaceholderText(/search assets by ID, name, or category/i);
    fireEvent.change(searchInput, { target: { value: 'Dell' } });

    const listbox = screen.getByRole('listbox');
    expect(within(listbox).getByText(/Dell Laptop/i)).toBeInTheDocument();

    // Search for non-existent item
    fireEvent.change(searchInput, { target: { value: 'NonExistentDevice999' } });
    expect(within(listbox).getByText(/no assets match your search/i)).toBeInTheDocument();

    // Clear search and verify full list is restored
    fireEvent.change(searchInput, { target: { value: '' } });
    expect(within(listbox).getByText(/Dell Laptop/i)).toBeInTheDocument();
    expect(within(listbox).getByText(/HP EliteBook/i)).toBeInTheDocument();
  });

  it('should select searched asset, clear validation error, and create ticket upon submitting valid form', () => {
    render(<CreateMaintenanceTicketModal />);

    // 1. Trigger validation errors first
    const submitBtn = screen.getByRole('button', { name: /create ticket/i });
    fireEvent.click(submitBtn);
    expect(screen.getByText(/please select a hardware asset/i)).toBeInTheDocument();
    expect(screen.getByText(/issue \/ maintenance title is required/i)).toBeInTheDocument();

    // 2. Open asset dropdown and search for HP
    const assetDropdown = screen.getByRole('combobox', { name: /select hardware asset/i });
    fireEvent.click(assetDropdown);

    const searchInput = screen.getByPlaceholderText(/search assets by ID, name, or category/i);
    fireEvent.change(searchInput, { target: { value: 'HP EliteBook' } });

    // 3. Click HP EliteBook from filtered options
    const hpOption = screen.getByRole('option', { name: /HP EliteBook/i });
    fireEvent.click(hpOption);

    // Selected asset should now be set in dropdown and error cleared
    expect(assetDropdown).toHaveTextContent(/HP EliteBook/i);
    expect(screen.queryByText(/please select a hardware asset/i)).not.toBeInTheDocument();

    // 4. Fill in title
    const titleInput = screen.getByLabelText(/issue \/ maintenance title/i);
    fireEvent.change(titleInput, { target: { value: 'Keyboard replacement' } });
    expect(screen.queryByText(/issue \/ maintenance title is required/i)).not.toBeInTheDocument();

    // 5. Submit form
    fireEvent.click(submitBtn);

    expect(useMaintenanceStore.getState().isCreateModalOpen).toBe(false);
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('created successfully'));
    expect(useMaintenanceStore.getState().tickets).toHaveLength(1);
    expect(useMaintenanceStore.getState().tickets[0].title).toBe('Keyboard replacement');
  });

  it('should close modal when clicking Cancel button and reset errors', () => {
    render(<CreateMaintenanceTicketModal />);

    // Trigger validation error
    const submitBtn = screen.getByRole('button', { name: /create ticket/i });
    fireEvent.click(submitBtn);
    expect(screen.getByText(/please select a hardware asset/i)).toBeInTheDocument();

    const cancelBtn = screen.getByRole('button', { name: /cancel/i });
    fireEvent.click(cancelBtn);

    expect(useMaintenanceStore.getState().isCreateModalOpen).toBe(false);
  });

  it('should prevent creating a duplicate ticket when an active ticket already exists for the selected asset', () => {
    // Add existing active ticket for ast_001
    useMaintenanceStore.setState({
      tickets: [
        {
          id: 'int_001',
          ticketId: 'MNT-1001',
          assetId: 'ast_001',
          assetDisplayId: 'A1001',
          title: 'Existing Screen repair',
          dueDate: '2026-11-20',
          status: 'Open',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      isCreateModalOpen: true,
    });

    render(<CreateMaintenanceTicketModal />);

    // 1. Select ast_001 from dropdown
    const assetDropdown = screen.getByRole('combobox', { name: /select hardware asset/i });
    fireEvent.click(assetDropdown);

    const option = screen.getByRole('option', { name: /A1001 - Dell Laptop/i });
    fireEvent.click(option);

    // 2. Error message should immediately be visible
    expect(
      screen.getByText(/a maintenance ticket has already been created for this asset/i),
    ).toBeInTheDocument();

    // 3. Fill in title and submit
    const titleInput = screen.getByLabelText(/issue \/ maintenance title/i);
    fireEvent.change(titleInput, { target: { value: 'Second repair attempt' } });

    const submitBtn = screen.getByRole('button', { name: /create ticket/i });
    fireEvent.click(submitBtn);

    expect(useMaintenanceStore.getState().isCreateModalOpen).toBe(true);
    expect(toast.error).toHaveBeenCalledWith(
      'A maintenance ticket has already been created for this asset.',
    );
    expect(useMaintenanceStore.getState().tickets).toHaveLength(1);

    // Clean up modal state
    useMaintenanceStore.setState({ isCreateModalOpen: false });
  });

  it('should allow creating a ticket for an asset whose previous ticket is Completed or Cancelled', () => {
    // Add completed ticket for ast_001
    useMaintenanceStore.setState({
      tickets: [
        {
          id: 'int_001',
          ticketId: 'MNT-1001',
          assetId: 'ast_001',
          assetDisplayId: 'A1001',
          title: 'Past Completed Repair',
          dueDate: '2026-10-10',
          status: 'Completed',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      isCreateModalOpen: true,
    });

    render(<CreateMaintenanceTicketModal />);

    // Select ast_001
    const assetDropdown = screen.getByRole('combobox', { name: /select hardware asset/i });
    fireEvent.click(assetDropdown);

    const option = screen.getByRole('option', { name: /A1001 - Dell Laptop/i });
    fireEvent.click(option);

    // No duplicate error should appear
    expect(
      screen.queryByText(/a maintenance ticket has already been created for this asset/i),
    ).not.toBeInTheDocument();

    // Fill title and submit
    const titleInput = screen.getByLabelText(/issue \/ maintenance title/i);
    fireEvent.change(titleInput, { target: { value: 'New routine maintenance' } });

    const submitBtn = screen.getByRole('button', { name: /create ticket/i });
    fireEvent.click(submitBtn);

    // Successfully creates new ticket
    expect(useMaintenanceStore.getState().isCreateModalOpen).toBe(false);
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('created successfully'));
    expect(useMaintenanceStore.getState().tickets).toHaveLength(2);
  });
});
