import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AssetAllocationKpiCards } from '@/components/allocations/AssetAllocationKpiCards';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';

describe('AssetAllocationKpiCards Component', () => {
  beforeEach(() => {
    useAssetStore.setState({ assets: [] });
    useEmployeeStore.setState({ employees: [] });
  });

  it('should render asset allocation KPI card with asset-allocation-kpi-card test-id', () => {
    render(<AssetAllocationKpiCards />);

    expect(screen.getByTestId('asset-allocation-kpi-card')).toBeInTheDocument();
    expect(screen.getByText('Active Assets')).toBeInTheDocument();
    expect(screen.getByText('Active Deployments')).toBeInTheDocument();
  });

  it('should accept and pass className prop to underlying card', () => {
    render(<AssetAllocationKpiCards className="asset-card-wrapper" />);

    expect(screen.getByTestId('asset-allocation-kpi-card')).toHaveClass('asset-card-wrapper');
  });
});
