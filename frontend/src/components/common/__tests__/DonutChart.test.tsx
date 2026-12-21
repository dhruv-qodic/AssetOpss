import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DonutChart, type DonutSegment } from '@/components/common/DonutChart';

describe('DonutChart Component', () => {
  const mockSegments: DonutSegment[] = [
    { id: 'seg-1', label: 'Allocated', percentage: 60, color: '#3b82f6' },
    { id: 'seg-2', label: 'Available', percentage: 40, color: '#10b981' },
  ];

  it('should render svg element with segment tracks', () => {
    const { container } = render(<DonutChart segments={mockSegments} />);

    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();

    const circles = container.querySelectorAll('circle');
    // 1 background track circle + 2 segment circles = 3 circles
    expect(circles.length).toBe(3);
  });

  it('should render centerPrimary and centerSecondary labels when provided', () => {
    render(
      <DonutChart segments={mockSegments} centerPrimary="150" centerSecondary="Total Items" />,
    );

    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText('Total Items')).toBeInTheDocument();
  });
});
