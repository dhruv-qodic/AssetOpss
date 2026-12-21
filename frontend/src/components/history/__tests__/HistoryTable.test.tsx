import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HistoryTable } from '@/components/history/HistoryTable';
import type { HistoryRecord } from '@/types/activity';

const mockRecords: HistoryRecord[] = [
  {
    id: 'LOG-1001',
    timestamp: '2023-05-10T10:00:00Z',
    category: 'asset',
    action: 'created',
    actionType: 'created',
    title: 'Asset Added',
    description: 'New MacBook registered',
    entityId: 'AST-101',
    entityName: 'MacBook Pro 16',
    entityType: 'Asset',
    department: 'IT',
    actor: {
      name: 'Sarah Connor',
      email: 'sarah@assetops.com',
      role: 'IT Administrator',
      avatarInitials: 'SC',
    },
    isUnread: true,
  },
];

describe('HistoryTable Component', () => {
  const onClearFiltersMock = vi.fn();

  it('should render table headers and record rows when records are present', () => {
    render(<HistoryTable records={mockRecords} onClearFilters={onClearFiltersMock} />);

    expect(screen.getByTestId('history-table-container')).toBeInTheDocument();
    expect(screen.getByText('Log ID')).toBeInTheDocument();
    expect(screen.getByText('Action & Event')).toBeInTheDocument();
    expect(screen.getByText('Target Entity')).toBeInTheDocument();
    expect(screen.getByText('Department')).toBeInTheDocument();
    expect(screen.getByText('Executed By')).toBeInTheDocument();

    expect(screen.getByText('LOG-1001')).toBeInTheDocument();
    expect(screen.getByText('Asset Added')).toBeInTheDocument();
    expect(screen.getByText('MacBook Pro 16')).toBeInTheDocument();
    expect(screen.getByText('Sarah Connor')).toBeInTheDocument();
  });

  it('should open detail modal when a record row is clicked', () => {
    render(<HistoryTable records={mockRecords} onClearFilters={onClearFiltersMock} />);

    const row = screen.getByText('Asset Added');
    fireEvent.click(row);

    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
    expect(screen.getAllByText('New MacBook registered').length).toBeGreaterThanOrEqual(2);
  });

  it('should render Log ID as a clickable button that opens the detail modal', () => {
    render(<HistoryTable records={mockRecords} onClearFilters={onClearFiltersMock} />);

    const logIdBtn = screen.getByTestId('history-log-id-LOG-1001');
    expect(logIdBtn).toBeInTheDocument();
    expect(logIdBtn).toHaveClass('font-mono');

    fireEvent.click(logIdBtn);

    expect(screen.getByRole('button', { name: /close/i })).toBeInTheDocument();
    expect(screen.getAllByText('LOG-1001').length).toBeGreaterThanOrEqual(2);
  });

  it('should render Target Entity ID as a clickable button', () => {
    render(<HistoryTable records={mockRecords} onClearFilters={onClearFiltersMock} />);

    const entityIdBtn = screen.getByRole('button', { name: 'AST-101' });
    expect(entityIdBtn).toBeInTheDocument();
    expect(entityIdBtn).toHaveClass('font-mono');
    fireEvent.click(entityIdBtn);
  });

  it('should render empty state when records array is empty and allow clearing filters', () => {
    render(<HistoryTable records={[]} onClearFilters={onClearFiltersMock} />);

    expect(screen.getByText('No history found')).toBeInTheDocument();
    const clearBtn = screen.getByRole('button', { name: /clear filters/i });
    fireEvent.click(clearBtn);
    expect(onClearFiltersMock).toHaveBeenCalledTimes(1);
  });
});
