import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HistoryFilterBar } from '@/components/history/HistoryFilterBar';
import { useActivityStore } from '@/store/useActivityStore';

describe('HistoryFilterBar Component', () => {
  const onTabChangeMock = vi.fn();
  const onSearchChangeMock = vi.fn();
  const onActionFilterChangeMock = vi.fn();
  const onSortOrderChangeMock = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useActivityStore.setState({
      activities: [],
      past: [],
      future: [],
    });
  });

  it('should render navigation tabs, search input, and sort controls', () => {
    render(
      <HistoryFilterBar
        activeTab="all"
        onTabChange={onTabChangeMock}
        search=""
        onSearchChange={onSearchChangeMock}
        actionFilter="all"
        onActionFilterChange={onActionFilterChangeMock}
        sortOrder="newest"
        onSortOrderChange={onSortOrderChangeMock}
      />,
    );

    expect(screen.getByTestId('history-tabs')).toBeInTheDocument();
    expect(screen.getByText('All History')).toBeInTheDocument();
    expect(screen.getByText('Asset History')).toBeInTheDocument();
    expect(screen.getByText('Employee History')).toBeInTheDocument();
    expect(screen.getByText('Allocation History')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('Search history by action, asset, employee, or actor...'),
    ).toBeInTheDocument();
    expect(screen.getByText('Newest First')).toBeInTheDocument();
  });

  it('should trigger onTabChange when clicking another category tab', () => {
    render(
      <HistoryFilterBar
        activeTab="all"
        onTabChange={onTabChangeMock}
        search=""
        onSearchChange={onSearchChangeMock}
        actionFilter="all"
        onActionFilterChange={onActionFilterChangeMock}
        sortOrder="newest"
        onSortOrderChange={onSortOrderChangeMock}
      />,
    );

    const assetTab = screen.getByRole('button', { name: /asset history/i });
    fireEvent.click(assetTab);
    expect(onTabChangeMock).toHaveBeenCalledWith('asset');
  });

  it('should handle search input change and clear search button', () => {
    const { rerender } = render(
      <HistoryFilterBar
        activeTab="all"
        onTabChange={onTabChangeMock}
        search=""
        onSearchChange={onSearchChangeMock}
        actionFilter="all"
        onActionFilterChange={onActionFilterChangeMock}
        sortOrder="newest"
        onSortOrderChange={onSortOrderChangeMock}
      />,
    );

    const searchInput = screen.getByPlaceholderText(
      'Search history by action, asset, employee, or actor...',
    );
    fireEvent.change(searchInput, { target: { value: 'MacBook' } });
    expect(onSearchChangeMock).toHaveBeenCalledWith('MacBook');

    rerender(
      <HistoryFilterBar
        activeTab="all"
        onTabChange={onTabChangeMock}
        search="MacBook"
        onSearchChange={onSearchChangeMock}
        actionFilter="all"
        onActionFilterChange={onActionFilterChangeMock}
        sortOrder="newest"
        onSortOrderChange={onSortOrderChangeMock}
      />,
    );

    const clearBtn = screen.getByLabelText('Clear search input');
    fireEvent.click(clearBtn);
    expect(onSearchChangeMock).toHaveBeenCalledWith('');
  });

  it('should toggle sort order when clicking the sort button', () => {
    render(
      <HistoryFilterBar
        activeTab="all"
        onTabChange={onTabChangeMock}
        search=""
        onSearchChange={onSearchChangeMock}
        actionFilter="all"
        onActionFilterChange={onActionFilterChangeMock}
        sortOrder="newest"
        onSortOrderChange={onSortOrderChangeMock}
      />,
    );

    const sortBtn = screen.getByRole('button', { name: /newest first/i });
    fireEvent.click(sortBtn);
    expect(onSortOrderChangeMock).toHaveBeenCalledWith('oldest');
  });

  it('should disable undo and redo buttons when no actions are available in store', () => {
    render(
      <HistoryFilterBar
        activeTab="all"
        onTabChange={onTabChangeMock}
        search=""
        onSearchChange={onSearchChangeMock}
        actionFilter="all"
        onActionFilterChange={onActionFilterChangeMock}
        sortOrder="newest"
        onSortOrderChange={onSortOrderChangeMock}
      />,
    );

    expect(screen.getByTestId('history-undo-button')).toBeDisabled();
    expect(screen.getByTestId('history-redo-button')).toBeDisabled();
  });

  it('should render warranty select filter and handle warranty filter change', () => {
    const onWarrantyFilterChangeMock = vi.fn();

    render(
      <HistoryFilterBar
        activeTab="all"
        onTabChange={onTabChangeMock}
        search=""
        onSearchChange={onSearchChangeMock}
        actionFilter="all"
        onActionFilterChange={onActionFilterChangeMock}
        warrantyFilter="all"
        onWarrantyFilterChange={onWarrantyFilterChangeMock}
        sortOrder="newest"
        onSortOrderChange={onSortOrderChangeMock}
      />,
    );

    const warrantySelect = screen.getByTestId('history-warranty-filter');
    expect(warrantySelect).toBeInTheDocument();

    fireEvent.click(warrantySelect);
    const endingOption = screen.getByRole('option', { name: /Warranty Ending/i });
    fireEvent.click(endingOption);

    expect(onWarrantyFilterChangeMock).toHaveBeenCalledWith('ending');
  });

  it('should render active warranty badge when warranty filter is active and allow clearing', () => {
    const onWarrantyFilterChangeMock = vi.fn();

    const { rerender } = render(
      <HistoryFilterBar
        activeTab="asset"
        onTabChange={onTabChangeMock}
        search=""
        onSearchChange={onSearchChangeMock}
        actionFilter="all"
        onActionFilterChange={onActionFilterChangeMock}
        warrantyFilter="ending"
        onWarrantyFilterChange={onWarrantyFilterChangeMock}
        sortOrder="newest"
        onSortOrderChange={onSortOrderChangeMock}
      />,
    );

    const badge = screen.getByTestId('active-history-warranty-badge');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent('Warranty Ending');

    const clearWarrantyBtn = screen.getByRole('button', { name: /Clear warranty filter/i });
    fireEvent.click(clearWarrantyBtn);
    expect(onWarrantyFilterChangeMock).toHaveBeenCalledWith('all');

    rerender(
      <HistoryFilterBar
        activeTab="asset"
        onTabChange={onTabChangeMock}
        search=""
        onSearchChange={onSearchChangeMock}
        actionFilter="all"
        onActionFilterChange={onActionFilterChangeMock}
        warrantyFilter="expired"
        onWarrantyFilterChange={onWarrantyFilterChangeMock}
        sortOrder="newest"
        onSortOrderChange={onSortOrderChangeMock}
      />,
    );

    expect(screen.getByTestId('active-history-warranty-badge')).toHaveTextContent(
      'Expired Warranty',
    );
  });
});
