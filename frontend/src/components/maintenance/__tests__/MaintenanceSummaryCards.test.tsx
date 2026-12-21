import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MaintenanceSummaryCards } from '@/components/maintenance/MaintenanceSummaryCards';

describe('MaintenanceSummaryCards Component', () => {
  const mockCounts = {
    open: 4,
    inProgress: 2,
    overdue: 1,
    completed: 7,
    total: 14,
  };

  it('should render all 4 summary cards with correct metric values', () => {
    render(<MaintenanceSummaryCards counts={mockCounts} />);

    expect(screen.getByText('Open Tickets')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();

    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();

    expect(screen.getByText('Overdue Tickets')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();

    expect(screen.getByText('Completed Tickets')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('should trigger onStatusClick when a summary card is clicked', () => {
    const handleClick = vi.fn();
    render(<MaintenanceSummaryCards counts={mockCounts} onStatusClick={handleClick} />);

    const openCard = screen.getByTestId('stat-card-open');
    fireEvent.click(openCard);

    expect(handleClick).toHaveBeenCalledWith('Open');
  });

  it('should toggle to All when clicking already active status card', () => {
    const handleClick = vi.fn();
    render(
      <MaintenanceSummaryCards
        counts={mockCounts}
        activeStatusFilter="Open"
        onStatusClick={handleClick}
      />,
    );

    const openCard = screen.getByTestId('stat-card-open');
    fireEvent.click(openCard);

    expect(handleClick).toHaveBeenCalledWith('All');
  });
});
