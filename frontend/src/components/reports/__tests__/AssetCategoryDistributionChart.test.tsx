import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssetCategoryDistributionChart } from '@/components/reports/AssetCategoryDistributionChart';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import type { Asset } from '@/types/asset';

const mockAssets: Asset[] = [
  {
    id: 'a1',
    assetId: 'A101',
    name: 'MacBook Pro 16',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    purchaseCost: 2500,
    serialNumber: 'SN-01',
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'a2',
    assetId: 'A102',
    name: 'iPhone 14',
    category: 'Mobile',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseDate: '2023-02-01',
    purchaseCost: 1000,
    serialNumber: 'SN-02',
    createdAt: '2023-02-01T00:00:00Z',
    updatedAt: '2023-02-01T00:00:00Z',
  },
  {
    id: 'a3',
    assetId: 'A103',
    name: 'Dell 27 Monitor',
    category: 'Monitor',
    status: 'Available',
    location: 'Headquarters',
    purchaseDate: '2023-03-01',
    purchaseCost: 400,
    serialNumber: 'SN-03',
    createdAt: '2023-03-01T00:00:00Z',
    updatedAt: '2023-03-01T00:00:00Z',
  },
];

describe('AssetCategoryDistributionChart Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useEmployeeStore.setState({ employees: [] });
    useAssetStore.setState({ assets: mockAssets });
  });

  it('should render chart title, center total assets count, and category breakdown list', () => {
    render(<AssetCategoryDistributionChart />);

    expect(screen.getByText('Asset Category Distribution')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Laptop')).toBeInTheDocument();
    expect(screen.getByText('Mobile')).toBeInTheDocument();
    expect(screen.getByText('Monitor')).toBeInTheDocument();
    expect(screen.getByText('Accessories')).toBeInTheDocument();
    expect(screen.getByText('Others')).toBeInTheDocument();
  });

  it('should display correct percentages across categories', () => {
    render(<AssetCategoryDistributionChart />);

    // Total 3 assets: 1 Laptop (33%), 1 Mobile (33%), 1 Monitor (33%), 0 Accessories (0%), 0 Others (1% or 0%)
    expect(screen.getAllByText('33%').length).toBe(3);
    expect(screen.getAllByText('0%').length).toBeGreaterThanOrEqual(1);
  });

  it('should handle zero assets without errors', () => {
    useAssetStore.setState({ assets: [] });

    render(<AssetCategoryDistributionChart />);

    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getAllByText('0%').length).toBeGreaterThanOrEqual(4);
  });
});
