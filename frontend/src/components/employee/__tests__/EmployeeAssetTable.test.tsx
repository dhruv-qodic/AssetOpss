import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EmployeeAssetTable } from '@/components/employee/EmployeeAssetTable';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import type { Asset } from '@/types/asset';

const mockAssignedAsset1: Asset = {
  id: 'ast_test_1',
  assetId: 'A1123',
  name: 'Google Pixel 8 Pro',
  model: '128GB Bay',
  category: 'Mobile',
  status: 'Allocated',
  location: 'London Office',
  purchaseCost: 953,
  assignedTo: {
    id: 'emp_001',
    name: 'John Doe',
    email: 'john@company.com',
    department: 'Engineering',
    assignedDate: '2023-10-28',
  },
  serialNumber: 'SN-PIXEL-1123',
  purchaseDate: '2023-10-28',
  warrantyExpiry: '2029-10-28',
  createdAt: '2023-10-28T00:00:00Z',
  updatedAt: '2023-10-28T00:00:00Z',
};

const mockAssignedAsset2: Asset = {
  id: 'ast_test_2',
  assetId: 'A1263',
  name: 'Dell XPS 15',
  model: '9530 i9 32GB',
  category: 'Laptop',
  status: 'Maintenance',
  location: 'Headquarters',
  purchaseCost: 2199,
  assignedTo: {
    id: 'emp_001',
    name: 'John Doe',
    email: 'john@company.com',
    department: 'Engineering',
    assignedDate: '2023-05-15',
  },
  serialNumber: 'SN-XPS-1263',
  purchaseDate: '2023-05-15',
  warrantyExpiry: '2026-05-15',
  createdAt: '2023-05-15T00:00:00Z',
  updatedAt: '2023-05-15T00:00:00Z',
};

describe('EmployeeAssetTable Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuthStore.setState({
      user: {
        id: 'emp_001',
        name: 'John Doe',
        email: 'john@company.com',
        role: 'EMPLOYEE',
      },
      isAuthenticated: true,
    });

    useEmployeePortalStore.setState({
      isRequestModalOpen: false,
      selectedAssetForRequest: null,
      requestWorkflowMode: 'NEW_ASSET',
    });
  });

  it('renders exact table structure matching the example design: Checkbox, Asset ID, Name, Category, Status, Location, Cost, Assigned To, Warranty End, Actions', () => {
    const handleViewDetails = vi.fn();
    const handleReturnAsset = vi.fn();

    render(
      <EmployeeAssetTable
        assets={[mockAssignedAsset1, mockAssignedAsset2]}
        onViewDetails={handleViewDetails}
        onReturnAsset={handleReturnAsset}
      />,
    );

    // 1. Table element exists
    expect(screen.getByRole('table')).toBeInTheDocument();

    // 2. Column Headers
    expect(screen.getByTestId('asset-table-header-checkbox')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /ASSET ID/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /EQUIPMENT & MODEL/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /CATEGORY/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /STATUS/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /LOCATION/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /COST/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /ASSIGNED TO/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /WARRANTY END/i })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: /ACTIONS/i })).toBeInTheDocument();

    // 3. Row Data - Asset 1
    expect(screen.getByText('A1123')).toBeInTheDocument();
    expect(screen.getByText('Google Pixel 8 Pro')).toBeInTheDocument();
    expect(screen.getByText('128GB Bay')).toBeInTheDocument();
    expect(screen.getByText('Mobile')).toBeInTheDocument();
    // Dynamic status: Allocated -> In Use
    expect(screen.getByText('In Use')).toBeInTheDocument();
    expect(screen.getByText('London Office')).toBeInTheDocument();
    expect(screen.getByText('$953')).toBeInTheDocument();
    expect(screen.getAllByText('John Doe').length).toBeGreaterThanOrEqual(1);

    // 4. Row Data - Asset 2
    expect(screen.getByText('A1263')).toBeInTheDocument();
    expect(screen.getByText('Dell XPS 15')).toBeInTheDocument();
    expect(screen.getByText('9530 i9 32GB')).toBeInTheDocument();
    // Dynamic status: Maintenance -> Unused
    expect(screen.getByText('Unused')).toBeInTheDocument();
    expect(screen.getByText('Headquarters')).toBeInTheDocument();
    expect(screen.getByText('$2,199')).toBeInTheDocument();
  });

  it('supports selecting and deselecting rows via checkboxes', () => {
    const handleViewDetails = vi.fn();

    render(
      <EmployeeAssetTable
        assets={[mockAssignedAsset1, mockAssignedAsset2]}
        onViewDetails={handleViewDetails}
      />,
    );

    const rowCheckbox1 = screen.getByTestId('asset-row-checkbox-ast_test_1');
    const headerCheckbox = screen.getByTestId('asset-table-header-checkbox');

    expect(rowCheckbox1).not.toBeChecked();
    expect(headerCheckbox).not.toBeChecked();

    // Click row 1 checkbox
    fireEvent.click(rowCheckbox1);
    expect(rowCheckbox1).toBeChecked();

    // Click select all
    fireEvent.click(headerCheckbox);
    const rowCheckbox2 = screen.getByTestId('asset-row-checkbox-ast_test_2');
    expect(rowCheckbox1).toBeChecked();
    expect(rowCheckbox2).toBeChecked();
  });

  it('triggers onViewDetails when clicking the Asset ID button or Asset Name', () => {
    const handleViewDetails = vi.fn();

    render(<EmployeeAssetTable assets={[mockAssignedAsset1]} onViewDetails={handleViewDetails} />);

    const assetIdBtn = screen.getByRole('button', { name: 'A1123' });
    fireEvent.click(assetIdBtn);
    expect(handleViewDetails).toHaveBeenCalledWith(mockAssignedAsset1);

    const assetNameBtn = screen.getByRole('button', { name: 'Google Pixel 8 Pro' });
    fireEvent.click(assetNameBtn);
    expect(handleViewDetails).toHaveBeenCalledTimes(2);
  });

  it('opens row actions menu (•••) and executes View Details and Return Asset callbacks', () => {
    const handleViewDetails = vi.fn();
    const handleReturnAsset = vi.fn();

    render(
      <EmployeeAssetTable
        assets={[mockAssignedAsset1]}
        onViewDetails={handleViewDetails}
        onReturnAsset={handleReturnAsset}
      />,
    );

    // Find and click the three dots button
    const actionsBtn = screen.getByTitle('Asset Actions');
    fireEvent.click(actionsBtn);

    // Menu options should be visible
    expect(screen.getByRole('menuitem', { name: /View Details/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Return Asset/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Report Issue/i })).toBeInTheDocument();

    // Click Return Asset
    fireEvent.click(screen.getByRole('menuitem', { name: /Return Asset/i }));
    expect(handleReturnAsset).toHaveBeenCalledWith(mockAssignedAsset1);
  });

  it('opens EmployeeRequestModal when clicking Report Issue from actions menu', () => {
    const handleViewDetails = vi.fn();

    render(<EmployeeAssetTable assets={[mockAssignedAsset1]} onViewDetails={handleViewDetails} />);

    const actionsBtn = screen.getByTitle('Asset Actions');
    fireEvent.click(actionsBtn);

    fireEvent.click(screen.getByRole('menuitem', { name: /Report Issue/i }));

    const state = useEmployeePortalStore.getState();
    expect(state.isRequestModalOpen).toBe(true);
    expect(state.requestWorkflowMode).toBe('REPORT_ISSUE');
    expect(state.selectedAssetForRequest?.id).toBe('ast_test_1');
  });
});
