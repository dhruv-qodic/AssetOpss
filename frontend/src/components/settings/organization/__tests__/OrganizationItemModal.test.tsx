import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import OrganizationItemModal from '@/components/settings/organization/OrganizationItemModal';

describe('OrganizationItemModal Component', () => {
  it('should render Add Category modal with brief purpose description', () => {
    render(
      <OrganizationItemModal
        isOpen={true}
        onClose={vi.fn()}
        onSave={vi.fn()}
        mode="add"
        sectionTitle="Category"
        existingItems={[{ id: '1', name: 'Laptop' }]}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Add Category' })).toBeInTheDocument();
    expect(screen.getByTestId('org-item-modal-purpose')).toHaveTextContent(
      'Categories help classify and track equipment types throughout active inventory',
    );
  });

  it('should render Edit Category modal with brief purpose description', () => {
    render(
      <OrganizationItemModal
        isOpen={true}
        onClose={vi.fn()}
        onSave={vi.fn()}
        mode="edit"
        sectionTitle="Category"
        initialItem={{ id: '1', name: 'Laptop' }}
        existingItems={[{ id: '1', name: 'Laptop' }]}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Edit Category' })).toBeInTheDocument();
    expect(screen.getByTestId('org-item-modal-purpose')).toHaveTextContent(
      'Renaming this category will immediately update all associated assets',
    );
    expect(screen.getByDisplayValue('Laptop')).toBeInTheDocument();
  });

  it('should validate required name on empty input submit', () => {
    const handleSave = vi.fn();
    render(
      <OrganizationItemModal
        isOpen={true}
        onClose={vi.fn()}
        onSave={handleSave}
        mode="add"
        sectionTitle="Category"
      />,
    );

    const submitBtn = screen.getByRole('button', { name: 'Add Category' });
    fireEvent.click(submitBtn);

    expect(screen.getByText('Category name is required')).toBeInTheDocument();
    expect(handleSave).not.toHaveBeenCalled();
  });

  it('should validate minimum length of 2 characters', () => {
    const handleSave = vi.fn();
    render(
      <OrganizationItemModal
        isOpen={true}
        onClose={vi.fn()}
        onSave={handleSave}
        mode="add"
        sectionTitle="Category"
      />,
    );

    const input = screen.getByPlaceholderText('e.g. Category');
    fireEvent.change(input, { target: { value: 'A' } });

    const submitBtn = screen.getByRole('button', { name: 'Add Category' });
    fireEvent.click(submitBtn);

    expect(screen.getByText('Category name must be at least 2 characters')).toBeInTheDocument();
    expect(handleSave).not.toHaveBeenCalled();
  });

  it('should reject duplicate category name (case-insensitive)', () => {
    const handleSave = vi.fn();
    render(
      <OrganizationItemModal
        isOpen={true}
        onClose={vi.fn()}
        onSave={handleSave}
        mode="add"
        sectionTitle="Category"
        existingItems={[{ id: '1', name: 'Laptop' }]}
      />,
    );

    const input = screen.getByPlaceholderText('e.g. Category');
    fireEvent.change(input, { target: { value: 'laptop' } });

    const submitBtn = screen.getByRole('button', { name: 'Add Category' });
    fireEvent.click(submitBtn);

    expect(screen.getByText('A category with this name already exists')).toBeInTheDocument();
    expect(handleSave).not.toHaveBeenCalled();
  });

  it('should call onSave and onClose when valid category name is entered', () => {
    const handleSave = vi.fn();
    const handleClose = vi.fn();
    render(
      <OrganizationItemModal
        isOpen={true}
        onClose={handleClose}
        onSave={handleSave}
        mode="add"
        sectionTitle="Category"
        existingItems={[{ id: '1', name: 'Laptop' }]}
      />,
    );

    const input = screen.getByPlaceholderText('e.g. Category');
    fireEvent.change(input, { target: { value: 'Server' } });

    const submitBtn = screen.getByRole('button', { name: 'Add Category' });
    fireEvent.click(submitBtn);

    expect(handleSave).toHaveBeenCalledWith('Server');
    expect(handleClose).toHaveBeenCalled();
  });
});
