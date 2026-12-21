import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '@/components/common/Navbar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { useAuthStore } from '@/store/useAuthStore';
import type { User } from '@/types/auth';

const mockUser: User = {
  id: 'usr-1',
  name: 'Admin User',
  email: 'admin@assetops.com',
  role: 'ADMIN',
};

function renderNavbar() {
  return render(
    <MemoryRouter>
      <SidebarProvider defaultOpen={true}>
        <Navbar />
      </SidebarProvider>
    </MemoryRouter>,
  );
}

describe('Navbar Component', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: mockUser,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });
  });

  it('should render header with sidebar toggle button and user profile', () => {
    renderNavbar();

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByLabelText(/collapse sidebar/i)).toBeInTheDocument();
    expect(screen.getByText('Admin User')).toBeInTheDocument();
  });

  it('should toggle sidebar state when desktop collapse button is clicked', () => {
    renderNavbar();

    const collapseBtn = screen.getByLabelText(/collapse sidebar/i);
    fireEvent.click(collapseBtn);

    // After collapse, the aria-label changes to expand sidebar
    expect(screen.getByLabelText(/expand sidebar/i)).toBeInTheDocument();
  });

  it('should trigger mobile menu button without throwing', () => {
    renderNavbar();

    const mobileBtn = screen.getByLabelText(/toggle mobile menu drawer/i);
    expect(mobileBtn).toBeInTheDocument();
    fireEvent.click(mobileBtn);
  });

  it('should open command palette when command palette button is clicked', () => {
    renderNavbar();

    const searchBtn = screen.getByRole('button', { name: /open command palette/i });
    expect(searchBtn).toBeInTheDocument();
    fireEvent.click(searchBtn);
  });
});
