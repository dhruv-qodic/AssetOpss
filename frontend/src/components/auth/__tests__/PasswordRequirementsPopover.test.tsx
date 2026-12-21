import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PasswordRequirementsContent } from '@/components/auth/PasswordRequirementsPopover';

describe('PasswordRequirementsPopover Component', () => {
  it('should render 0 of 5 met for empty password', () => {
    render(<PasswordRequirementsContent password="" />);

    expect(screen.getByTestId('password-requirements-count')).toHaveTextContent('0 of 5 met');
    expect(screen.getByTestId('icon-pending-length')).toBeInTheDocument();
    expect(screen.getByTestId('icon-pending-uppercase')).toBeInTheDocument();
    expect(screen.getByTestId('icon-pending-lowercase')).toBeInTheDocument();
    expect(screen.getByTestId('icon-pending-number')).toBeInTheDocument();
    expect(screen.getByTestId('icon-pending-special')).toBeInTheDocument();
  });

  it('should render all requirements met for a valid strong password', () => {
    render(<PasswordRequirementsContent password="Password@123" />);

    expect(screen.getByTestId('password-requirements-count')).toHaveTextContent('5 of 5 met');
    expect(screen.getByTestId('icon-check-length')).toBeInTheDocument();
    expect(screen.getByTestId('icon-check-uppercase')).toBeInTheDocument();
    expect(screen.getByTestId('icon-check-lowercase')).toBeInTheDocument();
    expect(screen.getByTestId('icon-check-number')).toBeInTheDocument();
    expect(screen.getByTestId('icon-check-special')).toBeInTheDocument();
  });
});
