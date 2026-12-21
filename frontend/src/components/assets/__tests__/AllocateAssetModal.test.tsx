import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import AllocateAssetModal from '@/components/assets/AllocateAssetModal';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import type { Asset } from '@/types/asset';
import type { Employee } from '@/types/employee';

const TEST_ASSETS: Asset[] = [
  {
    id: 'ast_1',
    assetId: 'AST-001',
    name: 'MacBook Pro 16',
    category: 'Laptop',
    status: 'Available',
    serialNumber: 'MBP16-001',
    purchaseCost: 2500,
    purchaseDate: '2024-01-15',
    location: 'Headquarters',
    assignedTo: null,
    createdAt: '2024-01-15T00:00:00.000Z',
    updatedAt: '2024-01-15T00:00:00.000Z',
  },
  {
    id: 'ast_2',
    assetId: 'AST-002',
    name: 'Dell UltraSharp 27',
    category: 'Monitor',
    status: 'Available',
    serialNumber: 'DELL-U27-002',
    purchaseCost: 600,
    purchaseDate: '2024-02-10',
    location: 'New York Office',
    assignedTo: null,
    createdAt: '2024-02-10T00:00:00.000Z',
    updatedAt: '2024-02-10T00:00:00.000Z',
  },
  {
    id: 'ast_3',
    assetId: 'AST-003',
    name: 'ThinkPad X1 Carbon',
    category: 'Laptop',
    status: 'Allocated',
    serialNumber: 'TPX1-003',
    purchaseCost: 1800,
    purchaseDate: '2024-03-01',
    location: 'Remote',
    assignedTo: {
      id: 'emp_99',
      name: 'Existing User',
      email: 'user@example.com',
      department: 'Engineering',
      position: 'Developer',
      assignedDate: '2024-03-05',
    },
    createdAt: '2024-03-01T00:00:00.000Z',
    updatedAt: '2024-03-01T00:00:00.000Z',
  },
];

const TEST_EMPLOYEES: Employee[] = [
  {
    id: 'emp_1',
    employeeId: 'EMP-001',
    firstName: 'Alice',
    lastName: 'Johnson',
    email: 'alice@assetops.com',
    phone: '555-0101',
    department: 'Engineering',
    position: 'Senior Engineer',
    type: 'full-time',
    location: 'Headquarters',
    assignedAssets: [],
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
  {
    id: 'emp_2',
    employeeId: 'EMP-002',
    firstName: 'Bob',
    lastName: 'Smith',
    email: 'bob@assetops.com',
    phone: '555-0102',
    department: 'Design',
    position: 'Product Designer',
    type: 'full-time',
    location: 'New York Office',
    assignedAssets: ['ast_99'],
    status: 'active',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
  },
];

describe('AllocateAssetModal Component', () => {
  beforeEach(() => {
    useAssetStore.setState({
      assets: [...TEST_ASSETS],
      isAllocateModalOpen: true,
      selectedAsset: null,
      selectedAssetIds: [],
    });

    useEmployeeStore.setState({
      employees: [...TEST_EMPLOYEES],
    });
  });

  it('should render all available assets in the asset selection area', () => {
    render(<AllocateAssetModal />);

    // Shows modal title
    expect(screen.getByText('Allocate Asset to Employee')).toBeInTheDocument();

    // Available assets badge should show count of 2 available assets
    expect(screen.getByText('2 Available')).toBeInTheDocument();

    // Available assets should be in document
    expect(screen.getByText('MacBook Pro 16')).toBeInTheDocument();
    expect(screen.getByText('Dell UltraSharp 27')).toBeInTheDocument();

    // Already allocated asset should NOT be in the available assets list
    expect(screen.queryByText('ThinkPad X1 Carbon')).not.toBeInTheDocument();
  });

  it('should allow user to select a specific available asset and an employee, then allocate correctly', () => {
    render(<AllocateAssetModal />);

    // Click to select the second available asset (Dell UltraSharp 27)
    const dellAsset = screen.getByText('Dell UltraSharp 27');
    fireEvent.click(dellAsset);

    // Select employee Alice Johnson
    const aliceEmployee = screen.getByText('Alice Johnson');
    fireEvent.click(aliceEmployee);

    // Submit allocation
    const allocateButton = screen.getByRole('button', { name: /allocate asset/i });
    expect(allocateButton).not.toBeDisabled();
    fireEvent.click(allocateButton);

    // Check store updates:
    const updatedAssets = useAssetStore.getState().assets;
    const allocatedAsset = updatedAssets.find((a) => a.id === 'ast_2');
    const otherAsset = updatedAssets.find((a) => a.id === 'ast_1');

    // ast_2 (Dell UltraSharp 27) should now be Allocated to Alice Johnson
    expect(allocatedAsset?.status).toBe('Allocated');
    expect(allocatedAsset?.assignedTo?.id).toBe('emp_1');
    expect(allocatedAsset?.assignedTo?.name).toBe('Alice Johnson');

    // ast_1 (MacBook Pro 16) should remain Available
    expect(otherAsset?.status).toBe('Available');
    expect(otherAsset?.assignedTo).toBeNull();

    // Modal should be closed
    expect(useAssetStore.getState().isAllocateModalOpen).toBe(false);
  });

  it('should filter available assets when searching by keyword', () => {
    render(<AllocateAssetModal />);

    const assetSearch = screen.getByPlaceholderText(
      /search available assets by name, ID, category, or location/i,
    );
    fireEvent.change(assetSearch, { target: { value: 'Monitor' } });

    expect(screen.getByText('Dell UltraSharp 27')).toBeInTheDocument();
    expect(screen.queryByText('MacBook Pro 16')).not.toBeInTheDocument();
  });

  it('should allow allocating multiple selected assets in bulk to an employee', () => {
    useAssetStore.setState({
      selectedAssetIds: ['ast_1', 'ast_2'],
    });

    render(<AllocateAssetModal />);

    // Shows 2 Selected badge
    expect(screen.getByText('2 Selected')).toBeInTheDocument();
    expect(screen.getByText('MacBook Pro 16')).toBeInTheDocument();
    expect(screen.getByText('Dell UltraSharp 27')).toBeInTheDocument();

    // Select employee Alice Johnson
    const aliceEmployee = screen.getByText('Alice Johnson');
    fireEvent.click(aliceEmployee);

    // Shows Allocate 2 Assets button
    const allocateButton = screen.getByRole('button', { name: /allocate 2 assets/i });
    expect(allocateButton).not.toBeDisabled();
    fireEvent.click(allocateButton);

    const updatedAssets = useAssetStore.getState().assets;
    const ast1 = updatedAssets.find((a) => a.id === 'ast_1');
    const ast2 = updatedAssets.find((a) => a.id === 'ast_2');

    expect(ast1?.status).toBe('Allocated');
    expect(ast1?.assignedTo?.id).toBe('emp_1');
    expect(ast2?.status).toBe('Allocated');
    expect(ast2?.assignedTo?.id).toBe('emp_1');

    // Selection should be cleared and modal closed
    expect(useAssetStore.getState().selectedAssetIds).toEqual([]);
    expect(useAssetStore.getState().isAllocateModalOpen).toBe(false);
  });

  it('automatically pre-selects requested asset and employee, allocates on confirm, and resolves linked request ticket', () => {
    const testAsset = TEST_ASSETS[0]; // MacBook Pro 16
    const testEmployee = TEST_EMPLOYEES[0]; // Alice Johnson

    useEmployeePortalStore.setState({
      requests: [
        {
          id: 'req_alloc_1',
          requestId: 'REQ-8001',
          employeeId: testEmployee.employeeId,
          employeeName: `${testEmployee.firstName} ${testEmployee.lastName}`,
          employeeEmail: testEmployee.email,
          department: testEmployee.department,
          type: 'NEW_HARDWARE',
          workflowMode: 'NEW_ASSET',
          title: 'Requesting Laptop',
          description: 'MacBook Pro needed for project work',
          priority: 'HIGH',
          status: 'PENDING',
          assetId: testAsset.assetId,
          assetName: testAsset.name,
          isReviewed: false,
          isActionTaken: false,
          isResolved: false,
          createdAt: '2024-03-01T10:00:00Z',
          updatedAt: '2024-03-01T10:00:00Z',
        },
      ],
    });

    useAssetStore.setState({
      assets: [...TEST_ASSETS],
      isAllocateModalOpen: true,
      selectedAsset: testAsset,
      selectedEmployeeForAllocation: testEmployee,
      linkedRequestIdForAllocation: 'req_alloc_1',
      selectedAssetIds: [],
    });

    render(<AllocateAssetModal />);

    // Shows ready to allocate preview banner with preselected asset and employee
    expect(screen.getByText(/Ready to Allocate/i)).toBeInTheDocument();
    expect(screen.getAllByText('MacBook Pro 16').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Alice Johnson').length).toBeGreaterThanOrEqual(1);

    // Confirm button should be enabled immediately without manual selection
    const allocateBtn = screen.getByRole('button', { name: /^allocate asset$/i });
    expect(allocateBtn).not.toBeDisabled();
    fireEvent.click(allocateBtn);

    // 1. Asset is assigned to Alice Johnson
    const allocated = useAssetStore.getState().assets.find((a) => a.id === testAsset.id);
    expect(allocated?.status).toBe('Allocated');
    expect(allocated?.assignedTo?.email).toBe(testEmployee.email);

    // 2. Linked employee request is automatically marked as RESOLVED
    const req = useEmployeePortalStore.getState().requests.find((r) => r.id === 'req_alloc_1');
    expect(req?.status).toBe('RESOLVED');
    expect(req?.isResolved).toBe(true);

    // 3. Modal is closed
    expect(useAssetStore.getState().isAllocateModalOpen).toBe(false);
  });

  it('should clean up any already-allocated assets from selectedAssetIds when modal is closed to prevent state leak', () => {
    // ast_1 is Available, ast_3 is already Allocated (e.g. from prior partial commit)
    useAssetStore.setState({
      assets: [...TEST_ASSETS],
      selectedAssetIds: ['ast_1', 'ast_3'],
      isAllocateModalOpen: true,
    });

    render(<AllocateAssetModal />);

    const cancelBtn = screen.getByRole('button', { name: /cancel/i });
    fireEvent.click(cancelBtn);

    // Modal is closed
    expect(useAssetStore.getState().isAllocateModalOpen).toBe(false);

    // Leak prevention: ast_3 (Allocated) is stripped out from selection, keeping only Available assets
    expect(useAssetStore.getState().selectedAssetIds).toEqual(['ast_1']);
  });

  it('should reset internal selection state when modal is closed', () => {
    useAssetStore.setState({
      assets: [...TEST_ASSETS],
      selectedAssetIds: ['ast_1'],
      isAllocateModalOpen: true,
    });

    const { unmount } = render(<AllocateAssetModal />);

    // Select employee Alice Johnson
    const aliceEmployee = screen.getByText('Alice Johnson');
    fireEvent.click(aliceEmployee);

    // Cancel modal
    const cancelBtn = screen.getByRole('button', { name: /cancel/i });
    fireEvent.click(cancelBtn);

    expect(useAssetStore.getState().isAllocateModalOpen).toBe(false);

    unmount();

    // Reopen modal in single asset mode
    useAssetStore.setState({
      isAllocateModalOpen: true,
      selectedAsset: TEST_ASSETS[0],
    });

    render(<AllocateAssetModal />);

    // Internal selection for employee should not leak into subsequent modal session
    expect(screen.queryByText('Ready to Allocate')).not.toBeInTheDocument();
  });
});
