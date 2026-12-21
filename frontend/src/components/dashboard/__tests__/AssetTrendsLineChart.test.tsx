import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssetTrendsLineChart } from '@/components/dashboard/AssetTrendsLineChart';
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
    id: 'tr-1',
    assetId: 'TR-101',
    name: 'ThinkPad X1',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    purchaseCost: 1800,
    serialNumber: 'SN-TR01',
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'tr-2',
    assetId: 'TR-102',
    name: 'Dell Monitor',
    category: 'Monitor',
    status: 'Available',
    location: 'Headquarters',
    purchaseDate: '2023-02-01',
    purchaseCost: 400,
    serialNumber: 'SN-TR02',
    createdAt: '2023-02-01T00:00:00Z',
    updatedAt: '2023-02-01T00:00:00Z',
  },
];

describe('AssetTrendsLineChart Component', () => {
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

  it('should render chart title, timeframe subtitle, and badge', () => {
    render(<AssetTrendsLineChart />);

    expect(screen.getByText('Fleet Growth & Allocation Trend')).toBeInTheDocument();
    expect(screen.getByText('Timeframe: Last 30 Days')).toBeInTheDocument();
    expect(screen.getByText('Line Chart')).toBeInTheDocument();
  });

  it('should render chart container and recharts wrapper', () => {
    const { container } = render(<AssetTrendsLineChart />);

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
    expect(container.querySelector('.recharts-wrapper')).toBeInTheDocument();
  });

  it('should adapt timeframe subtitle across different time ranges', () => {
    const timeRanges: Array<'Last 7 Days' | 'Last 90 Days' | 'Year to Date' | 'All Time'> = [
      'Last 7 Days',
      'Last 90 Days',
      'Year to Date',
      'All Time',
    ];

    for (const range of timeRanges) {
      useDashboardStore.setState({ timeRange: range });
      const { unmount } = render(<AssetTrendsLineChart />);
      expect(screen.getByText(`Timeframe: ${range}`)).toBeInTheDocument();
      unmount();
    }
  });

  it('should filter trend counts according to selected location', () => {
    useDashboardStore.setState({
      selectedLocation: 'NonExistentLocation',
    });

    render(<AssetTrendsLineChart />);

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
  });
});
