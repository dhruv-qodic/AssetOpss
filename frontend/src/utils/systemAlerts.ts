import type { Asset } from '@/types/asset';
import type { MaintenanceTicket } from '@/types/maintenance';
import type { CreateActivityInput, HistoryRecord } from '@/types/activity';
import { formatDate, toValidDate } from '@/utils/date';
import { differenceInCalendarDays } from 'date-fns';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { isWarrantyAlert, getAssociatedAssetId } from '@/utils/warrantyAlerts';

// Re-export warranty alert helpers
export { isWarrantyAlert, getAssociatedAssetId };

/**
 * @description: Check if a given activity record represents a maintenance alert
 * @param {HistoryRecord | CreateActivityInput | null} [record] - Activity record to evaluate
 * @returns {boolean} True if maintenance alert, false otherwise
 */
export function isMaintenanceAlert(record?: HistoryRecord | CreateActivityInput | null): boolean {
  if (!record) return false;
  return (
    record.actionType === 'maintenance_due' ||
    record.actionType === 'asset_maintenance' ||
    record.actionType === 'maintenance' ||
    record.metadata?.isMaintenanceAlert === true
  );
}

/**
 * @description: Check if an activity record is a system warning alert (warranty or maintenance)
 * @param {HistoryRecord | CreateActivityInput | null} [record] - Activity record to evaluate
 * @returns {boolean} True if warning alert, false otherwise
 */
export function isWarningAlert(record?: HistoryRecord | CreateActivityInput | null): boolean {
  if (!record) return false;
  return (
    record.metadata?.isWarningAlert === true ||
    record.metadata?.isWarrantyAlert === true ||
    record.metadata?.isMaintenanceAlert === true ||
    record.actionType === 'warranty_expiring_soon' ||
    record.actionType === 'warranty_expired' ||
    record.actionType === 'maintenance_due' ||
    isWarrantyAlert(record) ||
    isMaintenanceAlert(record)
  );
}

/**
 * @description: Construct a standardized activity input object for a warranty alert
 * @param {Asset} asset - Target Asset object
 * @param {'expiring-soon' | 'expired'} status - Expiry status category
 * @param {number} [daysRemaining=0] - Number of days remaining before expiration
 * @returns {CreateActivityInput} Standardized activity input object
 */
export function createWarrantyAlert(
  asset: Asset,
  status: 'expiring-soon' | 'expired',
  daysRemaining = 0,
): CreateActivityInput {
  const isExpired = status === 'expired';
  const assetIdentifier = asset.assetId || asset.id;
  const numericSuffix =
    assetIdentifier.replace(/\D/g, '') ||
    String(((Number.parseInt(asset.id.slice(-4), 16) || 0) % 9000) + 1000);
  const logCode = (isExpired ? `WARR-EX-${numericSuffix}` : `WARR-${numericSuffix}`).toUpperCase();
  const formattedExpiry = formatDate(asset.warrantyExpiry, 'N/A');

  const title = isExpired
    ? `Warranty Expired: ${asset.name}`
    : `Warranty Ending Soon: ${asset.name}`;

  let description: string;
  if (isExpired) {
    description = `Warranty for ${asset.name} (${asset.assetId}) expired on ${formattedExpiry}.`;
  } else {
    const dayText = daysRemaining === 1 ? '1 day remains' : `${daysRemaining} days remain`;
    description =
      daysRemaining === 0
        ? `Warranty for ${asset.name} (${asset.assetId}) ends today (0 days remain, ${formattedExpiry}).`
        : `Warranty for ${asset.name} (${asset.assetId}) ends in ${daysRemaining} day${daysRemaining === 1 ? '' : 's'} (${dayText}, expires on ${formattedExpiry}).`;
  }

  return {
    id: `warranty-alert-${assetIdentifier}-${status}`,
    logCode,
    category: 'asset',
    actionType: isExpired ? 'warranty_expired' : 'warranty_expiring_soon',
    action: isExpired ? 'Warranty Expired' : 'Warranty Ending Soon',
    title,
    description,
    entityName: `${asset.name} (${asset.assetId})`,
    entityId: assetIdentifier,
    entityType: 'Asset',
    actor: {
      name: 'Warranty Monitor',
      email: 'system@assetops.com',
      role: 'IT Operations',
      avatarInitials: 'WM',
    },
    department: asset.location || 'Headquarters',
    location: asset.location || 'Headquarters',
    statusBadge: isExpired
      ? { label: 'Expired', variant: 'rose' }
      : { label: 'Expiring Soon', variant: 'amber' },
    badge: isExpired ? 'Expired' : 'Expiring Soon',
    badgeClass: isExpired
      ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
      : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    metadata: {
      assetId: assetIdentifier,
      warrantyExpiry: asset.warrantyExpiry ?? '',
      warrantyStatus: status,
      daysRemaining,
      isWarrantyAlert: true,
      isWarningAlert: true,
    },
    isUnread: true,
    timestamp: new Date().toISOString(),
  };
}

/**
 * @description: Construct a standardized activity input object for a maintenance due alert
 * @param {{ ticket: MaintenanceTicket; asset?: Asset; diffDays: number }} params - Ticket and asset parameters
 * @returns {CreateActivityInput} Standardized activity input object
 */
export function createMaintenanceAlert(params: {
  ticket: MaintenanceTicket;
  asset?: Asset;
  diffDays: number;
}): CreateActivityInput {
  const { ticket, asset, diffDays } = params;
  const isOverdue = diffDays < 0;
  const isToday = diffDays === 0;
  const assetIdentifier =
    ticket.assetDisplayId || ticket.assetId || asset?.assetId || asset?.id || 'Unknown';
  const assetName = ticket.assetName || asset?.name || 'Asset';
  const formattedDueDate = ticket.dueDate ? formatDate(ticket.dueDate, 'N/A') : undefined;

  const title = isOverdue
    ? `Maintenance Overdue: ${ticket.ticketId} - ${assetName}`
    : `Maintenance Due: ${ticket.ticketId} - ${assetName}`;

  let timingText: string;
  if (isOverdue) {
    const overdueCount = Math.abs(diffDays);
    timingText = `is overdue by ${overdueCount} day${overdueCount === 1 ? '' : 's'} (was due on ${formattedDueDate})`;
  } else if (isToday) {
    timingText = `is due today (${formattedDueDate})`;
  } else {
    timingText = `is due in ${diffDays} day${diffDays === 1 ? '' : 's'} (${formattedDueDate})`;
  }

  const description = `Maintenance ticket ${ticket.ticketId} for asset ${assetName} (${assetIdentifier}) ${timingText}.`;

  return {
    id: `maintenance-alert-${ticket.id || ticket.ticketId}-due`,
    category: 'asset',
    actionType: 'maintenance_due',
    action: isOverdue ? 'Maintenance Overdue' : 'Maintenance Due',
    title,
    description,
    entityName: `${assetName} (${assetIdentifier})`,
    entityId: assetIdentifier,
    entityType: 'Asset',
    actor: {
      name: 'Maintenance Monitor',
      email: 'system@assetops.com',
      role: 'IT Operations',
      avatarInitials: 'MM',
    },
    department: ticket.assetLocation || asset?.location || 'Headquarters',
    location: ticket.assetLocation || asset?.location || 'Headquarters',
    statusBadge: isOverdue
      ? { label: 'Overdue', variant: 'rose' }
      : { label: 'Maintenance Due', variant: 'amber' },
    badge: isOverdue ? 'Overdue' : 'Maintenance Due',
    badgeClass: isOverdue
      ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
      : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300',
    metadata: {
      assetId: assetIdentifier,
      ticketId: ticket.ticketId || ticket.id,
      dueDate: ticket.dueDate,
      diffDays,
      isMaintenanceAlert: true,
      isWarningAlert: true,
    },
    isUnread: true,
    timestamp: new Date().toISOString(),
  };
}

/**
 * @description: Evaluate assets for warranty ending soon (within 30 days) or already expired
 * @param {Asset[]} assets - Array of assets to evaluate
 * @param {Date} [referenceDate=new Date()] - Reference comparison date
 * @returns {CreateActivityInput[]} Array of generated warranty alert activity items
 */
export function checkWarrantyAlerts(
  assets: Asset[],
  referenceDate: Date = new Date(),
): CreateActivityInput[] {
  if (assets.length === 0) return [];
  const alerts: CreateActivityInput[] = [];

  for (const asset of assets) {
    if (!asset.warrantyExpiry || asset.warrantyExpiry.trim() === '') {
      continue;
    }

    const validExpiry = toValidDate(asset.warrantyExpiry);
    if (!validExpiry) {
      continue;
    }

    const diff = differenceInCalendarDays(validExpiry, referenceDate);

    if (diff < 0) {
      // Warranty already expired
      alerts.push(createWarrantyAlert(asset, 'expired', 0));
    } else if (diff <= 30) {
      // Warranty ending soon (within 30 days, including today)
      alerts.push(createWarrantyAlert(asset, 'expiring-soon', diff));
    }
  }

  return alerts;
}

/**
 * @description: Evaluate maintenance tickets for maintenance due (due today, overdue, or within 7 days)
 * @param {MaintenanceTicket[]} tickets - Maintenance tickets to evaluate
 * @param {Asset[]} [assets=[]] - Assets list for metadata enrichment
 * @param {Date} [referenceDate=new Date()] - Reference comparison date
 * @returns {CreateActivityInput[]} Array of generated maintenance alert activity items
 */
export function checkMaintenanceAlerts(
  tickets: MaintenanceTicket[],
  assets: Asset[] = [],
  referenceDate: Date = new Date(),
): CreateActivityInput[] {
  if (tickets.length === 0) return [];
  const alerts: CreateActivityInput[] = [];

  for (const ticket of tickets) {
    const statusNormalized = ticket.status.trim().toLowerCase();
    const isOpenOrInProgress =
      statusNormalized === 'open' ||
      statusNormalized === 'in progress' ||
      statusNormalized === 'in-progress';

    // Must be Open or In progress
    if (!isOpenOrInProgress) {
      continue;
    }

    const validDueDate = toValidDate(ticket.dueDate);
    if (!validDueDate) {
      continue;
    }

    const diff = differenceInCalendarDays(validDueDate, referenceDate);
    // Due today (diff === 0), overdue (diff < 0), or due within next 7 days (diff >= 0 && diff <= 7)
    if (diff <= 7) {
      const matchedAsset = assets.find(
        (asset) => asset.id === ticket.assetId || asset.assetId === ticket.assetId,
      );
      alerts.push(
        createMaintenanceAlert({
          ticket,
          asset: matchedAsset,
          diffDays: diff,
        }),
      );
    }
  }

  return alerts;
}

export interface SyncSystemAlertsOptions {
  assets?: Asset[];
  tickets?: MaintenanceTicket[];
  referenceDate?: Date;
  recordUndo?: boolean;
}

/**
 * @description: Scan system inventory and maintenance tickets for warranty and maintenance alerts
 * @param {SyncSystemAlertsOptions} [options] - Options containing custom assets, tickets, or date
 * @returns {CreateActivityInput[]} Array of all detected system warning alerts
 */
export function checkSystemAlerts(options?: SyncSystemAlertsOptions): CreateActivityInput[] {
  const referenceDate = options?.referenceDate ?? new Date();
  const targetAssets = options?.assets ?? useAssetStore.getState().assets;
  const targetTickets = options?.tickets ?? useMaintenanceStore.getState().tickets;

  const warrantyAlerts = checkWarrantyAlerts(targetAssets, referenceDate);
  const maintenanceAlerts = checkMaintenanceAlerts(targetTickets, targetAssets, referenceDate);

  return [...warrantyAlerts, ...maintenanceAlerts];
}

/**
 * @description: Automatically evaluate inventory and maintenance tickets, prevent duplicates, and log new alerts
 * @param {SyncSystemAlertsOptions} [options] - Scan options
 * @returns {HistoryRecord[]} Array of newly recorded activity history records
 */
export function syncSystemAlerts(options?: SyncSystemAlertsOptions): HistoryRecord[] {
  const potentialAlerts = checkSystemAlerts(options);

  // Prune any stale client-generated system alerts whose asset/ticket no longer exists
  const activeAlertIds = new Set(potentialAlerts.map((a) => a.id).filter(Boolean));
  const currentActivities = useActivityStore.getState().activities;
  const prunedActivities = currentActivities.filter((act) => {
    const isClientSystemAlert =
      typeof act.id === 'string' &&
      (act.id.startsWith('warranty-alert-') || act.id.startsWith('maintenance-alert-'));
    if (!isClientSystemAlert) return true;
    return activeAlertIds.has(act.id);
  });
  if (prunedActivities.length !== currentActivities.length) {
    useActivityStore.setState({ activities: prunedActivities });
  }

  if (potentialAlerts.length === 0) {
    return [];
  }

  const existingActivities = useActivityStore.getState().activities;
  const newlyAdded: HistoryRecord[] = [];
  const recordUndo = options?.recordUndo ?? false;

  for (const alert of potentialAlerts) {
    // Duplicate prevention:
    // 1. Exact deterministic ID match
    // 2. ActionType + Entity/Asset/Ticket matching
    const alreadyExists = existingActivities.some((act) => {
      if (alert.id && act.id === alert.id) {
        return true;
      }

      if (alert.actionType === 'maintenance_due' && act.actionType === 'maintenance_due') {
        const actTicketId = act.metadata?.ticketId || act.entityId;
        const alertTicketId = alert.metadata?.ticketId || alert.entityId;
        if (actTicketId && alertTicketId && actTicketId === alertTicketId) {
          return true;
        }
      }

      const actAssetId = act.metadata?.assetId || act.entityId;
      const alertAssetId = alert.metadata?.assetId || alert.entityId;

      if (
        actAssetId &&
        alertAssetId &&
        actAssetId === alertAssetId &&
        act.actionType === alert.actionType
      ) {
        return true;
      }

      return false;
    });

    if (!alreadyExists) {
      const record = useActivityStore.getState().logActivity(alert, { recordUndo });
      newlyAdded.push(record);
    }
  }

  return newlyAdded;
}
