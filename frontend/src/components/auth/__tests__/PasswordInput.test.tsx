import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PasswordInput } from '@/components/auth/PasswordInput';
import type { UseFormRegisterReturn } from 'react-hook-form';

describe('PasswordInput Component', () => {
  const mockRegistration: UseFormRegisterReturn = {
    name: 'password',
    onChange: vi.fn(),
    onBlur: vi.fn(),
    ref: vi.fn(),
  };

  it('should render label, placeholder, and initial password masked type', () => {
    render(
      <PasswordInput
        label="Account Password"
        placeholder="Enter your password"
        registration={mockRegistration}
      />,
    );

    expect(screen.getByText('Account Password')).toBeInTheDocument();
    const input = screen.getByPlaceholderText('Enter your password');
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute('type', 'password');
  });

  it('should toggle password visibility when eye toggle button is clicked', () => {
    render(
      <PasswordInput
        label="Account Password"
        placeholder="Enter password"
        registration={mockRegistration}
      />,
    );

    const input = screen.getByPlaceholderText('Enter password');
    const toggleBtn = screen.getByRole('button', { name: /show password/i });

    expect(input).toHaveAttribute('type', 'password');
    fireEvent.click(toggleBtn);
    expect(input).toHaveAttribute('type', 'text');

    const hideBtn = screen.getByRole('button', { name: /hide password/i });
    fireEvent.click(hideBtn);
    expect(input).toHaveAttribute('type', 'password');
  });

  it('should render error message when error prop is provided', () => {
    render(
      <PasswordInput
        label="Password"
        placeholder="Enter password"
        registration={mockRegistration}
        error="Password is required"
      />,
    );

    expect(screen.getByText('Password is required')).toBeInTheDocument();
  });

  it('should open requirements popover when focused and showRequirementsPopover is true', () => {
    render(
      <PasswordInput
        label="Password"
        placeholder="Enter password"
        registration={mockRegistration}
        showRequirementsPopover={true}
        value="Secret123"
      />,
    );

    const input = screen.getByPlaceholderText('Enter password');
    fireEvent.focus(input);

    expect(screen.getByText('Password Requirements')).toBeInTheDocument();
  });
});
