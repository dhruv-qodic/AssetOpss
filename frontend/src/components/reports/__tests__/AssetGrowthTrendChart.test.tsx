import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssetGrowthTrendChart } from '@/components/reports/AssetGrowthTrendChart';
import { useAssetStore } from '@/store/useAssetStore';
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
    id: 'gt-1',
    assetId: 'GT101',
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
    id: 'gt-2',
    assetId: 'GT102',
    name: 'Dell XPS 15',
    category: 'Laptop',
    status: 'Available',
    location: 'Headquarters',
    purchaseDate: '2023-02-01',
    purchaseCost: 2000,
    serialNumber: 'SN-02',
    createdAt: '2023-02-01T00:00:00Z',
    updatedAt: '2023-02-01T00:00:00Z',
  },
];

describe('AssetGrowthTrendChart Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAssetStore.setState({ assets: mockAssets });
  });

  it('should render chart title, timeline indicator, and legend items', () => {
    render(<AssetGrowthTrendChart timeRange="Last 30 Days" />);

    expect(screen.getByText('Asset Growth Trend')).toBeInTheDocument();
    expect(screen.getByText(/timeline:/i)).toBeInTheDocument();
    expect(screen.getByText('Allocated')).toBeInTheDocument();
    expect(screen.getByText('Available')).toBeInTheDocument();
  });

  it('should render responsive chart container and recharts wrapper', () => {
    const { container } = render(<AssetGrowthTrendChart />);

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
    expect(container.querySelector('.recharts-wrapper')).toBeInTheDocument();
  });

  it('should adapt timeline label across different time ranges', () => {
    const timeRanges = ['Last 7 Days', 'Last 90 Days', 'Year to Date', 'All Time'];

    for (const range of timeRanges) {
      const { unmount } = render(<AssetGrowthTrendChart timeRange={range} />);
      expect(screen.getByText(new RegExp(range, 'i'))).toBeInTheDocument();
      unmount();
    }
  });
});
