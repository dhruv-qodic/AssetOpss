import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssetValuationAreaChart } from '@/components/dashboard/AssetValuationAreaChart';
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
    id: 'va-1',
    assetId: 'VA-101',
    name: 'MacBook Pro 16',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    purchaseCost: 3000,
    serialNumber: 'SN-VA01',
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'va-2',
    assetId: 'VA-102',
    name: 'Studio Display',
    category: 'Monitor',
    status: 'Available',
    location: 'Headquarters',
    purchaseDate: '2023-02-01',
    purchaseCost: 1500,
    serialNumber: 'SN-VA02',
    createdAt: '2023-02-01T00:00:00Z',
    updatedAt: '2023-02-01T00:00:00Z',
  },
];

describe('AssetValuationAreaChart Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAssetStore.setState({
      assets: mockAssets,
      isLoading: false,
      error: null,
    });
    useDashboardStore.setState({
      selectedLocation: 'All',
      timeRange: 'Last 30 Days',
    });
  });

  it('should render chart title, description, and total formatted valuation', () => {
    render(<AssetValuationAreaChart />);

    expect(screen.getByText('Asset Valuation & Capital Spend')).toBeInTheDocument();
    expect(screen.getByText(/cumulative hardware asset/i)).toBeInTheDocument();
    // 3000 + 1500 = $4,500
    expect(screen.getByText('$4,500')).toBeInTheDocument();
  });

  it('should render the chart responsive container', () => {
    render(<AssetValuationAreaChart />);

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
  });

  it('should filter valuation by selected location', () => {
    useDashboardStore.setState({
      selectedLocation: 'Remote',
    });

    render(<AssetValuationAreaChart />);

    expect(screen.getByText('$0')).toBeInTheDocument();
  });

  it('should adapt to different timeRange selections', () => {
    const timeRanges: Array<'Last 7 Days' | 'Last 90 Days' | 'Year to Date' | 'All Time'> = [
      'Last 7 Days',
      'Last 90 Days',
      'Year to Date',
      'All Time',
    ];

    for (const range of timeRanges) {
      useDashboardStore.setState({ timeRange: range });
      const { unmount } = render(<AssetValuationAreaChart />);
      expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
      unmount();
    }
  });
});
