import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AllocationRowActions } from '@/components/allocations/AllocationRowActions';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { toast } from 'sonner';
import type { Asset } from '@/types/asset';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockAsset: Asset = {
  id: 'ast_101',
  assetId: 'A1001',
  name: 'ThinkPad T14',
  category: 'Laptop',
  status: 'Allocated',
  location: 'Headquarters',
  purchaseDate: '2023-01-01',
  assignedTo: {
    id: 'emp_202',
    name: 'Alice Cooper',
    department: 'Engineering',
  },
  serialNumber: 'SN-TP-101',
  createdAt: '2023-01-01',
  updatedAt: '2023-01-01',
};

describe('AllocationRowActions Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAssetStore.setState({
      openQrModal: vi.fn(),
      openAllocateModal: vi.fn(),
      deallocateAsset: vi.fn(),
    });
    useEmployeeStore.setState({
      unassignAssetFromEmployee: vi.fn(),
    });
  });

  it('should toggle action menu dropdown on click', () => {
    render(<AllocationRowActions asset={mockAsset} />);

    const triggerBtn = screen.getByRole('button', { name: /actions/i });
    expect(screen.queryByText(/asset details/i)).not.toBeInTheDocument();

    fireEvent.click(triggerBtn);
    expect(screen.getByText(/asset details/i)).toBeInTheDocument();
    expect(screen.getByText(/reallocate asset/i)).toBeInTheDocument();
    expect(screen.getByText(/deallocate \/ return/i)).toBeInTheDocument();
  });

  it('should call openQrModal when Asset Details option is clicked', () => {
    const openQrModalSpy = vi.fn();
    useAssetStore.setState({ openQrModal: openQrModalSpy });

    render(<AllocationRowActions asset={mockAsset} />);

    fireEvent.click(screen.getByRole('button', { name: /actions/i }));
    fireEvent.click(screen.getByText(/asset details/i));

    expect(openQrModalSpy).toHaveBeenCalledWith(mockAsset);
  });

  it('should call openAllocateModal when Reallocate option is clicked', () => {
    const openAllocateModalSpy = vi.fn();
    useAssetStore.setState({ openAllocateModal: openAllocateModalSpy });

    render(<AllocationRowActions asset={mockAsset} />);

    fireEvent.click(screen.getByRole('button', { name: /actions/i }));
    fireEvent.click(screen.getByText(/reallocate asset/i));

    expect(openAllocateModalSpy).toHaveBeenCalledWith(mockAsset);
  });

  it('should deallocate asset and unassign from employee on deallocate click', () => {
    const deallocateAssetSpy = vi.fn();
    const unassignSpy = vi.fn();
    useAssetStore.setState({ deallocateAsset: deallocateAssetSpy });
    useEmployeeStore.setState({ unassignAssetFromEmployee: unassignSpy });

    render(<AllocationRowActions asset={mockAsset} />);

    fireEvent.click(screen.getByRole('button', { name: /actions/i }));
    fireEvent.click(screen.getByText(/deallocate \/ return/i));

    expect(unassignSpy).toHaveBeenCalledWith('emp_202', 'ast_101');
    expect(deallocateAssetSpy).toHaveBeenCalledWith('ast_101');
    expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('ThinkPad T14'));
  });
});
