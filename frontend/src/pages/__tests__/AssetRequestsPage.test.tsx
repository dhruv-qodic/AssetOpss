import { render, screen, fireEvent, within } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import AssetRequestsPage from '@/pages/AssetRequestsPage';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

describe('AssetRequestsPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuthStore.setState({
      user: {
        id: 'usr_admin_01',
        name: 'Dhruv Faldu',
        email: 'admin@assetops.com',
        role: 'ADMIN',
      },
      isAuthenticated: true,
    });

    useEmployeePortalStore.setState({
      requests: [
        {
          id: 'req_test_1',
          requestId: 'REQ-5001',
          employeeId: 'E001',
          employeeName: 'Alice Developer',
          employeeEmail: 'alice@company.com',
          department: 'Engineering',
          type: 'NEW_HARDWARE',
          workflowMode: 'NEW_ASSET',
          title: 'Mechanical Ergonomic Keyboard Request',
          description: 'Requisitioning ergonomic keyboard for RSI prevention',
          priority: 'MEDIUM',
          status: 'PENDING',
          isReviewed: false,
          isActionTaken: false,
          isResolved: false,
          createdAt: '2024-03-01T10:00:00Z',
          updatedAt: '2024-03-01T10:00:00Z',
        },
      ],
      isRequestModalOpen: false,
      selectedAssetForRequest: null,
      requestWorkflowMode: 'NEW_ASSET',
    });

    useMaintenanceStore.setState({
      tickets: [],
      isCreateModalOpen: false,
      preselectedAssetId: null,
      initialTicketData: null,
      linkedRequestIdForMaintenance: null,
    });
  });

  const renderPage = () => {
    return render(
      <MemoryRouter>
        <AssetRequestsPage />
      </MemoryRouter>,
    );
  };

  it('renders page header, summary KPI cards, and request table', () => {
    renderPage();

    expect(
      screen.getByRole('heading', { name: /Asset Requests & Issue Reports/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Total Requisitions & Reports')).toBeInTheDocument();
    expect(screen.getByText('Pending Initial Review')).toBeInTheDocument();
    expect(screen.getByText('Mechanical Ergonomic Keyboard Request')).toBeInTheDocument();
    expect(screen.getByText('Alice Developer')).toBeInTheDocument();
  });

  it('allows quick Review action updating the Reviewed indicator in real-time', () => {
    renderPage();

    const reviewBtn = screen.getByRole('button', { name: /^Review$/i });
    fireEvent.click(reviewBtn);

    const updated = useEmployeePortalStore.getState().requests[0];
    expect(updated.isReviewed).toBe(true);
    expect(updated.reviewedBy).toContain('Dhruv Faldu');
    expect(updated.status).toBe('REVIEWED');
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('marked as Reviewed!'));
  });

  it('opens AdminRequestActionModal when clicking Manage to record Action Taken and Resolve', () => {
    renderPage();

    const manageBtn = screen.getByRole('button', { name: /Manage/i });
    fireEvent.click(manageBtn);

    // Modal opens
    expect(screen.getByText(/Real-Time Employee Sync Indicators/i)).toBeInTheDocument();

    // Switch to Take Action tab
    const takeActionBtns = screen.getAllByRole('button', { name: 'Take Action' });
    fireEvent.click(takeActionBtns[0]);

    // Enter action notes and submit
    const actionNotesInput = screen.getByPlaceholderText(
      /e\.g\. Asset inspected, battery diagnostic scheduled/i,
    );
    fireEvent.change(actionNotesInput, {
      target: { value: 'Item ordered from authorized vendor; tracking ID: TRK-9921' },
    });

    const confirmActionBtn = screen.getByRole('button', { name: /Confirm Action Taken/i });
    fireEvent.click(confirmActionBtn);

    let storeReq = useEmployeePortalStore.getState().requests[0];
    expect(storeReq.isActionTaken).toBe(true);
    expect(storeReq.actionNotes).toBe('Item ordered from authorized vendor; tracking ID: TRK-9921');
    expect(storeReq.status).toBe('ACTION_TAKEN');

    // Switch to Resolve tab
    const resolveTab = screen.getByRole('button', { name: 'Resolve Ticket' });
    fireEvent.click(resolveTab);

    const resolveNotes = screen.getByPlaceholderText(/Delivered new Dell monitor to desk/i);
    fireEvent.change(resolveNotes, {
      target: { value: 'Keyboard handoff complete and received by Alice.' },
    });

    const completeBtn = screen.getByRole('button', { name: /Complete & Mark Resolved/i });
    fireEvent.click(completeBtn);

    storeReq = useEmployeePortalStore.getState().requests[0];
    expect(storeReq.isResolved).toBe(true);
    expect(storeReq.status).toBe('RESOLVED');
  });

  it('renders dedicated Allocate and Reject buttons for incoming requests and triggers Direct Allocation workflow', () => {
    useAssetStore.setState({
      assets: [
        {
          id: 'ast_kb_1',
          assetId: 'KB-001',
          name: 'Mechanical Ergonomic Keyboard',
          category: 'Accessories',
          status: 'Available',
          serialNumber: 'SN-KB-001',
          purchaseCost: 150,
          purchaseDate: '2024-01-01',
          location: 'Headquarters',
          assignedTo: null,
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
      isAllocateModalOpen: false,
      selectedAsset: null,
      selectedEmployeeForAllocation: null,
      linkedRequestIdForAllocation: null,
    });

    useEmployeeStore.setState({
      employees: [
        {
          id: 'emp_alice',
          employeeId: 'E001',
          firstName: 'Alice',
          lastName: 'Developer',
          email: 'alice@company.com',
          phone: '',
          department: 'Engineering',
          position: 'Software Engineer',
          type: 'full-time',
          location: 'Headquarters',
          assignedAssets: [],
          status: 'active',
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
    });

    renderPage();

    // Verify dedicated Allocate and Reject buttons are present
    const allocateBtn = screen.getByRole('button', { name: /^Allocate$/i });
    const rejectBtn = screen.getByRole('button', { name: /^Reject$/i });
    expect(allocateBtn).toBeInTheDocument();
    expect(rejectBtn).toBeInTheDocument();

    // Click Allocate
    fireEvent.click(allocateBtn);

    const assetState = useAssetStore.getState();
    expect(assetState.isAllocateModalOpen).toBe(true);
    expect(assetState.selectedAsset?.name).toBe('Mechanical Ergonomic Keyboard');
    expect(assetState.selectedEmployeeForAllocation?.firstName).toBe('Alice');
    expect(assetState.linkedRequestIdForAllocation).toBe('req_test_1');
  });

  it('allows Admin to reject an incoming request, updating status to REJECTED and not allocating', () => {
    renderPage();

    const rejectBtn = screen.getByRole('button', { name: /^Reject$/i });
    fireEvent.click(rejectBtn);

    const updated = useEmployeePortalStore.getState().requests[0];
    expect(updated.status).toBe('REJECTED');
    expect(updated.isRejected).toBe(true);
    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining('rejected'));
  });

  it('renders Create Ticket button for employee issue report requests instead of Allocate', () => {
    useAssetStore.setState({
      assets: [
        {
          id: 'ast_laptop_1',
          assetId: 'AST-1001',
          name: 'Dell XPS 15 9530',
          category: 'Laptop',
          status: 'Allocated',
          serialNumber: 'SN-XPS-001',
          purchaseCost: 2100,
          purchaseDate: '2023-05-01',
          location: 'Headquarters',
          assignedTo: {
            id: 'E001',
            name: 'Alice Developer',
            email: 'alice@company.com',
          },
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
    });

    useEmployeePortalStore.setState({
      requests: [
        {
          id: 'req_issue_1',
          requestId: 'REQ-6001',
          employeeId: 'E001',
          employeeName: 'Alice Developer',
          employeeEmail: 'alice@company.com',
          department: 'Engineering',
          type: 'MAINTENANCE',
          workflowMode: 'REPORT_ISSUE',
          issueCategory: 'Battery Degradation',
          title: 'Battery draining rapidly',
          description: 'Battery health diagnostic indicates critical degradation',
          priority: 'CRITICAL',
          assetId: 'AST-1001',
          assetName: 'Dell XPS 15 9530',
          status: 'PENDING',
          isReviewed: false,
          isActionTaken: false,
          isResolved: false,
          createdAt: '2024-03-01T10:00:00Z',
          updatedAt: '2024-03-01T10:00:00Z',
        },
      ],
    });

    useMaintenanceStore.setState({
      isCreateModalOpen: false,
      preselectedAssetId: null,
      initialTicketData: null,
      linkedRequestIdForMaintenance: null,
    });

    renderPage();

    // Verify Create Ticket button is present and Allocate is NOT present for issue report
    const createTicketBtn = screen.getByRole('button', { name: /^Create Ticket$/i });
    expect(createTicketBtn).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Allocate$/i })).not.toBeInTheDocument();

    // Click Create Ticket
    fireEvent.click(createTicketBtn);

    const mntState = useMaintenanceStore.getState();
    expect(mntState.isCreateModalOpen).toBe(true);
    expect(mntState.preselectedAssetId).toBe('ast_laptop_1');
    expect(mntState.initialTicketData?.title).toBe('Battery draining rapidly');
    expect(mntState.initialTicketData?.priority).toBe('Critical');
    expect(mntState.linkedRequestIdForMaintenance).toBe('req_issue_1');

    // Crucial: Asset status should STILL be 'Allocated' at this point (NOT Maintenance)
    expect(useAssetStore.getState().assets[0].status).toBe('Allocated');
  });

  it('triggers Create Maintenance Ticket workflow when Admin reviews an issue report', () => {
    useAssetStore.setState({
      assets: [
        {
          id: 'ast_laptop_1',
          assetId: 'AST-1001',
          name: 'Dell XPS 15 9530',
          category: 'Laptop',
          status: 'Allocated',
          serialNumber: 'SN-XPS-001',
          purchaseCost: 2100,
          purchaseDate: '2023-05-01',
          location: 'Headquarters',
          assignedTo: {
            id: 'E001',
            name: 'Alice Developer',
            email: 'alice@company.com',
          },
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
    });

    useEmployeePortalStore.setState({
      requests: [
        {
          id: 'req_issue_2',
          requestId: 'REQ-6002',
          employeeId: 'E001',
          employeeName: 'Alice Developer',
          employeeEmail: 'alice@company.com',
          department: 'Engineering',
          type: 'MAINTENANCE',
          workflowMode: 'REPORT_ISSUE',
          issueCategory: 'Screen Damage',
          title: 'Screen flickering lines',
          description: 'Green horizontal lines on display',
          priority: 'HIGH',
          assetId: 'AST-1001',
          assetName: 'Dell XPS 15 9530',
          status: 'PENDING',
          isReviewed: false,
          isActionTaken: false,
          isResolved: false,
          createdAt: '2024-03-01T10:00:00Z',
          updatedAt: '2024-03-01T10:00:00Z',
        },
      ],
    });

    useMaintenanceStore.setState({
      isCreateModalOpen: false,
      preselectedAssetId: null,
      initialTicketData: null,
      linkedRequestIdForMaintenance: null,
    });

    renderPage();

    // Click Review button
    const reviewBtn = screen.getByRole('button', { name: /^Review$/i });
    fireEvent.click(reviewBtn);

    // Request is marked reviewed
    const updated = useEmployeePortalStore.getState().requests[0];
    expect(updated.isReviewed).toBe(true);
    expect(updated.status).toBe('REVIEWED');

    // Maintenance ticket modal is opened for this asset
    const mntState = useMaintenanceStore.getState();
    expect(mntState.isCreateModalOpen).toBe(true);
    expect(mntState.preselectedAssetId).toBe('ast_laptop_1');
    expect(mntState.initialTicketData?.title).toBe('Screen flickering lines');
    expect(mntState.initialTicketData?.priority).toBe('High');

    // Crucial: Asset status must not change until ticket is actually submitted
    expect(useAssetStore.getState().assets[0].status).toBe('Allocated');
  });

  it('updates asset status to Maintenance only after Maintenance Ticket is created and updates request status', () => {
    useAssetStore.setState({
      assets: [
        {
          id: 'ast_laptop_1',
          assetId: 'AST-1001',
          name: 'Dell XPS 15 9530',
          category: 'Laptop',
          status: 'Allocated',
          serialNumber: 'SN-XPS-001',
          purchaseCost: 2100,
          purchaseDate: '2023-05-01',
          location: 'Headquarters',
          assignedTo: {
            id: 'E001',
            name: 'Alice Developer',
            email: 'alice@company.com',
          },
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
    });

    useEmployeePortalStore.setState({
      requests: [
        {
          id: 'req_issue_3',
          requestId: 'REQ-6003',
          employeeId: 'E001',
          employeeName: 'Alice Developer',
          employeeEmail: 'alice@company.com',
          department: 'Engineering',
          type: 'MAINTENANCE',
          workflowMode: 'REPORT_ISSUE',
          issueCategory: 'Screen Damage',
          title: 'Broken hinge and screen flicker',
          description: 'Hinge cracked and screen flickers',
          priority: 'HIGH',
          assetId: 'AST-1001',
          assetName: 'Dell XPS 15 9530',
          status: 'PENDING',
          isReviewed: false,
          isActionTaken: false,
          isResolved: false,
          createdAt: '2024-03-01T10:00:00Z',
          updatedAt: '2024-03-01T10:00:00Z',
        },
      ],
    });

    useMaintenanceStore.setState({
      tickets: [],
      isCreateModalOpen: false,
      preselectedAssetId: null,
      initialTicketData: null,
      linkedRequestIdForMaintenance: null,
    });

    renderPage();

    // 1. Click Create Ticket
    const createTicketBtn = screen.getByRole('button', { name: /^Create Ticket$/i });
    fireEvent.click(createTicketBtn);

    // 2. Asset status is STILL 'Allocated'
    expect(useAssetStore.getState().assets[0].status).toBe('Allocated');

    // 3. Submit the Create Maintenance Ticket form inside the modal
    const dialog = screen.getByRole('dialog');
    const submitBtn = within(dialog).getByRole('button', { name: /create ticket/i });
    fireEvent.click(submitBtn);

    // 4. Maintenance ticket is officially created
    const tickets = useMaintenanceStore.getState().tickets;
    expect(tickets).toHaveLength(1);
    expect(tickets[0].title).toBe('Broken hinge and screen flicker');
    expect(tickets[0].previousAssetStatus).toBe('Allocated');

    // 5. ONLY AFTER the maintenance ticket is created does asset status update to Maintenance
    expect(useAssetStore.getState().assets[0].status).toBe('Maintenance');

    // 6. Linked employee request is marked as Action Taken
    const updatedReq = useEmployeePortalStore.getState().requests[0];
    expect(updatedReq.isActionTaken).toBe(true);
    expect(updatedReq.status).toBe('ACTION_TAKEN');
  });

  it('correctly matches asset by assetId (A1263) without colliding with another asset having the same name (A1013)', () => {
    useAssetStore.setState({
      assets: [
        {
          id: 'ast_pixel_13',
          assetId: 'A1013',
          name: 'Google Pixel 8 Pro',
          model: '64GB Starlight',
          category: 'Mobile',
          status: 'Maintenance',
          serialNumber: 'SN-PIXEL-013',
          purchaseCost: 863,
          purchaseDate: '2023-01-01',
          location: 'London Office',
          assignedTo: null,
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
        {
          id: 'ast_pixel_263',
          assetId: 'A1263',
          name: 'Google Pixel 8 Pro',
          model: '128GB Midnight',
          category: 'Mobile',
          status: 'Allocated',
          serialNumber: 'SN-PIXEL-263',
          purchaseCost: 773,
          purchaseDate: '2023-06-01',
          location: 'London Office',
          assignedTo: {
            id: 'E001',
            name: 'John Doe',
            email: 'john@company.com',
          },
          createdAt: '2024-01-01T00:00:00.000Z',
          updatedAt: '2024-01-01T00:00:00.000Z',
        },
      ],
    });

    useEmployeePortalStore.setState({
      requests: [
        {
          id: 'req_pixel_report',
          requestId: 'REQ-1003',
          employeeId: 'E001',
          employeeName: 'John Doe',
          employeeEmail: 'john@company.com',
          department: 'IT',
          type: 'MAINTENANCE',
          workflowMode: 'REPORT_ISSUE',
          issueCategory: 'Broken display',
          title: 'Broken display',
          description: '[Category: Physical Damage / Broken Screen / Casing] Display cracked',
          priority: 'HIGH',
          assetId: 'A1263',
          assetName: 'Google Pixel 8 Pro',
          status: 'PENDING',
          isReviewed: false,
          isActionTaken: false,
          isResolved: false,
          createdAt: '2024-03-01T10:00:00Z',
          updatedAt: '2024-03-01T10:00:00Z',
        },
      ],
    });

    // Active ticket exists for ast_pixel_13 (A1013)
    useMaintenanceStore.setState({
      tickets: [
        {
          id: 'mnt_013',
          ticketId: 'MNT-1013',
          assetId: 'ast_pixel_13',
          assetDisplayId: 'A1013',
          title: 'Existing repair for A1013',
          dueDate: '2026-11-20',
          status: 'Open',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      isCreateModalOpen: false,
      preselectedAssetId: null,
      initialTicketData: null,
      linkedRequestIdForMaintenance: null,
    });

    renderPage();

    // Click Create Ticket on the issue report for A1263
    const createTicketBtn = screen.getByRole('button', { name: /^Create Ticket$/i });
    fireEvent.click(createTicketBtn);

    // Verify it preselects ast_pixel_263 (A1263), NOT ast_pixel_13 (A1013)
    const mntState = useMaintenanceStore.getState();
    expect(mntState.isCreateModalOpen).toBe(true);
    expect(mntState.preselectedAssetId).toBe('ast_pixel_263');

    // The modal dropdown should display A1263
    const dialog = screen.getByRole('dialog');
    const assetSelect = within(dialog).getByRole('combobox', { name: /select hardware asset/i });
    expect(assetSelect).toHaveTextContent(/A1263/i);
    expect(assetSelect).not.toHaveTextContent(/A1013/i);

    // No duplicate active ticket error should be displayed because A1263 has no active tickets
    expect(
      within(dialog).queryByText(/a maintenance ticket has already been created for this asset/i),
    ).not.toBeInTheDocument();
  });

  it('renders reusable Table component with theme-scrollbar and expected column headers', () => {
    const { container } = renderPage();

    // Check table scrollbar container
    const scrollContainer = container.querySelector('.theme-scrollbar');
    expect(scrollContainer).toBeInTheDocument();

    // Check header columns
    expect(screen.getByRole('columnheader', { name: /Request ID/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Requester/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Mode \/ Type/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Subject & Details/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Target Hardware/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Priority/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Real-Time Indicators/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Status/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /Admin Actions/i })).toBeInTheDocument();
  });

  it('copies Request ID to clipboard with toast confirmation', () => {
    const writeTextSpy = vi.fn().mockImplementation(() => Promise.resolve());
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextSpy,
      },
    });

    renderPage();

    const copyBtn = screen.getByRole('button', { name: /Copy Request ID REQ-5001/i });
    expect(copyBtn).toBeInTheDocument();
    fireEvent.click(copyBtn);

    expect(writeTextSpy).toHaveBeenCalledWith('REQ-5001');
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('copied to clipboard'));
  });

  it('allows clicking KPI summary cards to filter requests by status', () => {
    renderPage();

    // Click Pending Initial Review KPI Card
    const pendingKpi = screen.getByText('Pending Initial Review').closest('div');
    expect(pendingKpi).toBeInTheDocument();
    if (pendingKpi) {
      fireEvent.click(pendingKpi);
    }

    // Should filter by pending
    expect(screen.getByText('Mechanical Ergonomic Keyboard Request')).toBeInTheDocument();

    // Click Resolved & Handed Over KPI Card (which has 0 matches)
    const resolvedKpi = screen.getByText('Resolved & Handed Over').closest('div');
    expect(resolvedKpi).toBeInTheDocument();
    if (resolvedKpi) {
      fireEvent.click(resolvedKpi);
    }

    expect(screen.getByText('No matching requests found')).toBeInTheDocument();

    // Click Total Requisitions & Reports KPI Card to reset
    const totalKpi = screen.getByText('Total Requisitions & Reports').closest('div');
    expect(totalKpi).toBeInTheDocument();
    if (totalKpi) {
      fireEvent.click(totalKpi);
    }

    expect(screen.getByText('Mechanical Ergonomic Keyboard Request')).toBeInTheDocument();
  });

  it('conditionally hides action controls in dialog when request is resolved or rejected', () => {
    useEmployeePortalStore.setState({
      requests: [
        {
          id: 'req_resolved_1',
          requestId: 'REQ-7001',
          employeeId: 'E001',
          employeeName: 'Alice Developer',
          employeeEmail: 'alice@company.com',
          department: 'Engineering',
          type: 'NEW_HARDWARE',
          workflowMode: 'NEW_ASSET',
          title: 'Dell UltraSharp 27" Monitor',
          description: 'Delivered and setup on workspace desk',
          priority: 'MEDIUM',
          status: 'RESOLVED',
          isReviewed: true,
          isActionTaken: true,
          isResolved: true,
          reviewedBy: 'IT Administrator',
          actionTakenBy: 'IT Administrator',
          resolvedBy: 'IT Administrator',
          resolutionNotes: 'Delivered and signed off.',
          createdAt: '2024-03-01T10:00:00Z',
          updatedAt: '2024-03-01T10:00:00Z',
        },
      ],
    });

    renderPage();

    // Open action dialog
    const manageBtn = screen.getByRole('button', { name: /Manage/i });
    fireEvent.click(manageBtn);

    // Dialog opens
    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();

    // Action buttons inside dialog should not be rendered
    expect(
      within(dialog).queryByRole('button', { name: /Allocate Asset/i }),
    ).not.toBeInTheDocument();
    expect(
      within(dialog).queryByRole('button', { name: /Accept & Mark Reviewed/i }),
    ).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: /^Reject$/i })).not.toBeInTheDocument();

    // Resolved banner should be displayed
    expect(within(dialog).getByText(/Request Successfully Resolved & Closed/i)).toBeInTheDocument();
    expect(within(dialog).getByText('Delivered and signed off.')).toBeInTheDocument();
  });

  it('renders Accept & Mark Reviewed button next to Reject button in AdminRequestActionModal', () => {
    useEmployeePortalStore.setState({
      requests: [
        {
          id: 'req_pending_1',
          requestId: 'REQ-1004',
          employeeId: 'emp_1',
          employeeName: 'Jane Smith',
          employeeEmail: 'jane@company.com',
          department: 'HR',
          type: 'NEW_HARDWARE',
          workflowMode: 'NEW_ASSET',
          title: 'Testing for website and Mobile UI',
          description: 'Testing for website and responsive UI',
          priority: 'HIGH',
          status: 'PENDING',
          isReviewed: false,
          isActionTaken: false,
          isResolved: false,
          createdAt: '2024-03-01T10:00:00Z',
          updatedAt: '2024-03-01T10:00:00Z',
        },
      ],
    });

    renderPage();

    // Open action dialog
    const manageBtn = screen.getByRole('button', { name: /Manage/i });
    fireEvent.click(manageBtn);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeInTheDocument();

    const acceptBtn = within(dialog).getByRole('button', { name: /Accept & Mark Reviewed/i });
    const rejectBtn = within(dialog).getByRole('button', { name: /^Reject$/i });

    expect(acceptBtn).toBeInTheDocument();
    expect(rejectBtn).toBeInTheDocument();

    // Verify they are positioned next to each other in the same right-aligned container
    expect(acceptBtn.parentElement).toBe(rejectBtn.parentElement);
    expect(acceptBtn.parentElement?.className).toContain('ml-auto');
  });

  describe('Common Pagination implementation', () => {
    const mockRequests = Array.from({ length: 15 }, (_, i) => ({
      id: `req_mock_${i + 1}`,
      requestId: `REQ-${7000 + i + 1}`,
      employeeId: `E00${i + 1}`,
      employeeName: `Employee ${i + 1}`,
      employeeEmail: `emp${i + 1}@company.com`,
      department: 'Engineering',
      type: 'NEW_HARDWARE' as const,
      workflowMode: 'NEW_ASSET' as const,
      title: `Asset Request Title ${i + 1}`,
      description: `Description for request ${i + 1}`,
      priority: 'MEDIUM' as const,
      status: 'PENDING' as const,
      isReviewed: false,
      isActionTaken: false,
      isResolved: false,
      createdAt: '2024-03-01T10:00:00Z',
      updatedAt: '2024-03-01T10:00:00Z',
    }));

    it('renders pagination bar in table view and navigates between pages', () => {
      useEmployeePortalStore.setState({ requests: mockRequests });
      renderPage();

      // Page 1 should show requests 1 to 10
      expect(screen.getByText('Asset Request Title 1')).toBeInTheDocument();
      expect(screen.getByText('Asset Request Title 10')).toBeInTheDocument();
      expect(screen.queryByText('Asset Request Title 11')).not.toBeInTheDocument();

      // Pagination buttons and counts
      expect(screen.getByRole('button', { name: '1' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '2' })).toBeInTheDocument();
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getAllByText('15').length).toBeGreaterThanOrEqual(1);

      // Click page 2 button
      const page2Btn = screen.getByRole('button', { name: '2' });
      fireEvent.click(page2Btn);

      // Page 2 should show requests 11 to 15
      expect(screen.queryByText('Asset Request Title 1')).not.toBeInTheDocument();
      expect(screen.getByText('Asset Request Title 11')).toBeInTheDocument();
      expect(screen.getByText('Asset Request Title 15')).toBeInTheDocument();
    });

    it('renders pagination bar in grid view and supports page changes', () => {
      useEmployeePortalStore.setState({ requests: mockRequests });
      renderPage();

      // Switch to grid view
      const gridBtn = screen.getByRole('button', { name: /Grid View/i });
      fireEvent.click(gridBtn);

      // Verify grid items on page 1
      expect(screen.getByText('Asset Request Title 1')).toBeInTheDocument();
      expect(screen.getByText('Asset Request Title 10')).toBeInTheDocument();
      expect(screen.queryByText('Asset Request Title 11')).not.toBeInTheDocument();

      // Navigate to page 2 via pagination button
      const page2Btn = screen.getByRole('button', { name: '2' });
      fireEvent.click(page2Btn);

      expect(screen.queryByText('Asset Request Title 1')).not.toBeInTheDocument();
      expect(screen.getByText('Asset Request Title 11')).toBeInTheDocument();
      expect(screen.getByText('Asset Request Title 15')).toBeInTheDocument();
    });

    it('resets pagination to page 1 when search or filters change', () => {
      useEmployeePortalStore.setState({ requests: mockRequests });
      renderPage();

      // Go to page 2
      const page2Btn = screen.getByRole('button', { name: '2' });
      fireEvent.click(page2Btn);
      expect(screen.getByText('Asset Request Title 11')).toBeInTheDocument();

      // Type into search input
      const searchInput = screen.getByPlaceholderText(/Search by ID, requester, title/i);
      fireEvent.change(searchInput, { target: { value: 'Title 1' } });

      // Should reset to page 1 and show matching requests
      expect(screen.getByText('Asset Request Title 1')).toBeInTheDocument();
    });

    it('renders icon-only buttons for admin actions with tooltips and no text descriptions in table view', () => {
      useEmployeePortalStore.setState({
        requests: [
          {
            id: 'req_alloc_1',
            requestId: 'REQ-8001',
            employeeId: 'emp_1',
            employeeName: 'Employee One',
            employeeEmail: 'emp1@example.com',
            department: 'Engineering',
            type: 'NEW_HARDWARE',
            title: 'New Laptop Requisition',
            description: 'Needs laptop for dev work',
            priority: 'HIGH',
            status: 'PENDING',
            workflowMode: 'NEW_ASSET',
            isReviewed: false,
            isResolved: false,
            createdAt: '2024-03-01T10:00:00Z',
            updatedAt: '2024-03-01T10:00:00Z',
          },
          {
            id: 'req_issue_1',
            requestId: 'REQ-8002',
            employeeId: 'emp_2',
            employeeName: 'Employee Two',
            employeeEmail: 'emp2@example.com',
            department: 'Design',
            type: 'MAINTENANCE',
            title: 'Broken Laptop Screen',
            description: 'Screen broken',
            priority: 'CRITICAL',
            status: 'PENDING',
            workflowMode: 'REPORT_ISSUE',
            isReviewed: false,
            isResolved: false,
            createdAt: '2024-03-02T10:00:00Z',
            updatedAt: '2024-03-02T10:00:00Z',
          },
        ],
      });
      renderPage();

      // Ensure we are in table view
      const table = screen.getByRole('table');
      expect(table).toBeInTheDocument();

      // Find the action buttons in the table
      const manageBtns = screen.getAllByRole('button', { name: /^Manage$/i });
      expect(manageBtns.length).toBe(2);
      manageBtns.forEach((btn) => {
        expect(btn.className).toContain('size-8');
        expect(btn.querySelector('svg')).toBeInTheDocument();
        // Icon-only: button text content should be empty
        expect(btn.textContent).toBe('');
      });

      const rejectBtns = screen.getAllByRole('button', { name: /^Reject$/i });
      expect(rejectBtns.length).toBe(2);
      rejectBtns.forEach((btn) => {
        expect(btn.className).toContain('size-8');
        expect(btn.querySelector('svg')).toBeInTheDocument();
        expect(btn.textContent).toBe('');
      });

      const allocateBtns = screen.getAllByRole('button', { name: /^Allocate$/i });
      expect(allocateBtns.length).toBe(1);
      allocateBtns.forEach((btn) => {
        expect(btn.className).toContain('size-8');
        expect(btn.querySelector('svg')).toBeInTheDocument();
        expect(btn.textContent).toBe('');
      });

      const createTicketBtns = screen.getAllByRole('button', { name: /^Create Ticket$/i });
      expect(createTicketBtns.length).toBe(1);
      createTicketBtns.forEach((btn) => {
        expect(btn.className).toContain('size-8');
        expect(btn.querySelector('svg')).toBeInTheDocument();
        expect(btn.textContent).toBe('');
      });

      const reviewBtns = screen.getAllByRole('button', { name: /^Review$/i });
      expect(reviewBtns.length).toBe(2);
      reviewBtns.forEach((btn) => {
        expect(btn.className).toContain('size-8');
        expect(btn.querySelector('svg')).toBeInTheDocument();
        expect(btn.textContent).toBe('');
      });
    });

    it('renders Lucide icons in the status filter tabs panel', () => {
      renderPage();

      const filterTabs = [
        'All Requests',
        'Pending Review',
        'Reviewed',
        'Action Taken',
        'Resolved',
        'Rejected',
      ];

      filterTabs.forEach((tabLabel) => {
        const tabButton = screen.getByRole('button', { name: new RegExp(tabLabel, 'i') });
        expect(tabButton).toBeInTheDocument();
        const svgIcon = tabButton.querySelector('svg');
        expect(svgIcon).toBeInTheDocument();
        expect(svgIcon?.getAttribute('class')).toContain('size-3.5');
      });
    });

    it('hides Create Ticket button if a Maintenance Ticket has already been created for the reported asset', () => {
      useEmployeePortalStore.setState({
        requests: [
          {
            id: 'req_issue_with_ticket',
            requestId: 'REQ-2001',
            employeeId: 'E001',
            employeeName: 'John Doe',
            employeeEmail: 'john@company.com',
            department: 'IT',
            type: 'MAINTENANCE',
            workflowMode: 'REPORT_ISSUE',
            title: 'Screen flickering',
            description: 'Screen flickering intermittently',
            priority: 'HIGH',
            assetId: 'A1263',
            assetName: 'Google Pixel 8 Pro',
            status: 'PENDING',
            isReviewed: false,
            isActionTaken: false,
            isResolved: false,
            createdAt: '2024-03-01T10:00:00Z',
            updatedAt: '2024-03-01T10:00:00Z',
          },
        ],
      });

      // Active maintenance ticket linked to this asset/request
      useMaintenanceStore.setState({
        tickets: [
          {
            id: 'mnt_2001',
            ticketId: 'MNT-2001',
            assetId: 'ast_pixel_263',
            assetDisplayId: 'A1263',
            title: 'Screen flickering fix',
            dueDate: '2026-11-20',
            status: 'Open',
            linkedRequestId: 'req_issue_with_ticket',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
      });

      renderPage();

      // In table view, Create Ticket button must be hidden
      expect(screen.queryByRole('button', { name: /^Create Ticket$/i })).not.toBeInTheDocument();

      // Open manage modal
      const manageBtn = screen.getByRole('button', { name: /^Manage$/i });
      fireEvent.click(manageBtn);

      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
      // Within modal, Create Maintenance Ticket button must also be hidden
      expect(
        within(dialog).queryByRole('button', { name: /Create Maintenance Ticket/i }),
      ).not.toBeInTheDocument();
    });

    it('hides Review button once a request has been reviewed', () => {
      useEmployeePortalStore.setState({
        requests: [
          {
            id: 'req_already_reviewed',
            requestId: 'REQ-3001',
            employeeId: 'E002',
            employeeName: 'Jane Smith',
            employeeEmail: 'jane@company.com',
            department: 'HR',
            type: 'NEW_HARDWARE',
            workflowMode: 'NEW_ASSET',
            title: 'Ergonomic keyboard',
            description: 'Need mechanical keyboard',
            priority: 'MEDIUM',
            status: 'REVIEWED',
            isReviewed: true,
            isActionTaken: false,
            isResolved: false,
            createdAt: '2024-03-02T10:00:00Z',
            updatedAt: '2024-03-02T10:00:00Z',
          },
        ],
      });

      renderPage();

      // In table view, Review button must be hidden
      expect(screen.queryByRole('button', { name: /^Review$/i })).not.toBeInTheDocument();

      // Open manage modal
      const manageBtn = screen.getByRole('button', { name: /^Manage$/i });
      fireEvent.click(manageBtn);

      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
      // Within modal, Accept & Mark Reviewed button must also be hidden
      expect(
        within(dialog).queryByRole('button', { name: /Accept & Mark Reviewed/i }),
      ).not.toBeInTheDocument();
    });

    it('hides Create Ticket and Review buttons appropriately in Grid View as well', () => {
      useEmployeePortalStore.setState({
        requests: [
          {
            id: 'req_issue_ticket_grid',
            requestId: 'REQ-4001',
            employeeId: 'E001',
            employeeName: 'John Doe',
            employeeEmail: 'john@company.com',
            department: 'IT',
            type: 'MAINTENANCE',
            workflowMode: 'REPORT_ISSUE',
            title: 'Battery swelling',
            description: 'Battery bulging out of chassis',
            priority: 'CRITICAL',
            assetId: 'A1263',
            assetName: 'Google Pixel 8 Pro',
            status: 'REVIEWED',
            isReviewed: true,
            isActionTaken: false,
            isResolved: false,
            createdAt: '2024-03-03T10:00:00Z',
            updatedAt: '2024-03-03T10:00:00Z',
          },
        ],
      });

      useMaintenanceStore.setState({
        tickets: [
          {
            id: 'mnt_4001',
            ticketId: 'MNT-4001',
            assetId: 'ast_pixel_263',
            assetDisplayId: 'A1263',
            title: 'Battery replacement',
            dueDate: '2026-11-20',
            status: 'In Progress',
            linkedRequestId: 'req_issue_ticket_grid',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
      });

      renderPage();

      // Switch to Grid View
      const gridViewBtn = screen.getByRole('button', { name: /^Grid View$/i });
      fireEvent.click(gridViewBtn);

      // In grid view:
      // 1. Create Ticket should be hidden (since ticket exists)
      expect(screen.queryByRole('button', { name: /^Create Ticket$/i })).not.toBeInTheDocument();
      // 2. Review should be hidden (since isReviewed = true)
      expect(screen.queryByRole('button', { name: /^Review$/i })).not.toBeInTheDocument();
      // 3. Manage should be visible
      expect(screen.getByRole('button', { name: /^Manage$/i })).toBeInTheDocument();
    });
  });
});
