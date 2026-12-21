import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EmptyState } from '@/components/common/EmptyState';
import { Search } from 'lucide-react';

describe('EmptyState Component', () => {
  it('should render default title when no title is provided', () => {
    render(<EmptyState />);
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
  });

  it('should render custom title, description, and custom icon', () => {
    render(
      <EmptyState
        icon={Search}
        title="No Results Found"
        description="Try adjusting your search criteria."
      />,
    );

    expect(screen.getByText('No Results Found')).toBeInTheDocument();
    expect(screen.getByText('Try adjusting your search criteria.')).toBeInTheDocument();
  });

  it('should render and handle primary and secondary action buttons', () => {
    const onActionMock = vi.fn();
    const onSecondaryActionMock = vi.fn();

    render(
      <EmptyState
        title="Empty List"
        actionLabel="Create Item"
        onAction={onActionMock}
        secondaryActionLabel="Clear Filter"
        onSecondaryAction={onSecondaryActionMock}
      />,
    );

    const primaryBtn = screen.getByRole('button', { name: 'Create Item' });
    fireEvent.click(primaryBtn);
    expect(onActionMock).toHaveBeenCalledTimes(1);
    expect(onActionMock).toHaveBeenCalledWith();

    const secondaryBtn = screen.getByRole('button', { name: 'Clear Filter' });
    fireEvent.click(secondaryBtn);
    expect(onSecondaryActionMock).toHaveBeenCalledTimes(1);
    expect(onSecondaryActionMock).toHaveBeenCalledWith();
  });
});
