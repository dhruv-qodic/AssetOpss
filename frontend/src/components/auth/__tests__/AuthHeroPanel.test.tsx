import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthHeroPanel } from '@/components/auth/AuthHeroPanel';
import { AUTH_BRANDING, AUTH_FEATURES } from '@/constant/auth.constants';

describe('AuthHeroPanel Component', () => {
  it('should render brand name, slogan, and feature list', () => {
    render(<AuthHeroPanel />);

    expect(screen.getByText(AUTH_BRANDING.APP_NAME)).toBeInTheDocument();
    AUTH_FEATURES.forEach((feat) => {
      expect(screen.getByText(feat)).toBeInTheDocument();
    });
  });

  it('should render live status card with active assets and security label', () => {
    render(<AuthHeroPanel />);

    expect(screen.getByText(/Live System Status/i)).toBeInTheDocument();
    expect(screen.getByText(/10,000 Assets Active|10,000\+ Active Assets/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Enterprise Security Active|SOC 2 Type II Certified/i),
    ).toBeInTheDocument();
  });
});
