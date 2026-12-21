import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HistoryKpiCards } from '@/components/history/HistoryKpiCards';
import { useActivityStore } from '@/store/useActivityStore';
import type { HistoryRecord } from '@/types/activity';

const mockActivities: HistoryRecord[] = [
  {
    id: 'act-1',
    timestamp: '2023-05-10T10:00:00Z',
    category: 'asset',
    action: 'created',
    actionType: 'created',
    title: 'Asset Added',
    description: 'Added laptop',
    entityId: 'A1',
    entityName: 'MacBook',
    entityType: 'Asset',
    actor: {
      name: 'Admin',
      email: 'admin@test.com',
      role: 'IT Administrator',
      avatarInitials: 'AD',
    },
    isUnread: false,
  },
  {
    id: 'act-2',
    timestamp: '2023-05-10T11:00:00Z',
    category: 'asset',
    action: 'updated',
    actionType: 'updated',
    title: 'Asset Updated',
    description: 'Updated specs',
    entityId: 'A2',
    entityName: 'Dell XPS',
    entityType: 'Asset',
    actor: {
      name: 'Admin',
      email: 'admin@test.com',
      role: 'IT Administrator',
      avatarInitials: 'AD',
    },
    isUnread: false,
  },
  {
    id: 'act-3',
    timestamp: '2023-05-10T12:00:00Z',
    category: 'employee',
    action: 'onboarded',
    actionType: 'created',
    title: 'Employee Onboarded',
    description: 'Added employee',
    entityId: 'E1',
    entityName: 'Sarah Connor',
    entityType: 'Employee',
    actor: {
      name: 'Admin',
      email: 'admin@test.com',
      role: 'IT Administrator',
      avatarInitials: 'AD',
    },
    isUnread: false,
  },
  {
    id: 'act-4',
    timestamp: '2023-05-10T13:00:00Z',
    category: 'allocation',
    action: 'allocated',
    actionType: 'assigned',
    title: 'Asset Allocated',
    description: 'Allocated to Sarah',
    entityId: 'A1',
    entityName: 'MacBook',
    entityType: 'Asset',
    actor: {
      name: 'Admin',
      email: 'admin@test.com',
      role: 'IT Administrator',
      avatarInitials: 'AD',
    },
    isUnread: false,
  },
];

describe('HistoryKpiCards Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useActivityStore.setState({
      activities: mockActivities,
    });
  });

  it('should render all 4 history KPI cards with accurate metrics and category rates', () => {
    render(<HistoryKpiCards />);

    expect(screen.getByTestId('history-kpi-cards')).toBeInTheDocument();
    expect(screen.getByTestId('history-kpi-total')).toBeInTheDocument();
    expect(screen.getByTestId('history-kpi-asset')).toBeInTheDocument();
    expect(screen.getByTestId('history-kpi-employee')).toBeInTheDocument();
    expect(screen.getByTestId('history-kpi-allocation')).toBeInTheDocument();

    // Total: 4, Asset: 2 (50.0%), Employee: 1 (25.0%), Allocation: 1 (25.0%)
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getAllByText('1').length).toBeGreaterThanOrEqual(2);

    expect(screen.getByText('50.0% of total logs')).toBeInTheDocument();
    expect(screen.getAllByText('25.0% of total logs').length).toBe(2);
  });

  it('should handle empty activities gracefully with 0 counts and rates', () => {
    useActivityStore.setState({ activities: [] });

    render(<HistoryKpiCards />);

    expect(screen.getAllByText('0').length).toBeGreaterThanOrEqual(4);
    expect(screen.getAllByText('0.0% of total logs').length).toBe(3);
  });
});
