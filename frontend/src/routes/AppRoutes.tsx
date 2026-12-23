import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { ErrorBoundary } from 'react-error-boundary';
import { SuspenseLoader } from '@/components/common/SuspenseLoader';
import { ErrorFallback } from '@/components/common/ErrorFallback';

// Guard routes (Direct imports for immediate resolution)
import ProtectedRoute from '@/routes/ProtectedRoute';
import PermissionRoute from '@/routes/PermissionRoute';
import PublicOnlyRoute from '@/routes/PublicOnlyRoute';
import EmployeeRoute from '@/routes/EmployeeRoute';

// Lazy-loaded layout & pages (ensures root Suspense loader appears on initial bootstrap)
const Dashboardlayout = lazy(() => import('@/layout/Dashboardlayout'));
const Dashboard = lazy(() => import('@/pages/Dashboard'));
const AssetListPage = lazy(() => import('@/pages/AssetListPage'));
const AssetRequestsPage = lazy(() => import('@/pages/AssetRequestsPage'));
const AssetDetailPage = lazy(() => import('@/pages/AssetDetailPage'));
const EmployeeListPage = lazy(() => import('@/pages/EmployeeListPage'));
const EmployeeDetailPage = lazy(() => import('@/pages/EmployeeDetailPage'));
const AllocationsPage = lazy(() => import('@/pages/AllocationsPage'));
const ActiveAllocationsPage = lazy(() => import('@/pages/ActiveAllocationsPage'));
const MaintenancePage = lazy(() => import('@/pages/MaintenancePage'));
const HistoryPage = lazy(() => import('@/pages/HistoryPage'));
const ReportsPage = lazy(() => import('@/pages/ReportsPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const OrganizationListPage = lazy(() => import('@/pages/OrganizationListPage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const VerifyOtpPage = lazy(() => import('@/pages/auth/VerifyOtpPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const EmployeeLoginPage = lazy(() => import('@/pages/auth/EmployeeLoginPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const EmployeeDashboardPage = lazy(() => import('@/pages/employee/EmployeeDashboardPage'));
const EmployeeMyAssetsPage = lazy(() => import('@/pages/employee/EmployeeMyAssetsPage'));
const EmployeeRequestsPage = lazy(() => import('@/pages/employee/EmployeeRequestsPage'));
const EmployeeHistoryPage = lazy(() => import('@/pages/employee/EmployeeHistoryPage'));
const EmployeeProfilePage = lazy(() => import('@/pages/employee/EmployeeProfilePage'));
const UnauthorizedPage = lazy(() => import('@/pages/UnauthorizedPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

/**
 * @description: Application routing declaration managing lazy-loaded pages, error boundaries, and route guards
 * @returns {JSX.Element} Configured router element tree
 */
function AppRoutes() {
  const location = useLocation();
  const navigate = useNavigate();

  /**
   * @description: Wrap a page element inside an error boundary with customized fallback behavior
   * @param {React.ReactNode} element - Page component element to render
   * @param {string} [pageTitle] - Optional page title for error messaging
   * @param {boolean} [showDashboard=true] - Whether to show the Go to Dashboard button on error
   * @returns {JSX.Element} Wrapped page component element
   */
  const renderPage = (element: React.ReactNode, pageTitle?: string, showDashboard = true) => (
    <ErrorBoundary
      resetKeys={[location.pathname]}
      onError={(error, info) => {
        console.error(`[PageError:${pageTitle || 'Page'}]`, error, info.componentStack);
      }}
      fallbackRender={({ error, resetErrorBoundary }) => (
        <ErrorFallback
          error={error}
          resetErrorBoundary={resetErrorBoundary}
          title={pageTitle ? `Failed to load ${pageTitle}` : undefined}
          showDashboardButton={showDashboard}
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
      {element}
    </ErrorBoundary>
  );

  return (
    <ErrorBoundary
      fallbackRender={({ error, resetErrorBoundary }) => (
        <ErrorFallback
          error={error}
          resetErrorBoundary={resetErrorBoundary}
          fullScreen
          title="Application Error"
          message="Failed to load application routes. Please try refreshing."
        />
      )}
    >
      <Suspense fallback={<SuspenseLoader fullScreen message="Loading AssetOps..." />}>
        <Routes>
          {/* Public Only Routes: /login, /verify-otp, /register, /forgot-password, /employee/login */}
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={renderPage(<LoginPage />, 'Login', false)} />
            <Route path="/verify-otp" element={renderPage(<VerifyOtpPage />, 'Verify OTP', false)} />
            <Route path="/register" element={renderPage(<RegisterPage />, 'Register', false)} />
            <Route
              path="/forgot-password"
              element={renderPage(<ForgotPasswordPage />, 'Forgot Password', false)}
            />
            <Route
              path="/employee/login"
              element={renderPage(<EmployeeLoginPage />, 'Employee Login', false)}
            />
            <Route path="/employee-login" element={<Navigate to="/employee/login" replace />} />
          </Route>

          {/* Password Reset Route (accessible via email link regardless of session state) */}
          <Route
            path="/reset-password"
            element={renderPage(<ResetPasswordPage />, 'Reset Password', false)}
          />

          {/* Protected Routes inside Dashboard Layout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Dashboardlayout />}>
              <Route path="/" element={renderPage(<Dashboard />, 'Dashboard')} />

              {/* Assets Module: VIEW_ASSETS permission (Admin, Manager, Viewer) */}
              <Route element={<PermissionRoute permission="VIEW_ASSETS" path="/assets" />}>
                <Route path="/assets" element={renderPage(<AssetListPage />, 'Assets')} />
                <Route
                  path="/assets/requests"
                  element={renderPage(<AssetRequestsPage />, 'Asset Requests')}
                />
                <Route
                  path="/assets/:assetId"
                  element={renderPage(<AssetDetailPage />, 'Asset Detail')}
                />
              </Route>

              {/* Employees Module: VIEW_EMPLOYEES permission (Admin, Manager) */}
              <Route element={<PermissionRoute permission="VIEW_EMPLOYEES" path="/employees" />}>
                <Route path="/employees" element={renderPage(<EmployeeListPage />, 'Employees')} />
                <Route
                  path="/employees/:employeeId"
                  element={renderPage(<EmployeeDetailPage />, 'Employee Detail')}
                />
              </Route>

              {/* Allocations Module: ALLOCATE_ASSET permission (Admin, Manager) */}
              <Route element={<PermissionRoute permission="ALLOCATE_ASSET" path="/allocations" />}>
                <Route
                  path="/allocations"
                  element={renderPage(<AllocationsPage />, 'Allocations')}
                />
                <Route
                  path="/allocations/active"
                  element={renderPage(<ActiveAllocationsPage />, 'Active Allocations')}
                />
                <Route
                  path="/active-allocations"
                  element={renderPage(<ActiveAllocationsPage />, 'Active Allocations')}
                />
              </Route>

              {/* Maintenance Module: VIEW_MAINTENANCE permission (Admin, Manager) */}
              <Route
                element={<PermissionRoute permission="VIEW_MAINTENANCE" path="/maintenance" />}
              >
                <Route
                  path="/maintenance"
                  element={renderPage(<MaintenancePage />, 'Maintenance')}
                />
              </Route>

              {/* History Module: VIEW_HISTORY permission (Admin, Manager, Viewer) */}
              <Route element={<PermissionRoute permission="VIEW_HISTORY" path="/history" />}>
                <Route path="/history" element={renderPage(<HistoryPage />, 'History')} />
              </Route>

              {/* Reports Module: VIEW_REPORTS permission (Admin only) */}
              <Route element={<PermissionRoute permission="VIEW_REPORTS" path="/reports" />}>
                <Route path="/reports" element={renderPage(<ReportsPage />, 'Reports')} />
              </Route>

              {/* Settings Module: MANAGE_SETTINGS permission (Admin only) */}
              <Route element={<PermissionRoute permission="MANAGE_SETTINGS" path="/settings" />}>
                <Route path="/settings" element={renderPage(<SettingsPage />, 'Settings')} />
                <Route
                  path="/settings/organization"
                  element={renderPage(<OrganizationListPage />, 'Organization Lists')}
                />
              </Route>

              {/* Employee Portal Routes (Restricted to EMPLOYEE role; other roles redirected to /) */}
              <Route element={<EmployeeRoute />}>
                <Route
                  path="/employee/dashboard"
                  element={renderPage(<EmployeeDashboardPage />, 'Employee Dashboard')}
                />
                <Route
                  path="/employee/assets"
                  element={renderPage(<EmployeeMyAssetsPage />, 'My Assets')}
                />
                <Route
                  path="/employee/my-assets"
                  element={<Navigate to="/employee/assets" replace />}
                />
                <Route
                  path="/employee/requests"
                  element={renderPage(<EmployeeRequestsPage />, 'Reports & Requests')}
                />
                <Route
                  path="/employee/reports-requests"
                  element={<Navigate to="/employee/requests" replace />}
                />
                <Route
                  path="/employee/history"
                  element={renderPage(<EmployeeHistoryPage />, 'My Activity History')}
                />
                <Route
                  path="/employee/profile"
                  element={renderPage(<EmployeeProfilePage />, 'My Profile')}
                />
                <Route path="/profile" element={<Navigate to="/employee/profile" replace />} />
              </Route>

              {/* Unauthorized (403) */}
              <Route
                path="/unauthorized"
                element={renderPage(<UnauthorizedPage />, 'Unauthorized')}
              />

              {/* 404 Catch-All */}
              <Route path="*" element={renderPage(<NotFoundPage />, 'Not Found')} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

export default AppRoutes;
