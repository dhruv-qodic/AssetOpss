import { useEffect } from 'react';
import AppRoutes from './routes/AppRoutes';
import { Toaster } from '@/components/ui/sonner';
import { SuspenseLoader } from '@/components/common/SuspenseLoader';
import { useThemeStore } from '@/store/useThemeStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { useSessionTimeout } from '@/hooks/useSessionTimeout';
import { useAutomatedAlerts } from '@/hooks/useAutomatedAlerts';
import { useAuthBootstrap } from '@/hooks/useAuthQueries';
import { syncSystemAlerts } from '@/utils/systemAlerts';

/**
 * @description: Root application component initializing themes, auth session bootstrap,
 *               session timeouts, background alerts, initial history loading, and router.
 * @returns {JSX.Element} Application root element
 */
function App() {
  const initializeTheme = useThemeStore((state) => state.initializeTheme);
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);
  const fetchHistory = useActivityStore((state) => state.fetchHistory);
  const isBootstrapping = useAuthBootstrap();
  useSessionTimeout({ enableCountdown: false });
  useAutomatedAlerts({ enabled: Boolean(accessToken) && (!user || user.role !== 'EMPLOYEE') });

  useEffect(() => {
    initializeTheme();
  }, [initializeTheme]);

  useEffect(() => {
    if (!accessToken) {
      useActivityStore.getState().clearActivities();
      useAssetStore.getState().clearAssets();
      useEmployeePortalStore.getState().clearPortalData();
      return;
    }

    const { hasFetched, isLoading } = useActivityStore.getState();
    if (!hasFetched && !isLoading) {
      void fetchHistory().then(async () => {
        if (user?.role === 'EMPLOYEE') {
          const portalStore = useEmployeePortalStore.getState();
          await Promise.all([
            !portalStore.hasFetchedAssets && !portalStore.isLoadingAssets
              ? portalStore.fetchEmployeeAssets()
              : Promise.resolve(),
            !portalStore.hasFetchedRequests && !portalStore.isLoadingRequests
              ? portalStore.fetchMyRequests()
              : Promise.resolve(),
          ]);
        } else {
          const assetStore = useAssetStore.getState();
          const maintenanceStore = useMaintenanceStore.getState();
          if (!assetStore.hasFetched && !assetStore.isLoading) {
            await assetStore.fetchAssets();
          }
          if (maintenanceStore.tickets.length === 0 && !maintenanceStore.isLoading) {
            await maintenanceStore.fetchTickets();
          }
          syncSystemAlerts({
            assets: useAssetStore.getState().assets,
            tickets: useMaintenanceStore.getState().tickets,
            recordUndo: false,
          });
        }
      });
    }
  }, [accessToken, fetchHistory, user]);

  if (isBootstrapping) {
    return <SuspenseLoader fullScreen />;
  }

  return (
    <>
      <AppRoutes />
      <Toaster />
    </>
  );
}

export default App;
