import { ALLOCATION_STATUS, ASSET_STATUS } from '../../constants/statuses';
import { Allocation } from '../../models/Allocation.model';
import { Asset } from '../../models/Asset.model';
import { GenerateReportInput } from './report.validation';

function resolveTimeRangeStartDate(timeRange: GenerateReportInput['timeRange']): Date | null {
  const now = new Date();
  switch (timeRange) {
    case 'Last 7 Days':
      return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    case 'Last 30 Days':
      return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    case 'Last 90 Days':
      return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    case 'Year to Date':
      return new Date(now.getFullYear(), 0, 1);
    case 'All Time':
    default:
      return null;
  }
}

function resolveAssetDepartment(
  asset: Record<string, unknown>,
  activeAllocation: Record<string, unknown> | null,
): string {
  const employee =
    activeAllocation && typeof activeAllocation.employee === 'object'
      ? (activeAllocation.employee as Record<string, unknown>)
      : null;

  if (employee && typeof employee.department === 'string' && employee.department.trim()) {
    return employee.department.trim();
  }

  if (typeof asset.location === 'string' && asset.location.trim()) {
    return asset.location.trim();
  }

  return 'Unassigned';
}

function escapeCsvValue(value: unknown): string {
  const str = value === null || value === undefined ? '' : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

export async function generateReport(input: GenerateReportInput) {
  const filter: Record<string, unknown> = {};

  if (input.reportType === 'Allocation Report') {
    filter.status = ASSET_STATUS.ALLOCATED;
  } else if (input.reportType === 'Maintenance Report') {
    filter.status = ASSET_STATUS.MAINTENANCE;
  }

  const startDate = resolveTimeRangeStartDate(input.timeRange);
  if (startDate) {
    filter.createdAt = { $gte: startDate };
  }

  const sortOrder: Record<string, 1 | -1> =
    input.reportType === 'Lifecycle Report' ? { warrantyExpiry: 1, purchaseDate: 1 } : { createdAt: -1 };

  const assets = await Asset.find(filter).sort(sortOrder);
  const serializedAssets = assets.map((asset) => asset.toJSON() as unknown as Record<string, unknown>);

  const allocatedIds = serializedAssets
    .filter((asset) => asset.status === ASSET_STATUS.ALLOCATED && asset.id)
    .map((asset) => String(asset.id));

  const activeAllocationMap = new Map<string, Record<string, unknown>>();
  if (allocatedIds.length > 0) {
    const activeAllocations = await Allocation.find({
      assetId: { $in: allocatedIds },
      status: { $in: [ALLOCATION_STATUS.ACTIVE, ALLOCATION_STATUS.RETURN_REQUESTED] },
    })
      .populate('employeeId', 'employeeCode fullName email department designation avatar')
      .lean();

    for (const alloc of activeAllocations) {
      const emp = alloc.employeeId as unknown as Record<string, unknown> | null;
      if (emp && typeof emp === 'object') {
        activeAllocationMap.set(String(alloc.assetId), {
          id: String(alloc._id),
          employee: {
            id: String(emp._id || emp.id || ''),
            fullName: emp.fullName,
            employeeCode: emp.employeeCode,
            email: emp.email,
            avatar: emp.avatar,
            department: emp.department,
            designation: emp.designation,
          },
          assignedAt: alloc.checkedInAt,
          expectedReturnDate: alloc.expectedReturnDate ?? null,
          status: alloc.status,
        });
      }
    }
  }

  type EnrichedReportAsset = Record<string, unknown> & {
    activeAllocation: Record<string, unknown> | null;
    resolvedDepartment: string;
  };

  const enrichedAssets: EnrichedReportAsset[] = serializedAssets.map((asset) => {
    const activeAllocation = activeAllocationMap.get(String(asset.id)) ?? null;
    const resolvedDepartment = resolveAssetDepartment(asset, activeAllocation);
    return {
      ...asset,
      activeAllocation,
      resolvedDepartment,
    };
  });

  const normalizedDept = input.department.trim().toLowerCase();
  const filteredRecords =
    normalizedDept && normalizedDept !== 'all'
      ? enrichedAssets.filter(
          (asset) => asset.resolvedDepartment.toLowerCase() === normalizedDept,
        )
      : enrichedAssets;

  const summary = {
    totalAssets: filteredRecords.length,
    allocatedAssets: filteredRecords.filter((a) => a.status === ASSET_STATUS.ALLOCATED).length,
    availableAssets: filteredRecords.filter((a) => a.status === ASSET_STATUS.AVAILABLE).length,
    maintenanceAssets: filteredRecords.filter((a) => a.status === ASSET_STATUS.MAINTENANCE).length,
    retiredAssets: filteredRecords.filter((a) => a.status === ASSET_STATUS.RETIRED).length,
    totalValue: filteredRecords.reduce(
      (sum, a) => sum + (typeof a.purchaseCost === 'number' ? a.purchaseCost : 0),
      0,
    ),
  };

  return {
    filters: {
      reportType: input.reportType,
      timeRange: input.timeRange,
      department: input.department,
    },
    generatedAt: new Date().toISOString(),
    summary,
    records: filteredRecords,
  };
}

export async function exportReportCsv(input: GenerateReportInput) {
  const report = await generateReport(input);

  const headers = [
    'Asset ID',
    'Name',
    'Category',
    'Status',
    'Location',
    'Department',
    'Assignee',
    'Serial Number',
    'Purchase Date',
    'Purchase Cost',
    'Warranty Expiry',
  ];

  const rows = report.records.map((asset) => {
    const activeAlloc = asset.activeAllocation as Record<string, unknown> | null;
    const emp =
      activeAlloc && typeof activeAlloc.employee === 'object'
        ? (activeAlloc.employee as Record<string, unknown>)
        : null;
    const assignee = emp && typeof emp.fullName === 'string' ? emp.fullName : 'Unassigned';

    return [
      escapeCsvValue(asset.assetTag || asset.id),
      escapeCsvValue(asset.name || 'Unnamed Asset'),
      escapeCsvValue(asset.category || 'Other'),
      escapeCsvValue(asset.status),
      escapeCsvValue(asset.location || 'Headquarters'),
      escapeCsvValue(asset.resolvedDepartment || 'Unassigned'),
      escapeCsvValue(assignee),
      escapeCsvValue(asset.serialNumber || ''),
      escapeCsvValue(
        asset.purchaseDate ? new Date(String(asset.purchaseDate)).toISOString().split('T')[0] : '',
      ),
      escapeCsvValue(typeof asset.purchaseCost === 'number' ? asset.purchaseCost.toFixed(2) : '0.00'),
      escapeCsvValue(
        asset.warrantyExpiry
          ? new Date(String(asset.warrantyExpiry)).toISOString().split('T')[0]
          : '',
      ),
    ].join(',');
  });

  const csvContent = [headers.map(escapeCsvValue).join(','), ...rows].join('\n');
  const slug = input.reportType.toLowerCase().replace(/\s+/g, '_');
  const filename = `${slug}_${Date.now()}.csv`;

  return {
    filename,
    csvContent,
    recordCount: report.records.length,
  };
}
