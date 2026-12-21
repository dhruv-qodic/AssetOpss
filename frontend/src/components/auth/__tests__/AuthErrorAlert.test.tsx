import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AuthErrorAlert } from '@/components/auth/AuthErrorAlert';

describe('AuthErrorAlert Component', () => {
  it('should return null when error is null or undefined', () => {
    const { container } = render(<AuthErrorAlert error={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('should return null when error is empty string', () => {
    const { container } = render(<AuthErrorAlert error="" />);
    expect(container.firstChild).toBeNull();
  });

  it('should render error message when error string is provided', () => {
    render(<AuthErrorAlert error="Invalid email or password" />);
    expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
  });
});
