import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ActiveAllocationsCardView } from '@/components/allocations/ActiveAllocationsCardView';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { toast } from 'sonner';
import type { Asset } from '@/types/asset';
import type { Employee } from '@/types/employee';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockEmployees: Employee[] = [
  {
    id: 'emp_1',
    employeeId: 'EMP-001',
    firstName: 'Sarah',
    lastName: 'Connor',
    email: 'sarah.connor@example.com',
    department: 'DevOps',
    position: 'Engineer',
    status: 'active',
    type: 'full-time',
    phone: '1234567890',
    assignedAssets: ['ast_1'],
    location: 'Headquarters',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

const mockAllocations: Asset[] = [
  {
    id: 'ast_1',
    assetId: 'A1001',
    name: 'MacBook Pro 16',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    assignedTo: {
      id: 'emp_1',
      name: 'Sarah Connor',
      department: 'DevOps',
      assignedDate: '2023-05-10',
    },
    serialNumber: 'SN-001',
    purchaseDate: '2023-01-01',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

describe('ActiveAllocationsCardView Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useEmployeeStore.setState({
      employees: mockEmployees,
      unassignAssetFromEmployee: vi.fn(),
    });
    useAssetStore.setState({
      openQrModal: vi.fn(),
      openAllocateModal: vi.fn(),
      deallocateAsset: vi.fn(),
    });
  });

  it('should render asset allocation cards with employee and asset info', () => {
    render(<ActiveAllocationsCardView allocations={mockAllocations} />);

    expect(screen.getByText('MacBook Pro 16')).toBeInTheDocument();
    expect(screen.getByText('Sarah Connor')).toBeInTheDocument();
    expect(screen.getByText(/EMP-001/)).toBeInTheDocument();
    expect(screen.getByText(/DevOps/)).toBeInTheDocument();
  });

  it('should trigger QR modal when QR Code button is clicked', () => {
    const openQrModalSpy = vi.fn();
    useAssetStore.setState({ openQrModal: openQrModalSpy });

    render(<ActiveAllocationsCardView allocations={mockAllocations} />);

    const qrBtn = screen.getByRole('button', { name: /qr code/i });
    fireEvent.click(qrBtn);

    expect(openQrModalSpy).toHaveBeenCalledWith(mockAllocations[0]);
  });

  it('should trigger Reallocate modal when Reallocate button is clicked', () => {
    const openAllocateModalSpy = vi.fn();
    useAssetStore.setState({ openAllocateModal: openAllocateModalSpy });

    render(<ActiveAllocationsCardView allocations={mockAllocations} />);

    const reallocateBtn = screen.getByRole('button', { name: /reallocate asset/i });
    fireEvent.click(reallocateBtn);

    expect(openAllocateModalSpy).toHaveBeenCalledWith(mockAllocations[0]);
  });

  it('should deallocate asset and unassign when Deallocate button is clicked', () => {
    const deallocateAssetSpy = vi.fn();
    const unassignSpy = vi.fn();
    useAssetStore.setState({ deallocateAsset: deallocateAssetSpy });
    useEmployeeStore.setState({ unassignAssetFromEmployee: unassignSpy });

    render(<ActiveAllocationsCardView allocations={mockAllocations} />);

    const deallocateBtn = screen.getByRole('button', { name: /deallocate \/ return/i });
    fireEvent.click(deallocateBtn);

    expect(unassignSpy).toHaveBeenCalledWith('emp_1', 'ast_1');
    expect(deallocateAssetSpy).toHaveBeenCalledWith('ast_1');
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('MacBook Pro 16'));
  });

  it('should render empty without crash when allocations list is empty', () => {
    const { container } = render(<ActiveAllocationsCardView allocations={[]} />);

    expect(container.firstChild).toBeInTheDocument();
    expect(screen.queryByText('MacBook Pro 16')).not.toBeInTheDocument();
  });
});
