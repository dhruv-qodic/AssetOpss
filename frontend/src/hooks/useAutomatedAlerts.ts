import { useEffect } from 'react';
import { useAssetStore } from '@/store/useAssetStore';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { syncSystemAlerts } from '@/utils/systemAlerts';

export interface UseAutomatedAlertsOptions {
  enabled?: boolean;
  intervalMs?: number;
}

/**
 * @description: React hook to automatically scan assets inventory and maintenance tickets for alerts
 * @param {UseAutomatedAlertsOptions} [options={}] - Options to enable/disable automated scanning and interval check
 * @returns {void}
 */
export function useAutomatedAlerts(options: UseAutomatedAlertsOptions = {}): void {
  const { enabled = true, intervalMs } = options;
  const assets = useAssetStore((state) => state.assets);
  const hasFetchedAssets = useAssetStore((state) => state.hasFetched);
  const tickets = useMaintenanceStore((state) => state.tickets);

  useEffect(() => {
    if (!enabled || !hasFetchedAssets) return;
    syncSystemAlerts({ assets, tickets, recordUndo: false });

    if (intervalMs && intervalMs > 0) {
      const intervalId = setInterval(() => {
        const currentState = useAssetStore.getState();
        if (!currentState.hasFetched) return;
        const currentTickets = useMaintenanceStore.getState().tickets;
        syncSystemAlerts({
          assets: currentState.assets,
          tickets: currentTickets,
          recordUndo: false,
        });
      }, intervalMs);

      return () => clearInterval(intervalId);
    }
  }, [assets, hasFetchedAssets, tickets, enabled, intervalMs]);
}

export default useAutomatedAlerts;
