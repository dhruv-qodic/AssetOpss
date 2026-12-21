import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthLayout } from '@/components/auth/AuthLayout';

describe('AuthLayout Component', () => {
  it('should render title, subtitle, and child form elements', () => {
    render(
      <AuthLayout title="Sign In" subtitle="Welcome back to your workspace">
        <form data-testid="login-form">
          <input placeholder="Email" />
        </form>
      </AuthLayout>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Sign In' })).toBeInTheDocument();
    expect(screen.getByText('Welcome back to your workspace')).toBeInTheDocument();
    expect(screen.getByTestId('login-form')).toBeInTheDocument();
  });

  it('should display error alert when error message is supplied', () => {
    render(
      <AuthLayout title="Sign In" subtitle="Welcome back" error="Credentials could not be verified">
        <div data-testid="form-child" />
      </AuthLayout>,
    );

    expect(screen.getByText('Credentials could not be verified')).toBeInTheDocument();
  });
});
