import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LoadingState } from '@/components/common/LoadingState';

describe('LoadingState Component', () => {
  it('should render default title and description with status role', () => {
    render(<LoadingState />);

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Loading data...')).toBeInTheDocument();
    expect(
      screen.getByText('Please wait while we retrieve the latest information.'),
    ).toBeInTheDocument();
  });

  it('should render custom title and description and handle different size variants', () => {
    const { container } = render(
      <LoadingState
        title="Loading Inventory"
        description="Fetching assigned hardware devices..."
        size="lg"
      />,
    );

    expect(screen.getByText('Loading Inventory')).toBeInTheDocument();
    expect(screen.getByText('Fetching assigned hardware devices...')).toBeInTheDocument();
    expect(container.firstChild).toHaveClass('min-h-[360px]');
  });
});
