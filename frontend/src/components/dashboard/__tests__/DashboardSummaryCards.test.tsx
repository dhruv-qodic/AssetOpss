import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DashboardSummaryCards } from '@/components/dashboard/DashboardSummaryCards';
import { useAssetStore } from '@/store/useAssetStore';
import { useDashboardStore } from '@/store/useDashboardStore';
import { DASHBOARD_SUMMARY_CARD_IDS } from '@/components/dashboard/constants/DashboardSummaryCards.constants';
import type { Asset } from '@/types/asset';

const mockAssets: Asset[] = [
  {
    id: 'ast-1',
    assetId: 'AST-101',
    name: 'MacBook Pro 16',
    category: 'Laptop',
    status: 'Allocated',
    location: 'Headquarters',
    purchaseDate: '2023-01-01',
    purchaseCost: 2500,
    serialNumber: 'SN-001',
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: '2023-01-01T00:00:00Z',
  },
  {
    id: 'ast-2',
    assetId: 'AST-102',
    name: 'Dell XPS 15',
    category: 'Laptop',
    status: 'Available',
    location: 'Headquarters',
    purchaseDate: '2023-02-01',
    purchaseCost: 2000,
    serialNumber: 'SN-002',
    createdAt: '2023-02-01T00:00:00Z',
    updatedAt: '2023-02-01T00:00:00Z',
  },
  {
    id: 'ast-3',
    assetId: 'AST-103',
    name: 'Dell Precision Monitor',
    category: 'Monitor',
    status: 'Maintenance',
    location: 'Remote',
    purchaseDate: '2023-03-01',
    purchaseCost: 500,
    serialNumber: 'SN-003',
    createdAt: '2023-03-01T00:00:00Z',
    updatedAt: '2023-03-01T00:00:00Z',
  },
  {
    id: 'ast-4',
    assetId: 'AST-104',
    name: 'Apple Studio Display',
    category: 'Monitor',
    status: 'Available',
    location: 'Headquarters',
    purchaseDate: '2023-04-01',
    purchaseCost: 1500,
    serialNumber: 'SN-004',
    createdAt: '2023-04-01T00:00:00Z',
    updatedAt: '2023-04-01T00:00:00Z',
  },
];

describe('DashboardSummaryCards Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAssetStore.setState({
      assets: mockAssets,
      isLoading: false,
      error: null,
    });
    useDashboardStore.setState({
      selectedLocation: 'All',
      visibleCardIds: [
        DASHBOARD_SUMMARY_CARD_IDS.TOTAL_ASSETS,
        DASHBOARD_SUMMARY_CARD_IDS.AVAILABLE_ASSETS,
        DASHBOARD_SUMMARY_CARD_IDS.ASSIGNED_ASSETS,
        DASHBOARD_SUMMARY_CARD_IDS.MAINTENANCE_ASSETS,
        DASHBOARD_SUMMARY_CARD_IDS.TOTAL_ASSET_VALUE,
      ],
    });
  });

  it('should render all 5 summary KPI cards with accurate metrics when location is All', () => {
    render(<DashboardSummaryCards />);

    // Total: 4 assets, 2 Available (50%), 1 Allocated (25%), 1 Maintenance (25%), Total value: $6,500
    expect(screen.getByText('Total Assets')).toBeInTheDocument();
    expect(screen.getByText('Available Assets')).toBeInTheDocument();
    expect(screen.getByText('Assigned Assets')).toBeInTheDocument();
    expect(screen.getByText('In Maintenance')).toBeInTheDocument();
    expect(screen.getByText('Total Asset Value')).toBeInTheDocument();

    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getAllByText('1').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('$6,500')).toBeInTheDocument();

    expect(screen.getByText('Active Fleet')).toBeInTheDocument();
    expect(screen.getByText('50% available')).toBeInTheDocument();
    expect(screen.getByText('25% deployed')).toBeInTheDocument();
    expect(screen.getByText('25% servicing')).toBeInTheDocument();
    expect(screen.getByText('Across all branches & offices')).toBeInTheDocument();
  });

  it('should filter summary metrics by selected location', () => {
    useDashboardStore.setState({
      selectedLocation: 'Headquarters',
    });

    render(<DashboardSummaryCards />);

    // Headquarters has 3 assets: 2 Available ($1500 + $2000), 1 Allocated ($2500) -> sum $6000
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('$6,000')).toBeInTheDocument();
    expect(screen.getByText('Located in Headquarters')).toBeInTheDocument();
  });

  it('should render only visible cards based on visibleCardIds store state', () => {
    useDashboardStore.setState({
      visibleCardIds: [
        DASHBOARD_SUMMARY_CARD_IDS.TOTAL_ASSETS,
        DASHBOARD_SUMMARY_CARD_IDS.AVAILABLE_ASSETS,
      ],
    });

    render(<DashboardSummaryCards />);

    expect(screen.getByText('Total Assets')).toBeInTheDocument();
    expect(screen.getByText('Available Assets')).toBeInTheDocument();
    expect(screen.queryByText('Assigned Assets')).not.toBeInTheDocument();
    expect(screen.queryByText('In Maintenance')).not.toBeInTheDocument();
    expect(screen.queryByText('Total Asset Value')).not.toBeInTheDocument();
  });

  it('should return null when visibleCardIds is empty', () => {
    useDashboardStore.setState({
      visibleCardIds: [],
    });

    const { container } = render(<DashboardSummaryCards />);
    expect(container.firstChild).toBeNull();
  });

  it('should handle zero assets gracefully without NaN or errors', () => {
    useAssetStore.setState({
      assets: [],
    });

    render(<DashboardSummaryCards />);

    expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(4);
    expect(screen.getByText('0% available')).toBeInTheDocument();
    expect(screen.getByText('0% deployed')).toBeInTheDocument();
    expect(screen.getByText('0% servicing')).toBeInTheDocument();
    expect(screen.getByText('$0')).toBeInTheDocument();
  });
});
