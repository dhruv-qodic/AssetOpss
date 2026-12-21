import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { AllocationDetailsModal } from '@/components/allocations/AllocationDetailsModal';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAssetStore } from '@/store/useAssetStore';
import type { Asset } from '@/types/asset';
import type { Employee } from '@/types/employee';

const mockNavigate = vi.fn();
vi.mock('@/hooks/useSafeNavigate', () => ({
  useSafeNavigate: () => mockNavigate,
}));

const mockEmployee: Employee = {
  id: 'emp_1',
  employeeId: 'EMP-001',
  firstName: 'Sarah',
  lastName: 'Connor',
  email: 'sarah.connor@company.com',
  phone: '+1 555-0100',
  department: 'Security',
  position: 'Security Specialist',
  status: 'active',
  type: 'full-time',
  location: 'Headquarters',
  assignedAssets: ['ast_1'],
  createdAt: '2023-01-01',
  updatedAt: '2023-01-01',
};

const mockAsset: Asset = {
  id: 'ast_1',
  assetId: 'A1005',
  name: 'ThinkPad X1 Carbon',
  model: 'Gen 11',
  category: 'Laptop',
  status: 'Allocated',
  location: 'Headquarters',
  purchaseDate: '2023-05-10',
  serialNumber: 'TP-X1-9988',
  assignedTo: {
    id: 'emp_1',
    employeeId: 'EMP-001',
    name: 'Sarah Connor',
    email: 'sarah.connor@company.com',
    department: 'Security',
    assignedDate: '2023-06-01',
  },
  createdAt: '2023-05-10',
  updatedAt: '2023-06-01',
};

describe('AllocationDetailsModal Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useEmployeeStore.setState({ employees: [mockEmployee] });
    useAssetStore.setState({ assets: [mockAsset] });
  });

  it('should render nothing when asset is null or isOpen is false', () => {
    const { rerender } = render(
      <AllocationDetailsModal asset={null} allocationId="AL1005" isOpen={true} onClose={vi.fn()} />,
    );
    expect(screen.queryByTestId('allocation-details-modal')).not.toBeInTheDocument();

    rerender(
      <AllocationDetailsModal
        asset={mockAsset}
        allocationId="AL1005"
        isOpen={false}
        onClose={vi.fn()}
      />,
    );
    expect(screen.queryByTestId('allocation-details-modal')).not.toBeInTheDocument();
  });

  it('should render complete allocation details when open', () => {
    render(
      <AllocationDetailsModal
        asset={mockAsset}
        allocationId="AL1005"
        isOpen={true}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('Allocation Details')).toBeInTheDocument();
    expect(screen.getByText('AL1005')).toBeInTheDocument();
    expect(screen.getByText('ThinkPad X1 Carbon')).toBeInTheDocument();
    expect(screen.getByText('A1005')).toBeInTheDocument();
    expect(screen.getByText('Sarah Connor')).toBeInTheDocument();
    expect(screen.getByText('EMP-001')).toBeInTheDocument();
    expect(screen.getByText('Security')).toBeInTheDocument();
  });

  it('should navigate to asset detail page when clicking View Asset Page', () => {
    const onClose = vi.fn();
    render(
      <AllocationDetailsModal
        asset={mockAsset}
        allocationId="AL1005"
        isOpen={true}
        onClose={onClose}
      />,
    );

    const viewAssetBtn = screen.getByRole('button', { name: /view asset page/i });
    fireEvent.click(viewAssetBtn);

    expect(onClose).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/assets/A1005');
  });

  it('should navigate to employee profile page when clicking View Employee Profile', () => {
    const onClose = vi.fn();
    render(
      <AllocationDetailsModal
        asset={mockAsset}
        allocationId="AL1005"
        isOpen={true}
        onClose={onClose}
      />,
    );

    const viewEmpBtn = screen.getByRole('button', { name: /view employee profile/i });
    fireEvent.click(viewEmpBtn);

    expect(onClose).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/employees/EMP-001');
  });

  it('should call onClose when clicking Close button', () => {
    const onClose = vi.fn();
    render(
      <AllocationDetailsModal
        asset={mockAsset}
        allocationId="AL1005"
        isOpen={true}
        onClose={onClose}
      />,
    );

    const closeBtn = screen.getByRole('button', { name: 'Close' });
    fireEvent.click(closeBtn);

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
