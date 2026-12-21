import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React, { useState } from 'react';
import {
  MemoryRouter,
  Routes,
  Route,
  Outlet,
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { ErrorFallback } from '@/components/common/ErrorFallback';
import { useAuthStore } from '@/store/useAuthStore';

// Mock Recharts ResponsiveContainer to support JSDOM sizing
vi.mock('recharts', async () => {
  const actual = await vi.importActual<typeof import('recharts')>('recharts');
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: 600, height: 300 }}>{children}</div>
    ),
  };
});

// A mock shared layout representing Dashboardlayout (Navbar, Sidebar, and Main content)
const MockDashboardLayout = () => {
  return (
    <div data-testid="dashboard-layout" className="flex h-screen">
      <aside data-testid="mock-sidebar" className="w-64 bg-slate-100 p-4">
        <h2>Sidebar Navigation</h2>
        <nav className="flex flex-col gap-2">
          <Link to="/">Dashboard</Link>
          <Link to="/assets">Assets</Link>
          <Link to="/employees">Employees</Link>
          <Link to="/allocations">Allocations</Link>
          <Link to="/reports">Reports</Link>
          <Link to="/history">History</Link>
          <Link to="/settings">Settings</Link>
        </nav>
      </aside>
      <div className="flex-1 flex flex-col">
        <header data-testid="mock-navbar" className="h-14 bg-white border-b px-4 flex items-center">
          <span>Navbar User Header</span>
        </header>
        <main data-testid="mock-main" className="flex-1 p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

// Component that throws on demand
const CrashTrigger: React.FC<{
  shouldCrash: boolean;
  pageName: string;
  children: React.ReactNode;
}> = ({ shouldCrash, pageName, children }) => {
  if (shouldCrash) {
    throw new Error(`Intentional render crash on ${pageName}`);
  }
  return <>{children}</>;
};

// Page error boundary wrapper using existing ErrorBoundary + ErrorFallback
const PageErrorWrapper: React.FC<{
  children: React.ReactNode;
  pageName: string;
  onReset?: () => void;
}> = ({ children, pageName, onReset }) => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <ErrorBoundary
      resetKeys={[location.pathname]}
      onReset={onReset}
      onError={(error, info) => {
        console.error(`[PageError:${pageName}]`, error, info.componentStack);
      }}
      fallbackRender={({ error, resetErrorBoundary }) => (
        <ErrorFallback
          error={error}
          resetErrorBoundary={resetErrorBoundary}
          title={`Failed to load ${pageName}`}
          showDashboardButton={true}
          onGoToDashboard={() => {
            if (location.pathname === '/') {
              resetErrorBoundary();
            } else {
              void navigate('/');
            }
          }}
        />
      )}
    >
      {children}
    </ErrorBoundary>
  );
};

describe('Page-Level Error Isolation in AssetOps', () => {
  const originalError = console.error;

  beforeEach(() => {
    console.error = vi.fn();
    vi.clearAllMocks();

    useAuthStore.setState({
      user: {
        id: 'usr_admin_01',
        name: 'Admin User',
        email: 'admin@assetops.com',
        role: 'ADMIN',
      },
      isAuthenticated: true,
    });
  });

  afterEach(() => {
    console.error = originalError;
  });

  it('isolates rendering errors on Reports page without crashing Sidebar or Navbar', () => {
    render(
      <MemoryRouter initialEntries={['/reports']}>
        <Routes>
          <Route element={<MockDashboardLayout />}>
            <Route
              path="/reports"
              element={
                <PageErrorWrapper pageName="Reports">
                  <CrashTrigger shouldCrash={true} pageName="Reports">
                    <div>Reports Content</div>
                  </CrashTrigger>
                </PageErrorWrapper>
              }
            />
            <Route
              path="/"
              element={
                <PageErrorWrapper pageName="Dashboard">
                  <div>Dashboard Healthy</div>
                </PageErrorWrapper>
              }
            />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    // Sidebar and Navbar must remain completely intact
    expect(screen.getByTestId('mock-sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('mock-navbar')).toBeInTheDocument();

    // Reports page should display the fallback UI
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Failed to load Reports')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /back to dashboard/i })).toBeInTheDocument();
  });

  it('allows navigation from a crashed page to other functional pages', () => {
    render(
      <MemoryRouter initialEntries={['/reports']}>
        <Routes>
          <Route element={<MockDashboardLayout />}>
            <Route
              path="/reports"
              element={
                <PageErrorWrapper pageName="Reports">
                  <CrashTrigger shouldCrash={true} pageName="Reports">
                    <div>Reports Content</div>
                  </CrashTrigger>
                </PageErrorWrapper>
              }
            />
            <Route
              path="/"
              element={
                <PageErrorWrapper pageName="Dashboard">
                  <div data-testid="dashboard-page">Dashboard Healthy View</div>
                </PageErrorWrapper>
              }
            />
            <Route
              path="/assets"
              element={
                <PageErrorWrapper pageName="Assets">
                  <div data-testid="assets-page">Assets Healthy View</div>
                </PageErrorWrapper>
              }
            />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    // Reports is crashed
    expect(screen.getByRole('alert')).toBeInTheDocument();

    // Click "Assets" link in the Sidebar
    const assetsLink = screen.getByRole('link', { name: /^assets$/i });
    fireEvent.click(assetsLink);

    // Assets page renders cleanly; the error boundary has reset
    expect(screen.getByTestId('assets-page')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('recovers to Dashboard when "Go to Dashboard" button is clicked on error fallback', () => {
    render(
      <MemoryRouter initialEntries={['/reports']}>
        <Routes>
          <Route element={<MockDashboardLayout />}>
            <Route
              path="/reports"
              element={
                <PageErrorWrapper pageName="Reports">
                  <CrashTrigger shouldCrash={true} pageName="Reports">
                    <div>Reports Content</div>
                  </CrashTrigger>
                </PageErrorWrapper>
              }
            />
            <Route
              path="/"
              element={
                <PageErrorWrapper pageName="Dashboard">
                  <div data-testid="recovered-dashboard">Dashboard Loaded Successfully</div>
                </PageErrorWrapper>
              }
            />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();

    const goToDashboardBtn = screen.getByRole('button', { name: /back to dashboard/i });
    fireEvent.click(goToDashboardBtn);

    expect(screen.getByTestId('recovered-dashboard')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('verifies error isolation across all major application pages', () => {
    const majorPages = [
      { path: '/', pageName: 'Dashboard' },
      { path: '/assets', pageName: 'Assets' },
      { path: '/employees', pageName: 'Employees' },
      { path: '/allocations', pageName: 'Allocations' },
      { path: '/reports', pageName: 'Reports' },
      { path: '/history', pageName: 'History' },
      { path: '/settings', pageName: 'Settings' },
    ];

    majorPages.forEach(({ path, pageName }) => {
      const { unmount } = render(
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route element={<MockDashboardLayout />}>
              <Route
                path={path}
                element={
                  <PageErrorWrapper pageName={pageName}>
                    <CrashTrigger shouldCrash={true} pageName={pageName}>
                      <div>{pageName} Normal</div>
                    </CrashTrigger>
                  </PageErrorWrapper>
                }
              />
            </Route>
          </Routes>
        </MemoryRouter>,
      );

      // Verify each page's error boundary catches its own crash
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText(`Failed to load ${pageName}`)).toBeInTheDocument();

      // Shared layout is always preserved
      expect(screen.getByTestId('mock-sidebar')).toBeInTheDocument();
      expect(screen.getByTestId('mock-navbar')).toBeInTheDocument();

      unmount();
    });
  });

  it('supports retry functionality through "Try Again" action', () => {
    const RetryTestComponent = () => {
      const [shouldFail, setShouldFail] = useState(true);

      return (
        <PageErrorWrapper
          pageName="Reports"
          onReset={() => {
            setShouldFail(false);
          }}
        >
          {shouldFail ? (
            <CrashTrigger shouldCrash={true} pageName="Reports">
              <div>Content</div>
            </CrashTrigger>
          ) : (
            <div data-testid="recovered-after-retry">Reports Recovered After Retry</div>
          )}
        </PageErrorWrapper>
      );
    };

    render(
      <MemoryRouter initialEntries={['/reports']}>
        <Routes>
          <Route element={<MockDashboardLayout />}>
            <Route path="/reports" element={<RetryTestComponent />} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();

    const retryBtn = screen.getByRole('button', { name: /try again/i });
    fireEvent.click(retryBtn);

    expect(screen.getByTestId('recovered-after-retry')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
