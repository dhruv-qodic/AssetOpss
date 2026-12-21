import Navbar from '@/components/common/Navbar';
import Sidebar from '@/components/common/Sidebar';
import { SidebarProvider } from '@/components/ui/sidebar';
import { Outlet, useLocation } from 'react-router-dom';
import { Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import { SuspenseLoader } from '@/components/common/SuspenseLoader';
import { ErrorFallback } from '@/components/common/ErrorFallback';

import { OptimisticAssetProvider } from '@/context/OptimisticAssetContext';
import AddAssetModal from '@/components/assets/AddAssetModal';
import AllocateAssetModal from '@/components/assets/AllocateAssetModal';
import { EmployeeModal } from '@/components/employees/EmployeeModal';
import CommandPalette from '@/components/common/CommandPalette';
import { EmployeeRequestModal } from '@/components/employee/EmployeeRequestModal';

/**
 * @description: Core application dashboard layout container integrating collapsible Sidebar, sticky Navbar, and error/suspense-wrapped main view outlet
 * @returns {JSX.Element} React dashboard layout element
 */
function Dashboardlayout() {
  const location = useLocation();

  return (
    <div className="flex h-screen min-h-screen w-full overflow-hidden bg-background text-foreground">
      <SidebarProvider className="flex h-full min-h-0 w-full">
        <Sidebar />

        <div className="flex min-w-0 min-h-0 flex-1 flex-col overflow-hidden">
          <Navbar />

          <main className="flex min-w-0 min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden bg-muted/20 focus:outline-none">
            <ErrorBoundary FallbackComponent={ErrorFallback} resetKeys={[location.pathname]}>
              <Suspense fallback={<SuspenseLoader message="Loading content..." />}>
                <OptimisticAssetProvider>
                  <Outlet />
                </OptimisticAssetProvider>
              </Suspense>
            </ErrorBoundary>
          </main>
        </div>
      </SidebarProvider>

      {/* Global Application Modals */}
      <AddAssetModal />
      <EmployeeModal />
      <AllocateAssetModal />
      <EmployeeRequestModal />
      <CommandPalette />
    </div>
  );
}

export default Dashboardlayout;
