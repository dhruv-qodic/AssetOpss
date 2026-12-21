import type { Asset } from '@/types/asset';
import type { CreateActivityInput, HistoryRecord } from '@/types/activity';
import { getWarrantyStatus, formatDate, toValidDate } from '@/utils/date';
import { differenceInCalendarDays } from 'date-fns';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';

/**
 * @description: Check if a given activity record or input represents a warranty expiry alert
 * @param {HistoryRecord | CreateActivityInput | null} [record] - Activity record to inspect
 * @returns {boolean} True if the record is a warranty alert
 */
export function isWarrantyAlert(record?: HistoryRecord | CreateActivityInput | null): boolean {
  if (!record) return false;
  return (
    record.actionType === 'warranty_expiring_soon' ||
    record.actionType === 'warranty_expired' ||
    record.metadata?.isWarrantyAlert === true
  );
}

/**
 * @description: Resolve the associated asset identifier from a warranty activity record
 * @param {HistoryRecord | CreateActivityInput | null} [record] - Activity record
 * @returns {string | undefined} Asset identifier or undefined
 */
export function getAssociatedAssetId(
  record?: HistoryRecord | CreateActivityInput | null,
): string | undefined {
  if (!record) return undefined;
  if (record.metadata?.assetId) {
    return String(record.metadata.assetId);
  }
  if (record.entityType === 'Asset' && record.entityId) {
    return record.entityId;
  }
  return undefined;
}

/**
 * @description: Construct a standardized activity input object for a warranty alert
 * @param {Asset} asset - The asset requiring a warranty alert
 * @param {'expiring-soon' | 'expired'} status - The warranty status
 * @param {number} [daysRemaining] - Days remaining until expiration
 * @returns {CreateActivityInput} The formatted activity input
 */
export function createWarrantyAlert(
  asset: Asset,
  status: 'expiring-soon' | 'expired',
  daysRemaining?: number,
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
    : `Warranty Expiring Soon: ${asset.name}`;

  let description: string;
  if (isExpired) {
    description = `Warranty for ${asset.name} (${asset.assetId}) expired on ${formattedExpiry}.`;
  } else {
    const days = daysRemaining ?? 0;
    const dayText = days === 1 ? '1 day remains' : `${days} days remain`;
    description =
      days === 0
        ? `Warranty for ${asset.name} (${asset.assetId}) ends today (0 days remain, ${formattedExpiry}).`
        : `Warranty for ${asset.name} (${asset.assetId}) ends in ${days} day${days === 1 ? '' : 's'} (${dayText}, expires on ${formattedExpiry}).`;
  }

  return {
    id: `warranty-alert-${assetIdentifier}-${status}`,
    logCode,
    category: 'asset',
    actionType: isExpired ? 'warranty_expired' : 'warranty_expiring_soon',
    action: isExpired ? 'Warranty Expired' : 'Warranty Expiring Soon',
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
      isWarrantyAlert: true,
      isWarningAlert: true,
    },
    isUnread: true,
    timestamp: new Date().toISOString(),
  };
}

/**
 * @description: Evaluate an array of assets and return warranty alert inputs for upcoming and expired warranties
 * @param {Asset[]} assets - Array of asset records to evaluate
 * @param {Date} [referenceDate=new Date()] - Reference comparison date
 * @returns {CreateActivityInput[]} Generated alert inputs
 */
export function checkWarrantyAlerts(
  assets: Asset[],
  referenceDate: Date = new Date(),
): CreateActivityInput[] {
  if (assets.length === 0) {
    return [];
  }

  const alerts: CreateActivityInput[] = [];

  for (const asset of assets) {
    if (!asset.warrantyExpiry || asset.warrantyExpiry.trim() === '') {
      continue;
    }

    const status = getWarrantyStatus(asset.warrantyExpiry, referenceDate);
    const validExpiry = toValidDate(asset.warrantyExpiry);
    const diff = validExpiry ? differenceInCalendarDays(validExpiry, referenceDate) : 0;
    if (status === 'expiring-soon' || status === 'expired') {
      alerts.push(createWarrantyAlert(asset, status, diff));
    }
  }

  return alerts;
}

/**
 * @description: Evaluate assets, filter against existing notifications to prevent duplicates, and log new warranty alerts
 * @param {Asset[]} [assets] - Optional override assets array (defaults to useAssetStore assets)
 * @param {Date} [referenceDate=new Date()] - Reference comparison date
 * @returns {HistoryRecord[]} Array of newly added HistoryRecord alerts
 */
export function syncWarrantyAlerts(
  assets?: Asset[],
  referenceDate: Date = new Date(),
  options?: { recordUndo?: boolean },
): HistoryRecord[] {
  const targetAssets = assets ?? useAssetStore.getState().assets;
  const potentialAlerts = checkWarrantyAlerts(targetAssets, referenceDate);

  if (potentialAlerts.length === 0) {
    return [];
  }

  const existingActivities = useActivityStore.getState().activities;
  const newlyAdded: HistoryRecord[] = [];
  const recordUndo = options?.recordUndo ?? false;

  for (const alert of potentialAlerts) {
    // Duplicate prevention: check both deterministic ID and entityId + actionType
    const alreadyExists = existingActivities.some((act) => {
      if (alert.id && act.id === alert.id) {
        return true;
      }
      const actAssetId = act.metadata?.assetId || act.entityId;
      const alertAssetId = alert.metadata?.assetId || alert.entityId;
      if (actAssetId === alertAssetId && act.actionType === alert.actionType) {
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
