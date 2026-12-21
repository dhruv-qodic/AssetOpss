import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AssetFilterDropdown } from '@/components/assets/AssetFilterDropdown';
import { useAssetFilterStore, INITIAL_ASSET_FILTER_STATE } from '@/store/useAssetFilterStore';
import {
  useActiveAllocationFilterStore,
  INITIAL_ACTIVE_ALLOCATION_FILTER_STATE,
} from '@/store/useActiveAllocationFilterStore';
import { useAssetFilterPresetStore } from '@/store/useAssetFilterPresetStore';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

describe('AssetFilterDropdown Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAssetFilterStore.setState({
      ...INITIAL_ASSET_FILTER_STATE,
    });
    useActiveAllocationFilterStore.setState({
      ...INITIAL_ACTIVE_ALLOCATION_FILTER_STATE,
    });
    useAssetFilterPresetStore.setState({
      presets: [],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render Filter button and toggle dropdown popup on click', () => {
    render(<AssetFilterDropdown />);

    const filterButton = screen.getByRole('button', { name: /Filter/i });
    expect(filterButton).toBeInTheDocument();

    // Click to open popup
    fireEvent.click(filterButton);

    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Category/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Status/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Department/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Cost Range/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Warranty/i })).toBeInTheDocument();
  });

  it('should switch to Warranty tab and allow selecting warranty filter options', () => {
    render(<AssetFilterDropdown />);

    fireEvent.click(screen.getByRole('button', { name: /Filter/i }));

    const warrantyTab = screen.getByRole('button', { name: /Warranty/i });
    fireEvent.click(warrantyTab);

    expect(screen.getByText('Warranty Expiry')).toBeInTheDocument();
    expect(screen.getByText('Expiring in 30 Days')).toBeInTheDocument();
    expect(screen.getByText('Expiring in 60 Days')).toBeInTheDocument();
    expect(screen.getByText('Expiring in 90 Days')).toBeInTheDocument();
    expect(screen.getAllByText('Expired').length).toBeGreaterThan(0);

    // Select 30-day filter
    const option30 = screen.getByLabelText('Expiring in 30 Days');
    fireEvent.click(option30);
    expect(useAssetFilterStore.getState().warrantyFilter).toBe('30-days');

    // Select 60-day filter
    const option60 = screen.getByLabelText('Expiring in 60 Days');
    fireEvent.click(option60);
    expect(useAssetFilterStore.getState().warrantyFilter).toBe('60-days');

    // Select Expired filter
    const optionExpired = screen.getByLabelText('Expired');
    fireEvent.click(optionExpired);
    expect(useAssetFilterStore.getState().warrantyFilter).toBe('expired');

    // Clear warranty filter via Clear button
    const clearBtn = screen.getByRole('button', { name: 'Clear' });
    fireEvent.click(clearBtn);
    expect(useAssetFilterStore.getState().warrantyFilter).toBeNull();
  });

  it('should reset all filters when Reset button is clicked', () => {
    useAssetFilterStore.setState({
      selectedCategories: ['Laptop', 'Mobile'],
      selectedStatuses: ['Available'],
      costRange: { min: 200, max: null },
      warrantyFilter: '30-days',
    });

    render(<AssetFilterDropdown />);

    fireEvent.click(screen.getByRole('button', { name: /Filter/i }));

    const resetBtn = screen.getByRole('button', { name: 'Reset all filters' });
    fireEvent.click(resetBtn);

    expect(useAssetFilterStore.getState().selectedCategories).toEqual([]);
    expect(useAssetFilterStore.getState().selectedStatuses).toEqual([]);
    expect(useAssetFilterStore.getState().costRange).toEqual({ min: null, max: null });
    expect(useAssetFilterStore.getState().warrantyFilter).toBeNull();
  });

  it('should allow selecting department filters', () => {
    render(<AssetFilterDropdown />);

    fireEvent.click(screen.getByRole('button', { name: /Filter/i }));

    const deptTab = screen.getByRole('button', { name: /Department/i });
    fireEvent.click(deptTab);

    expect(screen.getByText('IT')).toBeInTheDocument();
    const itCheckbox = screen.getByLabelText('IT');
    fireEvent.click(itCheckbox);

    expect(useAssetFilterStore.getState().selectedDepartments).toContain('IT');
  });

  it('should support allocations mode and update ActiveAllocationFilterStore', () => {
    render(<AssetFilterDropdown mode="allocations" />);

    fireEvent.click(screen.getByRole('button', { name: /Filter/i }));

    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Location$/i })).toBeInTheDocument();

    const laptopCheckbox = screen.getByLabelText('Laptop');
    fireEvent.click(laptopCheckbox);

    expect(useActiveAllocationFilterStore.getState().selectedCategories).toContain('Laptop');

    const locTab = screen.getByRole('button', { name: /^Location$/i });
    fireEvent.click(locTab);

    const nyCheckbox = screen.getByLabelText('New York Office');
    fireEvent.click(nyCheckbox);
    expect(useActiveAllocationFilterStore.getState().selectedLocations).toContain(
      'New York Office',
    );
  });
});
