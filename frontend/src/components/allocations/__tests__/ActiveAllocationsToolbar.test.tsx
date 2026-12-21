import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ActiveAllocationsToolbar } from '@/components/allocations/ActiveAllocationsToolbar';

describe('ActiveAllocationsToolbar Component', () => {
  const defaultProps = {
    search: '',
    onSearchChange: vi.fn(),
    viewMode: 'list' as const,
    onViewModeChange: vi.fn(),
    totalCount: 5,
  };

  it('should render search input and results count', () => {
    render(<ActiveAllocationsToolbar {...defaultProps} />);

    expect(
      screen.getByPlaceholderText(/search by asset, employee, or department\.\.\./i),
    ).toBeInTheDocument();
    expect(screen.getByText('5 allocations')).toBeInTheDocument();
  });

  it('should render singular allocation text when totalCount is 1', () => {
    render(<ActiveAllocationsToolbar {...defaultProps} totalCount={1} />);

    expect(screen.getByText('1 allocation')).toBeInTheDocument();
  });

  it('should call onSearchChange when typing in the search box', () => {
    const onSearchChange = vi.fn();
    render(<ActiveAllocationsToolbar {...defaultProps} onSearchChange={onSearchChange} />);

    const input = screen.getByPlaceholderText(/search by asset, employee, or department\.\.\./i);
    fireEvent.change(input, { target: { value: 'MacBook' } });

    expect(onSearchChange).toHaveBeenCalledWith('MacBook');
  });

  it('should show clear button when search is non-empty and clear search on click', () => {
    const onSearchChange = vi.fn();
    render(
      <ActiveAllocationsToolbar {...defaultProps} search="Dell" onSearchChange={onSearchChange} />,
    );

    const clearBtn = screen.getByRole('button', { name: /clear search/i });
    expect(clearBtn).toBeInTheDocument();

    fireEvent.click(clearBtn);
    expect(onSearchChange).toHaveBeenCalledWith('');
  });

  it('should allow switching between list and card views', () => {
    const onViewModeChange = vi.fn();
    render(
      <ActiveAllocationsToolbar
        {...defaultProps}
        viewMode="list"
        onViewModeChange={onViewModeChange}
      />,
    );

    const cardViewBtn = screen.getByRole('button', { name: /card view/i });
    fireEvent.click(cardViewBtn);

    expect(onViewModeChange).toHaveBeenCalledWith('card');

    const listViewBtn = screen.getByRole('button', { name: /list view/i });
    fireEvent.click(listViewBtn);

    expect(onViewModeChange).toHaveBeenCalledWith('list');
  });
});
