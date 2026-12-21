import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { useDashboardStore } from '@/store/useDashboardStore';

describe('DashboardHeader Component', () => {
  beforeEach(() => {
    useDashboardStore.setState({
      timeRange: 'Last 30 Days',
      selectedLocation: 'All',
      isCustomizationOpen: false,
    });
  });

  it('should render header title and description', () => {
    render(<DashboardHeader />);

    expect(screen.getByText('AssetOps Dashboard')).toBeInTheDocument();
    expect(screen.getByText('AssetOps Overview')).toBeInTheDocument();
  });

  it('should render Time Range filter and Location filter selects', () => {
    render(<DashboardHeader />);

    expect(screen.getByText('Last 30 Days')).toBeInTheDocument();
    expect(screen.getByText('All Locations')).toBeInTheDocument();
  });

  it('should trigger openCustomization when Customize button is clicked', () => {
    const openCustomizationSpy = vi.fn();
    useDashboardStore.setState({ openCustomization: openCustomizationSpy });

    render(<DashboardHeader />);

    const customizeBtn = screen.getByRole('button', { name: /customize/i });
    fireEvent.click(customizeBtn);

    expect(openCustomizationSpy).toHaveBeenCalledTimes(1);
  });
});
