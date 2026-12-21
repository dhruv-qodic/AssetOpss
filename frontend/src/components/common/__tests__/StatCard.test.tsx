import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { StatCard } from '@/components/common/StatCard';
import { Package } from 'lucide-react';

describe('StatCard Component', () => {
  it('should render title, value, badge, and description', () => {
    render(
      <StatCard
        title="Total Assets"
        value={1250}
        badge="+12% this month"
        description="Active registered devices"
        icon={Package}
        data-testid="stat-card"
      />,
    );

    expect(screen.getByTestId('stat-card')).toBeInTheDocument();
    expect(screen.getByText('Total Assets')).toBeInTheDocument();
    expect(screen.getByText('1,250')).toBeInTheDocument();
    expect(screen.getByText('+12% this month')).toBeInTheDocument();
    expect(screen.getByText('Active registered devices')).toBeInTheDocument();
  });

  it('should handle onClick callback when card is clicked', () => {
    const onClickMock = vi.fn();
    render(
      <StatCard
        title="Total Assets"
        value={100}
        icon={Package}
        onClick={onClickMock}
        data-testid="clickable-stat-card"
      />,
    );

    const card = screen.getByTestId('clickable-stat-card');
    fireEvent.click(card);
    expect(onClickMock).toHaveBeenCalledTimes(1);
  });
});
