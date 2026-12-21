import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { UndoConfirmModal } from '@/components/history/UndoConfirmModal';
import type { HistoryRecord } from '@/types/activity';

const mockActionRecord: HistoryRecord = {
  id: 'ACT-2002',
  timestamp: '2023-05-10T10:00:00Z',
  category: 'allocation',
  action: 'allocated',
  actionType: 'allocation_assigned',
  title: 'Hardware Allocated',
  description: 'Allocated Dell XPS to Sarah Connor',
  entityId: 'AST-202',
  entityName: 'Dell XPS 15',
  entityType: 'Asset',
  actor: {
    name: 'John Doe',
    email: 'john@assetops.com',
    role: 'IT Administrator',
    avatarInitials: 'JD',
  },
  isUnread: false,
};

describe('UndoConfirmModal Component', () => {
  const onCloseMock = vi.fn();
  const onConfirmMock = vi.fn();

  it('should return null when actionRecord is null', () => {
    const { container } = render(
      <UndoConfirmModal
        isOpen={true}
        onClose={onCloseMock}
        onConfirm={onConfirmMock}
        actionRecord={null}
      />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('should render dialog content, target action title, description, and entity details', () => {
    render(
      <UndoConfirmModal
        isOpen={true}
        onClose={onCloseMock}
        onConfirm={onConfirmMock}
        actionRecord={mockActionRecord}
      />,
    );

    expect(screen.getByTestId('undo-confirm-modal')).toBeInTheDocument();
    expect(screen.getByText('Undo History Action')).toBeInTheDocument();
    expect(screen.getByText('Hardware Allocated')).toBeInTheDocument();
    expect(screen.getByText('Allocated Dell XPS to Sarah Connor')).toBeInTheDocument();
    expect(screen.getByText('Dell XPS 15')).toBeInTheDocument();
    expect(screen.getByText(/John Doe/)).toBeInTheDocument();
  });

  it('should call onClose when cancel button is clicked', () => {
    render(
      <UndoConfirmModal
        isOpen={true}
        onClose={onCloseMock}
        onConfirm={onConfirmMock}
        actionRecord={mockActionRecord}
      />,
    );

    const cancelBtn = screen.getByTestId('undo-confirm-cancel');
    fireEvent.click(cancelBtn);
    expect(onCloseMock).toHaveBeenCalledTimes(1);
  });

  it('should call onConfirm when confirm button is clicked', () => {
    render(
      <UndoConfirmModal
        isOpen={true}
        onClose={onCloseMock}
        onConfirm={onConfirmMock}
        actionRecord={mockActionRecord}
      />,
    );

    const confirmBtn = screen.getByTestId('undo-confirm-submit');
    fireEvent.click(confirmBtn);
    expect(onConfirmMock).toHaveBeenCalledTimes(1);
  });
});
