import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AllocationSummaryCard } from '@/components/allocations/AllocationSummaryCard';
import { useAssetStore } from '@/store/useAssetStore';
import type { Asset } from '@/types/asset';

const mockAssets: Asset[] = [
  {
    id: 'ast_1',
    assetId: 'A1001',
    name: 'Dell XPS 15',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    serialNumber: 'SN-001',
    purchaseDate: '2023-01-01',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
  {
    id: 'ast_2',
    assetId: 'A1002',
    name: 'Dell Monitor',
    category: 'Monitor',
    status: 'Available',
    location: 'Headquarters',
    serialNumber: 'SN-002',
    purchaseDate: '2023-01-01',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
  {
    id: 'ast_3',
    assetId: 'A1003',
    name: 'iPhone 14',
    category: 'Mobile',
    status: 'Maintenance',
    location: 'Headquarters',
    serialNumber: 'SN-003',
    purchaseDate: '2023-01-01',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
  {
    id: 'ast_4',
    assetId: 'A1004',
    name: 'Lenovo T14',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    serialNumber: 'SN-004',
    purchaseDate: '2023-01-01',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

describe('AllocationSummaryCard Component', () => {
  beforeEach(() => {
    useAssetStore.setState({ assets: mockAssets });
  });

  it('should render card title and donut chart elements', () => {
    render(<AllocationSummaryCard />);

    expect(screen.getByText('Allocation Summary')).toBeInTheDocument();
    expect(screen.getByText('Total Assets')).toBeInTheDocument();
  });

  it('should calculate and display correct proportional legend percentages', () => {
    render(<AllocationSummaryCard />);

    // 4 assets: 2 Allocated (50%), 1 Available (25%), 1 Maintenance (25%)
    expect(screen.getByText('Allocated')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
    expect(screen.getByText('Maintenance')).toBeInTheDocument();

    expect(screen.getByText('50%')).toBeInTheDocument();
    expect(screen.getAllByText('25%').length).toBe(2);
  });

  it('should fallback to default percentages when assets list is empty', () => {
    useAssetStore.setState({ assets: [] });

    render(<AllocationSummaryCard />);

    expect(screen.getByText('Allocation Summary')).toBeInTheDocument();
    // Default fallback percentages: 68%, 24%, 8%
    expect(screen.getByText('68%')).toBeInTheDocument();
    expect(screen.getByText('24%')).toBeInTheDocument();
    expect(screen.getByText('8%')).toBeInTheDocument();
  });
});
