import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssetLifecycleChart } from '@/components/dashboard/AssetLifecycleChart';
import { useAssetStore } from '@/store/useAssetStore';
import { useDashboardStore } from '@/store/useDashboardStore';
import type { Asset } from '@/types/asset';

// Mock Recharts ResponsiveContainer for JSDOM
vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="responsive-container" style={{ width: 600, height: 300 }}>
        {children}
      </div>
    ),
  };
});

const mockAssets: Asset[] = [
  {
    id: 'lc-1',
    assetId: 'LC-101',
    name: 'MacBook Air M2',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    purchaseCost: 1200,
    serialNumber: 'SN-LC01',
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'lc-2',
    assetId: 'LC-102',
    name: 'iPhone 14',
    category: 'Mobile',
    status: 'Available',
    location: 'Headquarters',
    purchaseDate: '2023-02-01',
    purchaseCost: 900,
    serialNumber: 'SN-LC02',
    createdAt: '2023-02-01T00:00:00Z',
    updatedAt: '2023-02-01T00:00:00Z',
  },
  {
    id: 'lc-3',
    assetId: 'LC-103',
    name: 'Dell 27 Monitor',
    category: 'Monitor',
    status: 'Maintenance',
    location: 'Branch Office',
    purchaseDate: '2023-03-01',
    purchaseCost: 400,
    serialNumber: 'SN-LC03',
    createdAt: '2023-03-01T00:00:00Z',
    updatedAt: '2023-03-01T00:00:00Z',
  },
];

describe('AssetLifecycleChart Component', () => {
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

  it('should render chart title, description, and total assets badge', () => {
    render(<AssetLifecycleChart />);

    expect(screen.getByText('Asset Status by Category')).toBeInTheDocument();
    expect(
      screen.getByText('Operational status breakdown across hardware categories'),
    ).toBeInTheDocument();
    expect(screen.getByText('3 Assets')).toBeInTheDocument();
  });

  it('should render chart container and recharts wrapper', () => {
    const { container } = render(<AssetLifecycleChart />);

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
    expect(container.querySelector('.recharts-wrapper')).toBeInTheDocument();
  });

  it('should filter asset count badge and data when location filter changes', () => {
    useDashboardStore.setState({
      selectedLocation: 'Branch Office',
    });

    render(<AssetLifecycleChart />);

    expect(screen.getByText('1 Assets')).toBeInTheDocument();
  });

  it('should render zero assets badge when store is empty', () => {
    useAssetStore.setState({
      assets: [],
    });

    render(<AssetLifecycleChart />);

    expect(screen.getByText('0 Assets')).toBeInTheDocument();
  });
});
