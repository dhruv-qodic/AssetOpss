import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ActiveAllocationsChart } from '@/components/allocations/ActiveAllocationsChart';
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
    id: 'ast_1',
    assetId: 'A1001',
    name: 'MacBook Pro',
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
    name: 'Dell XPS',
    category: 'Laptop',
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
    name: 'iPhone 15',
    category: 'Mobile',
    status: 'Allocated',
    location: 'New York Office',
    serialNumber: 'SN-003',
    purchaseDate: '2023-01-01',
    createdAt: '2023-01-01',
    updatedAt: '2023-01-01',
  },
];

describe('ActiveAllocationsChart Component', () => {
  beforeEach(() => {
    useAssetStore.setState({ assets: mockAssets });
  });

  it('should render chart container, title, and subtitle', () => {
    render(<ActiveAllocationsChart />);

    expect(screen.getByTestId('active-allocations-chart')).toBeInTheDocument();
    expect(screen.getByText('Active Allocations by Category')).toBeInTheDocument();
    expect(screen.getByText(/Active vs available inventory per device type/i)).toBeInTheDocument();
  });

  it('should render active total badge counting allocated assets', () => {
    render(<ActiveAllocationsChart />);

    // 2 allocated assets out of 3
    expect(screen.getByText(/2 Active Devices/i)).toBeInTheDocument();
  });

  it('should render the ResponsiveContainer and chart elements', () => {
    render(<ActiveAllocationsChart />);

    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
  });

  it('should handle zero assets without errors', () => {
    useAssetStore.setState({ assets: [] });

    render(<ActiveAllocationsChart />);

    expect(screen.getByText(/0 Active Devices/i)).toBeInTheDocument();
  });
});
