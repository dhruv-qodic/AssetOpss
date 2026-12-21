import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthMobileHeader } from '@/components/auth/AuthMobileHeader';
import { AUTH_BRANDING } from '@/constant/auth.constants';

describe('AuthMobileHeader Component', () => {
  it('should render application name for mobile viewport header', () => {
    render(<AuthMobileHeader />);

    expect(screen.getByText(AUTH_BRANDING.APP_NAME)).toBeInTheDocument();
  });
});
