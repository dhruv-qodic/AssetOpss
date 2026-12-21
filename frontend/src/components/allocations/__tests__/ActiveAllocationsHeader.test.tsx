import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ActiveAllocationsHeader } from '@/components/allocations/ActiveAllocationsHeader';
import { useAssetStore } from '@/store/useAssetStore';
import { useAuthStore } from '@/store/useAuthStore';

describe('ActiveAllocationsHeader Component', () => {
  beforeEach(() => {
    useAssetStore.setState({ isAllocateModalOpen: false });
    useAuthStore.setState({
      user: {
        id: 'usr_admin',
        name: 'Admin User',
        email: 'admin@assetops.com',
        role: 'ADMIN',
      },
      isAuthenticated: true,
    });
  });

  it('should render header title and subtitle', () => {
    render(<ActiveAllocationsHeader />);

    expect(screen.getByText('Active Allocations')).toBeInTheDocument();
    expect(
      screen.getByText(
        /View, track, and manage all currently active hardware allocations across employees/i,
      ),
    ).toBeInTheDocument();
  });

  it('should render New Allocation button for users with ALLOCATE_ASSET permission', () => {
    render(<ActiveAllocationsHeader />);

    const newAllocationBtn = screen.getByRole('button', { name: /new allocation/i });
    expect(newAllocationBtn).toBeInTheDocument();
  });

  it('should hide New Allocation button for users without ALLOCATE_ASSET permission', () => {
    useAuthStore.setState({
      user: {
        id: 'usr_viewer',
        name: 'Viewer User',
        email: 'viewer@assetops.com',
        role: 'VIEWER',
      },
    });

    render(<ActiveAllocationsHeader />);

    expect(screen.queryByRole('button', { name: /new allocation/i })).not.toBeInTheDocument();
  });

  it('should call openAllocateModal when New Allocation button is clicked', () => {
    const openAllocateModalSpy = vi.fn();
    useAssetStore.setState({ openAllocateModal: openAllocateModalSpy });

    render(<ActiveAllocationsHeader />);

    const newAllocationBtn = screen.getByRole('button', { name: /new allocation/i });
    fireEvent.click(newAllocationBtn);

    expect(openAllocateModalSpy).toHaveBeenCalledTimes(1);
  });
});
