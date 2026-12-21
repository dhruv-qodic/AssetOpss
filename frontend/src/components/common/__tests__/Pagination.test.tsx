import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Pagination } from '@/components/common/Pagination';

describe('Pagination Component', () => {
  const onPageChangeMock = vi.fn();

  it('should return null when totalFiltered is 0', () => {
    const { container } = render(
      <Pagination
        totalFiltered={0}
        startIndex={0}
        endIndex={0}
        totalPages={0}
        currentPage={1}
        onPageChange={onPageChangeMock}
      />,
    );

    expect(container.firstChild).toBeNull();
  });

  it('should display item range indicator and entity label', () => {
    render(
      <Pagination
        totalFiltered={45}
        startIndex={1}
        endIndex={10}
        totalPages={5}
        currentPage={1}
        entityLabel="assets"
        onPageChange={onPageChangeMock}
      />,
    );

    expect(screen.getAllByText('1').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText('45')).toBeInTheDocument();
    expect(screen.getByText(/assets/i)).toBeInTheDocument();
  });

  it('should navigate to next and previous pages when buttons are clicked', () => {
    render(
      <Pagination
        totalFiltered={50}
        startIndex={11}
        endIndex={20}
        totalPages={5}
        currentPage={2}
        onPageChange={onPageChangeMock}
      />,
    );

    const prevBtn = screen.getByLabelText(/previous/i);
    const nextBtn = screen.getByLabelText(/next/i);

    fireEvent.click(prevBtn);
    expect(onPageChangeMock).toHaveBeenCalledWith(1);

    fireEvent.click(nextBtn);
    expect(onPageChangeMock).toHaveBeenCalledWith(3);
  });

  it('should disable previous button on page 1 and next button on last page', () => {
    const { rerender } = render(
      <Pagination
        totalFiltered={20}
        startIndex={1}
        endIndex={10}
        totalPages={2}
        currentPage={1}
        onPageChange={onPageChangeMock}
      />,
    );

    expect(screen.getByLabelText(/previous/i)).toBeDisabled();
    expect(screen.getByLabelText(/next/i)).not.toBeDisabled();

    rerender(
      <Pagination
        totalFiltered={20}
        startIndex={11}
        endIndex={20}
        totalPages={2}
        currentPage={2}
        onPageChange={onPageChangeMock}
      />,
    );

    expect(screen.getByLabelText(/next/i)).toBeDisabled();
  });

  it('should call onPageChange when a specific page number is clicked', () => {
    render(
      <Pagination
        totalFiltered={50}
        startIndex={1}
        endIndex={10}
        totalPages={5}
        currentPage={1}
        onPageChange={onPageChangeMock}
      />,
    );

    const page3Btn = screen.getByRole('button', { name: '3' });
    fireEvent.click(page3Btn);
    expect(onPageChangeMock).toHaveBeenCalledWith(3);
  });
});
