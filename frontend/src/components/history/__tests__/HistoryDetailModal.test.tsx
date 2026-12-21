import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { HistoryDetailModal } from '@/components/history/HistoryDetailModal';
import type { HistoryRecord } from '@/types/activity';

const mockRecord: HistoryRecord = {
  id: 'ACT-1001',
  timestamp: '2023-05-10T10:00:00Z',
  category: 'asset',
  action: 'created',
  actionType: 'created',
  title: 'New MacBook Pro Added',
  description: 'Added MacBook Pro 16 to inventory',
  entityId: 'AST-101',
  entityName: 'MacBook Pro 16',
  entityType: 'Asset',
  actor: {
    name: 'Admin User',
    email: 'admin@assetops.com',
    role: 'IT Administrator',
    avatarInitials: 'AU',
  },
  department: 'IT',
  location: 'Headquarters',
  metadata: {
    'Serial Number': 'SN-001',
    'Purchase Cost': '$2,500',
  },
  isUnread: true,
};

describe('HistoryDetailModal Component', () => {
  const onCloseMock = vi.fn();

  it('should return null when record is null', () => {
    const { container } = render(
      <HistoryDetailModal record={null} isOpen={true} onClose={onCloseMock} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('should not render modal dialog content when isOpen is false', () => {
    render(<HistoryDetailModal record={mockRecord} isOpen={false} onClose={onCloseMock} />);
    expect(screen.queryByText('New MacBook Pro Added')).not.toBeInTheDocument();
  });

  it('should render audit details, entity info, actor, and metadata when isOpen is true', () => {
    render(<HistoryDetailModal record={mockRecord} isOpen={true} onClose={onCloseMock} />);

    expect(screen.getByText('ACT-1001')).toBeInTheDocument();
    expect(screen.getByText('New MacBook Pro Added')).toBeInTheDocument();
    expect(screen.getByText('Added MacBook Pro 16 to inventory')).toBeInTheDocument();
    expect(screen.getByText('MacBook Pro 16')).toBeInTheDocument();
    expect(screen.getByText('AST-101')).toBeInTheDocument();
    expect(screen.getByText('Admin User')).toBeInTheDocument();
    expect(screen.getByText(/admin@assetops.com/)).toBeInTheDocument();
    expect(screen.getByText('Serial Number:')).toBeInTheDocument();
    expect(screen.getByText('SN-001')).toBeInTheDocument();
  });

  it('should trigger onClose when close button is clicked', () => {
    render(<HistoryDetailModal record={mockRecord} isOpen={true} onClose={onCloseMock} />);

    const closeBtn = screen.getByRole('button', { name: /close/i });
    fireEvent.click(closeBtn);
    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });
});
