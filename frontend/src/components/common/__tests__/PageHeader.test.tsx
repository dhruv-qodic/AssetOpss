import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PageHeader } from '@/components/common/PageHeader';
import { Layers } from 'lucide-react';

describe('PageHeader Component', () => {
  it('should render title and subtitle', () => {
    render(
      <PageHeader title="Asset Inventory" subtitle="Manage and track company hardware devices" />,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Asset Inventory' })).toBeInTheDocument();
    expect(screen.getByText('Manage and track company hardware devices')).toBeInTheDocument();
  });

  it('should render icon and children actions when provided', () => {
    render(
      <PageHeader title="Asset Inventory" icon={Layers} data-testid="page-header">
        <button type="button">Add Asset</button>
      </PageHeader>,
    );

    expect(screen.getByTestId('page-header')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add Asset' })).toBeInTheDocument();
  });
});
