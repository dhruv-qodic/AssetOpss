import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SettingsInfoCallout } from '@/components/settings/SettingsInfoCallout';
import { Info } from 'lucide-react';

describe('SettingsInfoCallout Component', () => {
  it('should render icon, title, and children content', () => {
    render(
      <SettingsInfoCallout icon={Info} title="Important Notice">
        <p>This is informational guidance for settings.</p>
      </SettingsInfoCallout>,
    );

    expect(screen.getByText('Important Notice')).toBeInTheDocument();
    expect(screen.getByText('This is informational guidance for settings.')).toBeInTheDocument();
  });
});
