import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorState } from '@/components/common/ErrorState';

describe('ErrorState Component', () => {
  it('should render default title and message', () => {
    render(<ErrorState />);

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(
      screen.getByText('An error occurred while fetching the requested data. Please try again.'),
    ).toBeInTheDocument();
  });

  it('should render custom title and message', () => {
    render(
      <ErrorState
        title="Failed to Load Assets"
        message="Network timeout occurred. Please verify your connection."
      />,
    );

    expect(screen.getByText('Failed to Load Assets')).toBeInTheDocument();
    expect(
      screen.getByText('Network timeout occurred. Please verify your connection.'),
    ).toBeInTheDocument();
  });

  it('should render and trigger retry button when onRetry is provided', () => {
    const onRetryMock = vi.fn();
    render(<ErrorState onRetry={onRetryMock} />);

    const retryBtn = screen.getByRole('button', { name: /try again/i });
    expect(retryBtn).toBeInTheDocument();
    fireEvent.click(retryBtn);
    expect(onRetryMock).toHaveBeenCalledTimes(1);
  });
});
