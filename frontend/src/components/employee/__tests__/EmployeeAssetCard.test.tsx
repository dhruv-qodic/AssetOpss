import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EmployeeAssetCard } from '@/components/employee/EmployeeAssetCard';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import type { Asset } from '@/types/asset';
import { formatDate } from '@/utils/date';

const baseAsset: Asset = {
  id: 'ast_test_card',
  assetId: 'A1001',
  name: 'MacBook Pro 16',
  model: 'M3 Max 36GB',
  category: 'Laptop',
  status: 'Allocated',
  location: 'Headquarters',
  purchaseCost: 3499,
  assignedTo: {
    id: 'emp_001',
    name: 'Jane Doe',
    email: 'jane@company.com',
    department: 'Design',
    assignedDate: '2024-01-15',
  },
  serialNumber: 'C02G1234MD6R',
  purchaseDate: '2024-01-10',
  warrantyExpiry: '2030-01-10',
  specifications: {
    Processor: 'Apple M3 Max',
    Memory: '36GB Unified',
    Storage: '1TB SSD',
  },
  createdAt: '2024-01-10T00:00:00Z',
  updatedAt: '2024-01-15T00:00:00Z',
};

describe('EmployeeAssetCard Component', () => {
  const mockOnViewDetails = vi.fn();
  const mockOnReturnAsset = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useEmployeePortalStore.setState({
      requests: [],
      isRequestModalOpen: false,
      selectedAssetForRequest: null,
      requestWorkflowMode: 'NEW_ASSET',
    });
  });

  it('renders asset basic information correctly', () => {
    render(
      <EmployeeAssetCard
        asset={baseAsset}
        onViewDetails={mockOnViewDetails}
        onReturnAsset={mockOnReturnAsset}
      />,
    );

    expect(screen.getByText('MacBook Pro 16')).toBeInTheDocument();
    expect(screen.getByText('M3 Max 36GB')).toBeInTheDocument();
    expect(screen.getByText('A1001')).toBeInTheDocument();
    expect(screen.getByText('In Use')).toBeInTheDocument();
    expect(screen.getByText('C02G1234MD6R')).toBeInTheDocument();
  });

  it('displays warranty date in green when warranty is active / in the future', () => {
    const activeAsset: Asset = {
      ...baseAsset,
      warrantyExpiry: '2035-12-31',
    };

    render(
      <EmployeeAssetCard
        asset={activeAsset}
        onViewDetails={mockOnViewDetails}
        onReturnAsset={mockOnReturnAsset}
      />,
    );

    const formattedDate = formatDate('2035-12-31');
    const dateElement = screen.getByText(formattedDate);
    expect(dateElement).toBeInTheDocument();
    expect(dateElement).toHaveClass('text-emerald-600');
    expect(dateElement).not.toHaveClass('text-red-600');
  });

  it('highlights warranty date in red when warranty date has already expired', () => {
    const expiredAsset: Asset = {
      ...baseAsset,
      warrantyExpiry: '2020-01-15',
    };

    render(
      <EmployeeAssetCard
        asset={expiredAsset}
        onViewDetails={mockOnViewDetails}
        onReturnAsset={mockOnReturnAsset}
      />,
    );

    const formattedDate = formatDate('2020-01-15');
    const dateElement = screen.getByText(formattedDate);
    expect(dateElement).toBeInTheDocument();
    expect(dateElement).toHaveClass('text-red-600');
    expect(dateElement).not.toHaveClass('text-emerald-600');
  });

  it('displays "Standard" in green when asset has no warranty expiry specified', () => {
    const noWarrantyAsset: Asset = {
      ...baseAsset,
      warrantyExpiry: undefined,
    };

    render(
      <EmployeeAssetCard
        asset={noWarrantyAsset}
        onViewDetails={mockOnViewDetails}
        onReturnAsset={mockOnReturnAsset}
      />,
    );

    const standardElement = screen.getByText('Standard');
    expect(standardElement).toBeInTheDocument();
    expect(standardElement).toHaveClass('text-emerald-600');
    expect(standardElement).not.toHaveClass('text-red-600');
  });

  it('triggers onViewDetails callback when Details button is clicked', () => {
    render(
      <EmployeeAssetCard
        asset={baseAsset}
        onViewDetails={mockOnViewDetails}
        onReturnAsset={mockOnReturnAsset}
      />,
    );

    const detailsButton = screen.getByRole('button', { name: /Details/i });
    fireEvent.click(detailsButton);
    expect(mockOnViewDetails).toHaveBeenCalledWith(baseAsset);
  });

  it('triggers onReturnAsset callback when Return button is clicked', () => {
    render(
      <EmployeeAssetCard
        asset={baseAsset}
        onViewDetails={mockOnViewDetails}
        onReturnAsset={mockOnReturnAsset}
      />,
    );

    const returnButton = screen.getByRole('button', { name: /Return/i });
    fireEvent.click(returnButton);
    expect(mockOnReturnAsset).toHaveBeenCalledWith(baseAsset);
  });

  it('opens report issue modal when Report button is clicked', () => {
    render(
      <EmployeeAssetCard
        asset={baseAsset}
        onViewDetails={mockOnViewDetails}
        onReturnAsset={mockOnReturnAsset}
      />,
    );

    const reportButton = screen.getByRole('button', { name: /Report/i });
    fireEvent.click(reportButton);

    const store = useEmployeePortalStore.getState();
    expect(store.isRequestModalOpen).toBe(true);
    expect(store.requestWorkflowMode).toBe('REPORT_ISSUE');
    expect(store.selectedAssetForRequest).toEqual({
      id: baseAsset.id,
      name: `${baseAsset.name} (${baseAsset.assetId})`,
    });
  });
});
