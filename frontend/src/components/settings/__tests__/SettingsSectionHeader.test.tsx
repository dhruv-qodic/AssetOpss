import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SettingsSectionHeader } from '@/components/settings/SettingsSectionHeader';
import { Sliders } from 'lucide-react';

describe('SettingsSectionHeader Component', () => {
  it('should render icon, title, and description', () => {
    render(
      <SettingsSectionHeader
        icon={Sliders}
        title="Preferences"
        description="Configure your workspace settings"
      />,
    );

    expect(screen.getByRole('heading', { level: 2, name: 'Preferences' })).toBeInTheDocument();
    expect(screen.getByText('Configure your workspace settings')).toBeInTheDocument();
  });

  it('should render optional badge when provided', () => {
    render(
      <SettingsSectionHeader
        icon={Sliders}
        title="Preferences"
        description="Configure settings"
        badge={<span data-testid="settings-badge">New Feature</span>}
      />,
    );

    expect(screen.getByTestId('settings-badge')).toBeInTheDocument();
  });
});
