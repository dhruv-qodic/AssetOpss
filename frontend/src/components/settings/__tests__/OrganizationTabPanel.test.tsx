import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { OrganizationTabPanel } from '@/components/settings/OrganizationTabPanel';
import { useThemeStore } from '@/store/useThemeStore';

describe('OrganizationTabPanel Component', () => {
  beforeEach(() => {
    useThemeStore.setState({
      currency: 'USD',
      dateFormat: 'YYYY-MM-DD',
    });
  });

  it('should render organization settings header, metadata values, and verification badge', () => {
    render(<OrganizationTabPanel />);

    expect(screen.getByTestId('org-settings-section')).toBeInTheDocument();
    expect(screen.getByText(/USD \(\$\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('org-date-format-value')).toHaveTextContent(/YYYY-MM-DD/i);
    expect(screen.getByText(/AssetOps Enterprise Fleet Workspace/i)).toBeInTheDocument();
    expect(screen.getByText('Verified')).toBeInTheDocument();
  });

  it('should update displayed currency and date format when store changes', () => {
    useThemeStore.setState({
      currency: 'EUR',
      dateFormat: 'DD/MM/YYYY',
    });

    render(<OrganizationTabPanel />);

    expect(screen.getByText(/EUR \(€\)/i)).toBeInTheDocument();
    expect(screen.getByTestId('org-date-format-value')).toHaveTextContent(/DD\/MM\/YYYY/i);
  });
});
