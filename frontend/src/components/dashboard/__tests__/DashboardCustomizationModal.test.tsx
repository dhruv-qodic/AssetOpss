import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DashboardCustomizationModal } from '@/components/dashboard/DashboardCustomizationModal';
import { useDashboardStore } from '@/store/useDashboardStore';
import { toast } from 'sonner';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
  },
}));

describe('DashboardCustomizationModal Component', () => {
  const onCloseMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useDashboardStore.setState({
      visibleCardIds: ['total_assets', 'available_assets'],
      visibleWidgetIds: ['lifecycle_chart'],
    });
  });

  it('should not render content when isOpen is false', () => {
    render(<DashboardCustomizationModal isOpen={false} onClose={onCloseMock} />);

    expect(screen.queryByText('Customize Dashboard Layout & Widgets')).not.toBeInTheDocument();
  });

  it('should render dialog header, title, description, and sections when isOpen is true', () => {
    render(<DashboardCustomizationModal isOpen={true} onClose={onCloseMock} />);

    expect(screen.getByText('Dashboard Customizer')).toBeInTheDocument();
    expect(screen.getByText('Customize Dashboard Layout & Widgets')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Select which metrics, activity streams, and analytics charts should be visible on your dashboard.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/summary kpi cards/i)).toBeInTheDocument();
    expect(screen.getByText(/charts & activity widgets/i)).toBeInTheDocument();
  });

  it('should filter items when typing in the search input', () => {
    render(<DashboardCustomizationModal isOpen={true} onClose={onCloseMock} />);

    const searchInput = screen.getByPlaceholderText('Search metrics and charts...');
    fireEvent.change(searchInput, { target: { value: 'Available' } });

    expect(screen.getByText('Available Assets')).toBeInTheDocument();
    expect(screen.queryByText('Total Assets')).not.toBeInTheDocument();
  });

  it('should show empty search state when query matches nothing', () => {
    render(<DashboardCustomizationModal isOpen={true} onClose={onCloseMock} />);

    const searchInput = screen.getByPlaceholderText('Search metrics and charts...');
    fireEvent.change(searchInput, { target: { value: 'nonexistent-query-term' } });

    expect(screen.getByText('No items match your search')).toBeInTheDocument();
    expect(screen.getByText('Try searching for another term')).toBeInTheDocument();
  });

  it('should switch between tabs (All, KPI Cards, Charts)', () => {
    render(<DashboardCustomizationModal isOpen={true} onClose={onCloseMock} />);

    // Click KPI Cards tab
    const cardsTab = screen.getByRole('button', { name: /kpi cards/i });
    fireEvent.click(cardsTab);

    expect(screen.getByText(/summary kpi cards/i)).toBeInTheDocument();
    expect(screen.queryByText(/charts & activity widgets/i)).not.toBeInTheDocument();

    // Click Charts tab
    const widgetsTab = screen.getByRole('button', { name: /charts/i });
    fireEvent.click(widgetsTab);

    expect(screen.queryByText(/summary kpi cards/i)).not.toBeInTheDocument();
    expect(screen.getByText(/charts & activity widgets/i)).toBeInTheDocument();
  });

  it('should toggle cards and widgets when clicking on items', () => {
    const toggleCardSpy = vi.fn();
    const toggleWidgetSpy = vi.fn();
    useDashboardStore.setState({
      toggleCard: toggleCardSpy,
      toggleWidget: toggleWidgetSpy,
    });

    render(<DashboardCustomizationModal isOpen={true} onClose={onCloseMock} />);

    const cardItem = screen.getByText('Total Assets');
    fireEvent.click(cardItem);
    expect(toggleCardSpy).toHaveBeenCalledWith('total_assets');

    const widgetItem = screen.getByText('Asset Status by Category');
    fireEvent.click(widgetItem);
    expect(toggleWidgetSpy).toHaveBeenCalledWith('lifecycle_chart');
  });

  it('should handle Reset Defaults button', () => {
    const resetSpy = vi.fn();
    useDashboardStore.setState({
      resetLayoutToDefault: resetSpy,
    });

    render(<DashboardCustomizationModal isOpen={true} onClose={onCloseMock} />);

    const resetBtn = screen.getByRole('button', { name: /reset defaults/i });
    fireEvent.click(resetBtn);

    expect(resetSpy).toHaveBeenCalledTimes(1);
    expect(toast.info).toHaveBeenCalledWith('Dashboard layout reset to default');
  });

  it('should handle Show All button', () => {
    const selectAllSpy = vi.fn();
    useDashboardStore.setState({
      selectAllCardsAndWidgets: selectAllSpy,
    });

    render(<DashboardCustomizationModal isOpen={true} onClose={onCloseMock} />);

    const showAllBtn = screen.getByRole('button', { name: /show all/i });
    fireEvent.click(showAllBtn);

    expect(selectAllSpy).toHaveBeenCalledTimes(1);
  });

  it('should handle Apply & Done button and close modal', () => {
    render(<DashboardCustomizationModal isOpen={true} onClose={onCloseMock} />);

    const applyBtn = screen.getByRole('button', { name: /apply & done/i });
    fireEvent.click(applyBtn);

    expect(toast.success).toHaveBeenCalledWith('Dashboard preferences updated');
    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });
});
