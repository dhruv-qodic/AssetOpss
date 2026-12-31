import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { EmployeeRequestModal } from '@/components/employee/EmployeeRequestModal';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

describe('EmployeeRequestModal Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Set logged-in test employee
    useAuthStore.setState({
      user: {
        id: 'usr_emp_01',
        name: 'John Doe',
        email: 'john@company.com',
        role: 'EMPLOYEE',
        employeeId: 'E001',
        department: 'Engineering',
      },
      isAuthenticated: true,
    });

    // Provide test asset in available pool
    useAssetStore.setState({
      assets: [
        {
          id: 'asset_avail_1',
          assetId: 'AST-9901',
          name: 'ThinkPad X1 Carbon Gen 11',
          category: 'Laptop',
          status: 'Available',
          serialNumber: 'SN-TPX1-001',
          model: '21HM0004US',
          location: 'Headquarters',
          purchaseDate: '2024-01-01',
          purchaseCost: 1800,
          createdAt: '2024-01-01T00:00:00Z',
          updatedAt: '2024-01-01T00:00:00Z',
        },
        {
          id: 'asset_avail_2',
          assetId: 'AST-9902',
          name: 'Dell UltraSharp 27 Monitor',
          category: 'Monitor',
          status: 'Available',
          serialNumber: 'SN-U2723QE-001',
          model: 'U2723QE',
          location: 'Pune Office',
          purchaseDate: '2024-02-01',
          purchaseCost: 650,
          createdAt: '2024-02-01T00:00:00Z',
          updatedAt: '2024-02-01T00:00:00Z',
        },
        {
          id: 'asset_alloc_1',
          assetId: 'AST-1001',
          name: 'Dell XPS 15 9530',
          category: 'Laptop',
          status: 'Allocated',
          serialNumber: 'SN-XPS-001',
          model: 'XPS 9530',
          assignedTo: {
            id: 'usr_emp_01',
            name: 'John Doe',
            email: 'john@company.com',
            employeeId: 'E001',
          },
          location: 'Headquarters',
          purchaseDate: '2023-05-01',
          purchaseCost: 2100,
          createdAt: '2023-05-01T00:00:00Z',
          updatedAt: '2023-05-01T00:00:00Z',
        },
      ],
    });

    useEmployeePortalStore.setState({
      requests: [],
      isRequestModalOpen: true,
      selectedAssetForRequest: null,
      requestWorkflowMode: 'NEW_ASSET',
    });
  });

  it('renders single modal with two distinct tabbed workflows: Request New Asset and Report Issue', () => {
    render(<EmployeeRequestModal />);

    expect(screen.getByText('Employee Asset Request & Issue Portal')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Request New Asset/i })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Report Issue \(Allocated Asset\)/i }),
    ).toBeInTheDocument();
  });

  it('renders Category filter dropdown and selectable field trigger in Request New Asset mode', () => {
    render(<EmployeeRequestModal />);

    expect(screen.getByText('Hardware Category Filter')).toBeInTheDocument();
    expect(screen.getByTestId('request-category-filter')).toBeInTheDocument();
    expect(screen.getByTestId('available-asset-trigger')).toBeInTheDocument();
    expect(screen.getByText('Select an available asset from pool...')).toBeInTheDocument();
  });

  it('opens asset dropdown when clicking trigger, displaying search bar and radio indicators', () => {
    render(<EmployeeRequestModal />);

    const trigger = screen.getByTestId('available-asset-trigger');
    fireEvent.click(trigger);

    expect(
      screen.getByPlaceholderText(/Search available hardware by name, model, or code/i),
    ).toBeInTheDocument();
    expect(screen.getByText('ThinkPad X1 Carbon Gen 11')).toBeInTheDocument();
    expect(screen.getByText('AST-9901')).toBeInTheDocument();
    expect(screen.getByText('Dell UltraSharp 27 Monitor')).toBeInTheDocument();
  });

  it('filters available assets dynamically using in-dropdown search bar', () => {
    render(<EmployeeRequestModal />);

    fireEvent.click(screen.getByTestId('available-asset-trigger'));

    const searchInput = screen.getByPlaceholderText(
      /Search available hardware by name, model, or code/i,
    );
    fireEvent.change(searchInput, { target: { value: 'AST-9901' } });

    expect(screen.getByText('ThinkPad X1 Carbon Gen 11')).toBeInTheDocument();
    expect(screen.queryByText('Dell UltraSharp 27 Monitor')).not.toBeInTheDocument();

    // Clear search
    fireEvent.change(searchInput, { target: { value: 'NonexistentHardwareItem' } });
    expect(screen.getByText('No available assets match your criteria')).toBeInTheDocument();
  });

  it('strictly validates required fields and does not allow submitting empty New Asset form', async () => {
    render(<EmployeeRequestModal />);

    const submitBtn = screen.getByRole('button', { name: /Submit Asset Request/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/Please select an available asset from the main pool/i),
      ).toBeInTheDocument();
      expect(screen.getByText(/Request subject\/title is required/i)).toBeInTheDocument();
      expect(screen.getByText(/Please select a priority urgency level/i)).toBeInTheDocument();
      expect(screen.getByText(/Please provide a business justification/i)).toBeInTheDocument();
    });

    expect(toast.error).toHaveBeenCalledWith(
      'Please complete all required fields before submitting.',
    );
  });

  it('allows selecting an available asset with radio check, entering details, and submitting New Asset request', async () => {
    render(<EmployeeRequestModal />);

    // 1. Open the asset dropdown trigger
    const trigger = screen.getByTestId('available-asset-trigger');
    fireEvent.click(trigger);

    // 2. Select the available asset from the dropdown list
    const assetOption = screen.getByTestId('asset-option-AST-9901');
    fireEvent.click(assetOption);

    // Asset immediately binds to field trigger
    expect(screen.getByText('ThinkPad X1 Carbon Gen 11')).toBeInTheDocument();

    // 3. Fill in subject/title
    const titleInput = screen.getByPlaceholderText(
      /e\.g\. Allocation request for software engineering laptop/i,
    );
    fireEvent.change(titleInput, { target: { value: 'New Development Machine Requisition' } });

    // 4. Choose a priority (Medium)
    const mediumPriorityBtn = screen.getByRole('button', { name: 'Medium' });
    fireEvent.click(mediumPriorityBtn);

    // 5. Fill in justification description
    const descTextarea = screen.getByPlaceholderText(/Detail why this asset is required/i);
    fireEvent.change(descTextarea, {
      target: {
        value: 'Required for high-performance microservices compilation and local Docker testing.',
      },
    });

    // 6. Submit
    const submitBtn = screen.getByRole('button', { name: /Submit Asset Request/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      const storeRequests = useEmployeePortalStore.getState().requests;
      expect(storeRequests.length).toBe(1);
      expect(storeRequests[0].title).toBe('New Development Machine Requisition');
      expect(storeRequests[0].assetId).toBe('AST-9901');
      expect(storeRequests[0].status).toBe('PENDING');
      expect(storeRequests[0].isReviewed).toBe(false);
      expect(storeRequests[0].isActionTaken).toBe(false);
      expect(storeRequests[0].isResolved).toBe(false);
    });

    expect(toast.success).toHaveBeenCalledWith(
      expect.stringContaining('submitted to Admin & Managers!'),
    );
  });

  it('switches to Report Issue tab, strictly validates required fields, and uses reusable custom Select components', async () => {
    render(<EmployeeRequestModal />);

    // Switch to Report Issue tab
    const reportTabBtn = screen.getByRole('button', { name: /Report Issue \(Allocated Asset\)/i });
    fireEvent.click(reportTabBtn);

    // Attempt submission with empty fields
    const submitIssueBtn = screen.getByRole('button', { name: /Submit Issue Report/i });
    fireEvent.click(submitIssueBtn);

    await waitFor(() => {
      expect(screen.getByText(/Please select one of your allocated assets/i)).toBeInTheDocument();
      expect(screen.getByText(/Please select an issue category/i)).toBeInTheDocument();
      expect(screen.getByText(/Issue summary\/title is required/i)).toBeInTheDocument();
      expect(screen.getByText(/Please select an urgency \/ priority level/i)).toBeInTheDocument();
      expect(screen.getByText(/Please describe the damage or issue symptoms/i)).toBeInTheDocument();
    });

    // Select allocated asset using reusable custom Select
    const assetSelectTrigger = screen.getByTestId('report-assigned-asset-select');
    fireEvent.click(assetSelectTrigger);
    const assetOpt = screen.getByText(/Dell XPS 15 9530/i);
    fireEvent.click(assetOpt);

    // Select issue category using reusable custom Select
    const categorySelectTrigger = screen.getByTestId('report-issue-category-select');
    fireEvent.click(categorySelectTrigger);
    const categoryOpt = screen.getByText('Battery Degradation / Power Supply Drain');
    fireEvent.click(categoryOpt);

    const issueTitleInput = screen.getByPlaceholderText(
      /e\.g\. Battery drains completely within 40 minutes/i,
    );
    fireEvent.change(issueTitleInput, {
      target: { value: 'Battery drains rapidly under 30 minutes' },
    });

    const criticalBtn = screen.getByRole('button', { name: 'Critical' });
    fireEvent.click(criticalBtn);

    const issueDesc = screen.getByPlaceholderText(/Describe when the issue began/i);
    fireEvent.change(issueDesc, {
      target: {
        value: 'Battery health diagnostic indicates critical degradation below 40% capacity.',
      },
    });

    fireEvent.click(submitIssueBtn);

    await waitFor(() => {
      const storeRequests = useEmployeePortalStore.getState().requests;
      expect(storeRequests.length).toBe(1);
      expect(storeRequests[0].workflowMode).toBe('REPORT_ISSUE');
      expect(storeRequests[0].priority).toBe('CRITICAL');
      expect(storeRequests[0].status).toBe('PENDING');

      // Crucial bug fix: Asset status must NOT change automatically upon issue report submission
      const targetAsset = useAssetStore.getState().assets.find((a) => a.id === 'asset_alloc_1');
      expect(targetAsset?.status).toBe('Allocated');
      expect(targetAsset?.status).not.toBe('Maintenance');
    });
  });

  it('updates real-time lifecycle indicators when Admin or Manager takes actions', async () => {
    const requestService = await import('@/services/requestService');
    const now = new Date().toISOString();
    const baseReq = {
      id: 'req_test_1',
      requestId: 'REQ-1001',
      employeeId: 'usr_emp_01',
      employeeName: 'John Doe',
      employeeEmail: 'john@company.com',
      department: 'General',
      type: 'NEW_HARDWARE' as const,
      workflowMode: 'NEW_ASSET' as const,
      title: 'MacBook Pro Request',
      description: 'New workstation request for mobile dev',
      priority: 'HIGH' as const,
      status: 'PENDING' as const,
      isReviewed: false,
      isActionTaken: false,
      isResolved: false,
      createdAt: now,
      updatedAt: now,
    };
    vi.spyOn(requestService, 'createRequestApi').mockResolvedValueOnce(baseReq);
    vi.spyOn(requestService, 'reviewRequestApi').mockResolvedValueOnce({
      ...baseReq,
      isReviewed: true,
      reviewedBy: 'Dhruv Faldu (Admin)',
      reviewNotes: 'Hardware requisition verified.',
      status: 'REVIEWED',
    });
    vi.spyOn(requestService, 'actionRequestApi').mockResolvedValueOnce({
      ...baseReq,
      isReviewed: true,
      isActionTaken: true,
      actionNotes: 'Device dispatched to courier.',
      status: 'ACTION_TAKEN',
    });
    vi.spyOn(requestService, 'resolveRequestApi').mockResolvedValueOnce({
      ...baseReq,
      isReviewed: true,
      isActionTaken: true,
      isResolved: true,
      resolutionNotes: 'Handover completed and signed.',
      status: 'RESOLVED',
    });

    // Seed a pending request in store
    const req = await useEmployeePortalStore.getState().createRequest(
      {
        type: 'NEW_HARDWARE',
        workflowMode: 'NEW_ASSET',
        title: 'MacBook Pro Request',
        description: 'New workstation request for mobile dev',
        priority: 'HIGH',
      },
      {
        id: 'usr_emp_01',
        name: 'John Doe',
        email: 'john@company.com',
      },
    );

    const admin = { name: 'Dhruv Faldu (Admin)', id: 'usr_admin_01' };

    // 1. Initially pending
    let latest = useEmployeePortalStore.getState().requests[0];
    expect(latest.status).toBe('PENDING');
    expect(latest.isReviewed).toBe(false);

    // 2. Admin views/accepts -> markAsReviewed
    await act(async () => {
      await useEmployeePortalStore
        .getState()
        .markAsReviewed(req.id, admin, 'Hardware requisition verified.');
    });

    latest = useEmployeePortalStore.getState().requests[0];
    expect(latest.isReviewed).toBe(true);
    expect(latest.reviewedBy).toBe('Dhruv Faldu (Admin)');
    expect(latest.status).toBe('REVIEWED');

    // 3. Admin takes action -> markActionTaken
    await act(async () => {
      await useEmployeePortalStore
        .getState()
        .markActionTaken(req.id, admin, 'Device dispatched to courier.');
    });

    latest = useEmployeePortalStore.getState().requests[0];
    expect(latest.isReviewed).toBe(true);
    expect(latest.isActionTaken).toBe(true);
    expect(latest.actionNotes).toBe('Device dispatched to courier.');
    expect(latest.status).toBe('ACTION_TAKEN');

    // 4. Admin completes request -> markAsResolved
    await act(async () => {
      await useEmployeePortalStore
        .getState()
        .markAsResolved(req.id, admin, 'Handover completed and signed.');
    });

    latest = useEmployeePortalStore.getState().requests[0];
    expect(latest.isReviewed).toBe(true);
    expect(latest.isActionTaken).toBe(true);
    expect(latest.isResolved).toBe(true);
    expect(latest.status).toBe('RESOLVED');
  });
});
