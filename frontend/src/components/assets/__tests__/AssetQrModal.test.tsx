import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AssetQrModal, AssetQrModalCard } from '@/components/assets/AssetQrModal';
import { useAssetStore } from '@/store/useAssetStore';
import { useAuthStore } from '@/store/useAuthStore';
import { toast } from 'sonner';
import type { Asset } from '@/types/asset';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

const mockAsset: Asset = {
  id: 'ast_2002',
  assetId: 'A2002',
  name: 'Apple Studio Display 27"',
  model: 'Studio Display',
  category: 'Monitor',
  status: 'Available',
  location: 'San Francisco',
  serialNumber: 'ASD-9922-44',
  purchaseDate: '2023-11-01',
  createdAt: '2023-11-01T00:00:00Z',
  updatedAt: '2023-11-01T00:00:00Z',
};

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
};

describe('AssetQrModal Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: {
        id: 'usr_admin_01',
        name: 'Admin User',
        email: 'admin@assetops.com',
        role: 'ADMIN',
      },
      isAuthenticated: true,
    });
    useAssetStore.setState({
      selectedAsset: { ...mockAsset },
      isQrModalOpen: true,
      isViewModalOpen: false,
    });
  });

  it('should render asset QR code and asset identifier correctly in standalone modal', () => {
    renderWithRouter(<AssetQrModal />);

    expect(screen.getByText('Asset QR Code')).toBeInTheDocument();
    expect(screen.getAllByText('A2002').length).toBeGreaterThan(0);
    expect(screen.getByText('Apple Studio Display 27"')).toBeInTheDocument();
    expect(screen.getByText('Monitor')).toBeInTheDocument();
    expect(screen.getByText('ASD-9922-44')).toBeInTheDocument();
  });

  it('should copy link to clipboard and show success toast when Copy is clicked', async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    renderWithRouter(<AssetQrModal />);

    const copyBtn = screen.getByRole('button', { name: /^copy$/i });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeTextMock).toHaveBeenCalledWith(expect.stringContaining('/assets/A2002'));
      expect(toast.success).toHaveBeenCalledWith('Asset link copied to clipboard');
    });
  });

  it('should trigger QR download and toast on download button click', () => {
    // Mock canvas toDataURL
    HTMLCanvasElement.prototype.toDataURL = vi.fn().mockReturnValue('data:image/png;base64,sample');

    renderWithRouter(<AssetQrModalCard asset={mockAsset} onClose={vi.fn()} />);

    const downloadBtn = screen.getByRole('button', { name: /download/i });
    fireEvent.click(downloadBtn);

    expect(toast.success).toHaveBeenCalledWith('QR Code downloaded for A2002');
  });

  it('should toggle payload format and refresh QR code', async () => {
    renderWithRouter(<AssetQrModalCard asset={mockAsset} onClose={vi.fn()} />);

    const formatBtn = screen.getByTitle(/toggle payload encoding format/i);
    expect(screen.getByText('Format: URL')).toBeInTheDocument();

    fireEvent.click(formatBtn);
    expect(screen.getByText('Format: JSON')).toBeInTheDocument();

    const refreshBtn = screen.getByTitle(/refresh qr code/i);
    fireEvent.click(refreshBtn);

    await waitFor(() => {
      expect(toast.info).toHaveBeenCalledWith('QR Code refreshed');
    });
  });

  it('should invoke onClose callback when close button is clicked', () => {
    const onCloseMock = vi.fn();
    renderWithRouter(<AssetQrModalCard asset={mockAsset} onClose={onCloseMock} />);

    const closeBtn = screen.getByLabelText(/close qr modal/i);
    fireEvent.click(closeBtn);

    expect(onCloseMock).toHaveBeenCalled();
  });

  describe('QR Check-in and Check-out Operations', () => {
    const mockAllocatedMonitor: Asset = {
      id: 'ast_mon_55',
      assetId: 'MON-55',
      name: 'Dell UltraSharp 27 Monitor',
      model: 'U2723QE',
      category: 'Monitor',
      status: 'Allocated',
      location: 'Floor 3',
      serialNumber: 'SN-MON-55',
      purchaseDate: '2023-05-10',
      assignedTo: {
        id: 'emp_dev_1',
        name: 'Sarah Connor',
        email: 'sarah.connor@assetops.com',
        department: 'Operations',
      },
      allocationHistory: [],
      createdAt: '2023-05-10T00:00:00Z',
      updatedAt: '2023-05-10T00:00:00Z',
    };

    const mockAvailableLaptop: Asset = {
      id: 'ast_lap_88',
      assetId: 'LAP-88',
      name: 'ThinkPad X1 Carbon',
      model: 'Gen 11',
      category: 'Laptop',
      status: 'Available',
      location: 'IT Storage',
      serialNumber: 'SN-TP-88',
      purchaseDate: '2024-02-01',
      assignedTo: null,
      allocationHistory: [],
      createdAt: '2024-02-01T00:00:00Z',
      updatedAt: '2024-02-01T00:00:00Z',
    };

    it('should allow return on an allocated monitor: status becomes Available, no assignee, history shows a return', () => {
      useAssetStore.setState({
        assets: [{ ...mockAllocatedMonitor }],
        selectedAsset: { ...mockAllocatedMonitor },
        isQrModalOpen: true,
      });

      renderWithRouter(<AssetQrModalCard asset={mockAllocatedMonitor} onClose={vi.fn()} />);

      const returnBtn = screen.getByRole('button', { name: /return asset|return/i });
      expect(returnBtn).toBeInTheDocument();

      fireEvent.click(returnBtn);

      // Verify store state
      const updated = useAssetStore.getState().assets.find((a) => a.id === 'ast_mon_55');
      expect(updated?.status).toBe('Available');
      expect(updated?.assignedTo).toBeNull();
      expect(updated?.allocationHistory?.length).toBeGreaterThan(0);
      expect(updated?.allocationHistory?.[0].action).toBe('Deallocated');

      // Toast must name the asset
      expect(toast.success).toHaveBeenCalledWith(
        expect.stringContaining('Dell UltraSharp 27 Monitor'),
      );
    });

    it('should allow allocate on an available laptop: opens existing allocate flow', () => {
      const openAllocateSpy = vi.fn();
      useAssetStore.setState({
        assets: [{ ...mockAvailableLaptop }],
        selectedAsset: { ...mockAvailableLaptop },
        openAllocateModal: openAllocateSpy,
      });
      const onCloseMock = vi.fn();

      renderWithRouter(<AssetQrModalCard asset={mockAvailableLaptop} onClose={onCloseMock} />);

      const allocateBtn = screen.getByRole('button', { name: /allocate asset|allocate/i });
      expect(allocateBtn).toBeInTheDocument();

      fireEvent.click(allocateBtn);

      expect(onCloseMock).toHaveBeenCalled();
      expect(openAllocateSpy).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'ast_lap_88', name: 'ThinkPad X1 Carbon' }),
      );
    });

    it('should not offer return or allocate for Maintenance, Retired, or Lost assets and explain not available to move', () => {
      const maintenanceAsset: Asset = {
        ...mockAvailableLaptop,
        id: 'ast_maint_1',
        assetId: 'AST-MAINT-1',
        status: 'Maintenance',
      };

      useAssetStore.setState({
        assets: [maintenanceAsset],
        selectedAsset: maintenanceAsset,
      });

      renderWithRouter(<AssetQrModalCard asset={maintenanceAsset} onClose={vi.fn()} />);

      expect(
        screen.queryByRole('button', { name: /return asset|return/i }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: /allocate asset|allocate/i }),
      ).not.toBeInTheDocument();
      expect(
        screen.getByText(/this asset is currently in maintenance and is not available to move/i),
      ).toBeInTheDocument();
    });

    it('should hide return and allocate buttons for Viewer role', () => {
      useAuthStore.setState({
        user: {
          id: 'usr_viewer_99',
          name: 'Viewer Bob',
          email: 'viewer@assetops.com',
          role: 'VIEWER',
        },
        isAuthenticated: true,
      });

      useAssetStore.setState({
        assets: [{ ...mockAllocatedMonitor }],
        selectedAsset: { ...mockAllocatedMonitor },
      });

      renderWithRouter(<AssetQrModalCard asset={mockAllocatedMonitor} onClose={vi.fn()} />);

      // Viewer must NOT see return or allocate
      expect(
        screen.queryByRole('button', { name: /return asset|return/i }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: /allocate asset|allocate/i }),
      ).not.toBeInTheDocument();

      // Download QR should still be accessible
      expect(screen.getByRole('button', { name: /download/i })).toBeInTheDocument();
    });

    it('should deny return and allocate when userRole is undefined (session transition or unauthenticated)', () => {
      useAuthStore.setState({
        user: null,
        isAuthenticated: false,
      });

      useAssetStore.setState({
        assets: [{ ...mockAllocatedMonitor }],
        selectedAsset: { ...mockAllocatedMonitor },
      });

      renderWithRouter(<AssetQrModalCard asset={mockAllocatedMonitor} onClose={vi.fn()} />);

      expect(
        screen.queryByRole('button', { name: /return asset|return/i }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole('button', { name: /allocate asset|allocate/i }),
      ).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /download/i })).toBeInTheDocument();
    });
  });
});
