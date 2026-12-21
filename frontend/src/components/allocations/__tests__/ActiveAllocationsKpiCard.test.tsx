import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ActiveAllocationsKpiCard } from '@/components/allocations/ActiveAllocationsKpiCard';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';

describe('ActiveAllocationsKpiCard Component', () => {
  beforeEach(() => {
    useAssetStore.setState({ assets: [] });
    useEmployeeStore.setState({ employees: [] });
  });

  it('should render active allocations KPI card with default test-id', () => {
    render(<ActiveAllocationsKpiCard />);

    expect(screen.getByTestId('active-allocations-kpi-card')).toBeInTheDocument();
    expect(screen.getByText('Active Assets')).toBeInTheDocument();
    expect(screen.getByText('Active Deployments')).toBeInTheDocument();
  });

  it('should apply optional className prop to root element', () => {
    render(<ActiveAllocationsKpiCard className="custom-test-class" />);

    const card = screen.getByTestId('active-allocations-kpi-card');
    expect(card).toHaveClass('custom-test-class');
  });
});
