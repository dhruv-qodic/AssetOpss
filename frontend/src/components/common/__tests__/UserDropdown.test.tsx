import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import UserDropdown from '@/components/common/UserDropdown';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import type { User } from '@/types/auth';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockAdminUser: User = {
  id: 'usr-admin-1',
  name: 'Sarah Connor',
  email: 'sarah@assetops.com',
  role: 'ADMIN',
};

function renderUserDropdown() {
  return render(
    <MemoryRouter>
      <UserDropdown />
    </MemoryRouter>,
  );
}

describe('UserDropdown Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuthStore.setState({
      user: mockAdminUser,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });
    useThemeStore.setState({
      themeColor: 'blue',
    });
  });

  it('should return null when user is not authenticated', () => {
    useAuthStore.setState({ user: null });
    const { container } = renderUserDropdown();
    expect(container.firstChild).toBeNull();
  });

  it('should render trigger button with user name and role badge', () => {
    renderUserDropdown();

    expect(screen.getByText('Sarah Connor')).toBeInTheDocument();
    expect(screen.getByText('ADMIN')).toBeInTheDocument();
  });

  it('should open dropdown menu when trigger is clicked and show details', () => {
    renderUserDropdown();

    const triggerBtn = screen.getByRole('button', { name: /user account menu/i });
    fireEvent.click(triggerBtn);

    expect(screen.getByText('sarah@assetops.com')).toBeInTheDocument();
    expect(screen.getByText('usr-admin-1')).toBeInTheDocument();
    expect(screen.getByText('Account Status')).toBeInTheDocument();
    expect(screen.getByText(/Role Permissions/i)).toBeInTheDocument();
  });

  it('should trigger logout and navigate to /login when Sign Out is clicked', () => {
    renderUserDropdown();

    const triggerBtn = screen.getByRole('button', { name: /user account menu/i });
    fireEvent.click(triggerBtn);

    const signOutBtn = screen.getByRole('button', { name: /sign out/i });
    fireEvent.click(signOutBtn);

    expect(useAuthStore.getState().user).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith('/login');
  });

  it('should allow changing theme color preset', () => {
    renderUserDropdown();

    const triggerBtn = screen.getByRole('button', { name: /user account menu/i });
    fireEvent.click(triggerBtn);

    const greenThemeBtn = screen.getByRole('button', { name: /select Green theme color/i });
    fireEvent.click(greenThemeBtn);

    expect(useThemeStore.getState().themeColor).toBe('green');
  });
});
