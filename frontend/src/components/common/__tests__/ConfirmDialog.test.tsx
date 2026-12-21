import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';

describe('ConfirmDialog Component', () => {
  const onCloseMock = vi.fn();
  const onConfirmMock = vi.fn();

  it('should not render content when isOpen is false', () => {
    render(
      <ConfirmDialog
        isOpen={false}
        title="Delete Record"
        onClose={onCloseMock}
        onConfirm={onConfirmMock}
      />,
    );

    expect(screen.queryByText('Delete Record')).not.toBeInTheDocument();
  });

  it('should render title, description, warning, and child content when open', () => {
    render(
      <ConfirmDialog
        isOpen={true}
        title="Delete Record"
        description="Are you sure you want to delete this record?"
        warningText="This action cannot be undone."
        onClose={onCloseMock}
        onConfirm={onConfirmMock}
      >
        <div data-testid="custom-confirm-child">Record ID: 101</div>
      </ConfirmDialog>,
    );

    expect(screen.getByText('Delete Record')).toBeInTheDocument();
    expect(screen.getByText('Are you sure you want to delete this record?')).toBeInTheDocument();
    expect(screen.getByText('This action cannot be undone.')).toBeInTheDocument();
    expect(screen.getByTestId('custom-confirm-child')).toBeInTheDocument();
  });

  it('should trigger onConfirm and onClose when buttons are clicked', () => {
    render(
      <ConfirmDialog
        isOpen={true}
        title="Delete Record"
        cancelLabel="Dismiss"
        confirmLabel="Proceed"
        cancelTestId="btn-cancel"
        confirmTestId="btn-confirm"
        onClose={onCloseMock}
        onConfirm={onConfirmMock}
      />,
    );

    const cancelBtn = screen.getByTestId('btn-cancel');
    fireEvent.click(cancelBtn);
    expect(onCloseMock).toHaveBeenCalledTimes(1);

    const confirmBtn = screen.getByTestId('btn-confirm');
    fireEvent.click(confirmBtn);
    expect(onConfirmMock).toHaveBeenCalledTimes(1);
  });

  it('should disable confirm and cancel buttons, and not render close button when isConfirming is true', () => {
    render(
      <ConfirmDialog
        isOpen={true}
        title="Delete Record"
        isConfirming={true}
        confirmTestId="btn-confirm"
        cancelTestId="btn-cancel"
        onClose={onCloseMock}
        onConfirm={onConfirmMock}
      />,
    );

    expect(screen.getByTestId('btn-confirm')).toBeDisabled();
    expect(screen.getByTestId('btn-cancel')).toBeDisabled();
    expect(screen.queryByLabelText('Close dialog')).not.toBeInTheDocument();
  });
});
