import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssetDistributionPieChart } from '@/components/dashboard/AssetDistributionPieChart';
import { useAssetStore } from '@/store/useAssetStore';
import { useDashboardStore } from '@/store/useDashboardStore';
import type { Asset } from '@/types/asset';

const mockAssets: Asset[] = [
  {
    id: 'pie-1',
    assetId: 'AST-201',
    name: 'MacBook Pro 14',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    purchaseCost: 2000,
    serialNumber: 'SN-P01',
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'pie-2',
    assetId: 'AST-202',
    name: 'Dell Monitor',
    category: 'Monitor',
    status: 'Available',
    location: 'Headquarters',
    purchaseDate: '2023-02-01',
    purchaseCost: 600,
    serialNumber: 'SN-P02',
    createdAt: '2023-02-01T00:00:00Z',
    updatedAt: '2023-02-01T00:00:00Z',
  },
  {
    id: 'pie-3',
    assetId: 'AST-203',
    name: 'Logitech Mouse',
    category: 'Accessories',
    status: 'Maintenance',
    location: 'Remote',
    purchaseDate: '2023-03-01',
    purchaseCost: 100,
    serialNumber: 'SN-P03',
    createdAt: '2023-03-01T00:00:00Z',
    updatedAt: '2023-03-01T00:00:00Z',
  },
  {
    id: 'pie-4',
    assetId: 'AST-204',
    name: 'Old ThinkPad',
    category: 'Laptop',
    status: 'Retired',
    location: 'Headquarters',
    purchaseDate: '2020-01-01',
    purchaseCost: 1200,
    serialNumber: 'SN-P04',
    createdAt: '2020-01-01T00:00:00Z',
    updatedAt: '2020-01-01T00:00:00Z',
  },
];

describe('AssetDistributionPieChart Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAssetStore.setState({
      assets: mockAssets,
      isLoading: false,
      error: null,
    });
    useDashboardStore.setState({
      selectedLocation: 'All',
    });
  });

  it('should render chart title, options button, and legend items', () => {
    render(<AssetDistributionPieChart />);

    expect(screen.getByText('Asset Status Distribution')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Options' })).toBeInTheDocument();
    expect(screen.getAllByText('In Use').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('In Storage').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('In Maintenance').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Deployed').length).toBeGreaterThanOrEqual(1);
  });

  it('should display correct center percentage based on allocated assets', () => {
    render(<AssetDistributionPieChart />);

    // Total 4 assets, 1 Allocated -> 1/4 = 25%
    expect(screen.getByText('25%')).toBeInTheDocument();
  });

  it('should filter distribution by selected location in dashboard store', () => {
    // Filter to Headquarters: 3 assets (1 Allocated, 1 Available, 1 Retired)
    // In Use = 1/3 = 33%
    useDashboardStore.setState({
      selectedLocation: 'Headquarters',
    });

    render(<AssetDistributionPieChart />);

    expect(screen.getByText('33%')).toBeInTheDocument();
  });

  it('should fallback to default percentages when assets list is empty', () => {
    useAssetStore.setState({
      assets: [],
    });

    render(<AssetDistributionPieChart />);

    // Default center percentage for empty assets is 22%
    expect(screen.getByText('22%')).toBeInTheDocument();
  });
});
