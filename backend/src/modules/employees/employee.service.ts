import mongoose, { SortOrder } from 'mongoose';
import { ROLES } from '../../constants/roles';
import { AUDIT_ENTITY_TYPE, EMPLOYEE_STATUS, EMPLOYMENT_TYPE } from '../../constants/statuses';
import { AuditLog } from '../../models/AuditLog.model';
import { IUser, User } from '../../models/User.model';
import { ApiError } from '../../utils/ApiError';
import { buildPaginationMeta } from '../../utils/ApiResponse';
import {
  BulkCreateEmployeesInput,
  CreateEmployeeInput,
  ExportEmployeesQuery,
  ListEmployeesQuery,
  UpdateEmployeeInput,
} from './employee.validation';

export const DEFAULT_EMPLOYEE_PASSWORD = 'Password';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function generateEmployeeCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `EMP-${randomDigits}`;
}

function getSortOrder(sortBy: ListEmployeesQuery['sortBy']): Record<string, SortOrder> {
  switch (sortBy) {
    case 'name_asc':
      return { fullName: 1 };
    case 'name_desc':
      return { fullName: -1 };
    case 'employee_id_asc':
      return { employeeCode: 1 };
    case 'employee_id_desc':
      return { employeeCode: -1 };
    case 'date_created_desc':
    case 'recently_added':
    default:
      return { createdAt: -1 };
  }
}

function splitName(fullName?: string, firstName?: string, lastName?: string) {
  if (firstName !== undefined) {
    const cleanFirst = firstName.trim();
    const cleanLast = (lastName ?? '').trim();
    return {
      firstName: cleanFirst,
      lastName: cleanLast,
      fullName: `${cleanFirst} ${cleanLast}`.trim(),
    };
  }

  const cleanFull = (fullName ?? '').trim();
  const parts = cleanFull.split(/\s+/);
  return {
    firstName: parts[0] || '',
    lastName: parts.slice(1).join(' '),
    fullName: cleanFull,
  };
}

export function formatEmployeeResponse(
  user: IUser,
  activeAllocationsCount = 0,
  assignedAssets: string[] = [],
) {
  const raw = user.toJSON() as Record<string, unknown>;
  const { firstName, lastName, fullName } = splitName(
    String(raw.fullName || ''),
    raw.firstName ? String(raw.firstName) : undefined,
    raw.lastName ? String(raw.lastName) : undefined,
  );

  const status =
    (raw.status as string) ||
    (raw.isActive === false ? EMPLOYEE_STATUS.INACTIVE : EMPLOYEE_STATUS.ACTIVE);
  const employmentType = (raw.employmentType as string) || EMPLOYMENT_TYPE.FULL_TIME;

  return {
    id: String(raw.id || user._id),
    employeeCode: user.employeeCode,
    employeeId: user.employeeCode,
    firstName,
    lastName,
    fullName,
    email: user.email,
    phone: user.phone || '',
    department: user.department || '',
    designation: user.designation || '',
    position: user.designation || '',
    role: user.role,
    status,
    isActive: user.isActive,
    type: employmentType,
    employmentType,
    location: user.location || 'Headquarters',
    avatar: user.avatar,
    activeAllocationsCount,
    assignedAssets,
    preferences: user.preferences,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function getActiveAllocationCountsByEmployeeIds(
  employeeIds: mongoose.Types.ObjectId[],
): Promise<Map<string, { count: number; assetIds: string[] }>> {
  const result = new Map<string, { count: number; assetIds: string[] }>();
  const AllocationModel = mongoose.models.Allocation;

  if (!AllocationModel || employeeIds.length === 0) {
    return result;
  }

  const rows = (await AllocationModel.aggregate([
    { $match: { employeeId: { $in: employeeIds }, status: 'ACTIVE' } },
    {
      $group: {
        _id: '$employeeId',
        count: { $sum: 1 },
        assetIds: { $push: '$assetId' },
      },
    },
  ])) as Array<{ _id: mongoose.Types.ObjectId; count: number; assetIds: mongoose.Types.ObjectId[] }>;

  for (const row of rows) {
    result.set(String(row._id), {
      count: row.count,
      assetIds: row.assetIds.map((id) => String(id)),
    });
  }

  return result;
}

async function findEmployeeByIdOrCode(idOrCode: string): Promise<IUser> {
  const clean = idOrCode.trim();
  let employee: IUser | null = null;

  if (mongoose.Types.ObjectId.isValid(clean)) {
    employee = await User.findById(clean);
  }

  if (!employee) {
    employee = await User.findOne({ employeeCode: clean.toUpperCase() });
  }

  if (!employee) {
    throw new ApiError(404, 'Employee not found.');
  }

  return employee;
}

function buildEmployeeFilter(
  query: Omit<ListEmployeesQuery, 'page' | 'limit'> & { ids?: string },
): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  if (query.ids) {
    const idList = query.ids
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    if (idList.length > 0) {
      const objectIds = idList.filter((id) => mongoose.Types.ObjectId.isValid(id));
      const employeeCodes = idList
        .filter((id) => !mongoose.Types.ObjectId.isValid(id))
        .map((id) => id.toUpperCase());
      const orClauses: Record<string, unknown>[] = [];
      if (objectIds.length > 0) orClauses.push({ _id: { $in: objectIds } });
      if (employeeCodes.length > 0) orClauses.push({ employeeCode: { $in: employeeCodes } });
      if (orClauses.length > 0) {
        filter.$or = orClauses;
        return filter;
      }
    }
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), 'i');
    filter.$or = [
      { fullName: regex },
      { firstName: regex },
      { lastName: regex },
      { email: regex },
      { employeeCode: regex },
      { department: regex },
      { designation: regex },
      { location: regex },
    ];
  }

  if (query.status && query.status.toLowerCase() !== 'all') {
    filter.status = query.status.toLowerCase();
  }

  if (query.type && query.type.toLowerCase() !== 'all') {
    filter.employmentType = query.type.toLowerCase();
  }

  if (query.department && query.department.toLowerCase() !== 'all') {
    filter.department = new RegExp(`^${escapeRegex(query.department)}$`, 'i');
  }

  if (query.location && query.location.toLowerCase() !== 'all') {
    filter.location = new RegExp(`^${escapeRegex(query.location)}$`, 'i');
  }

  if (query.role && query.role.toLowerCase() !== 'all') {
    filter.role = query.role.toUpperCase();
  }

  return filter;
}

export async function listEmployees(query: ListEmployeesQuery) {
  const filter = buildEmployeeFilter(query);
  const skip = (query.page - 1) * query.limit;
  const sort = getSortOrder(query.sortBy);

  const [employees, totalItems] = await Promise.all([
    User.find(filter).sort(sort).skip(skip).limit(query.limit),
    User.countDocuments(filter),
  ]);

  const allocationMap = await getActiveAllocationCountsByEmployeeIds(
    employees.map((emp) => emp._id as mongoose.Types.ObjectId),
  );

  return {
    employees: employees.map((emp) => {
      const allocInfo = allocationMap.get(String(emp._id));
      return formatEmployeeResponse(
        emp,
        allocInfo?.count ?? 0,
        allocInfo?.assetIds ?? [],
      );
    }),
    pagination: buildPaginationMeta(query.page, query.limit, totalItems),
  };
}

export async function exportEmployees(query: ExportEmployeesQuery, actor: IUser) {
  const filter = buildEmployeeFilter(query);
  const sort = getSortOrder(query.sortBy);

  const employees = await User.find(filter).sort(sort);
  const allocationMap = await getActiveAllocationCountsByEmployeeIds(
    employees.map((emp) => emp._id as mongoose.Types.ObjectId),
  );

  const formatted = employees.map((emp) => {
    const allocInfo = allocationMap.get(String(emp._id));
    return formatEmployeeResponse(
      emp,
      allocInfo?.count ?? 0,
      allocInfo?.assetIds ?? [],
    );
  });

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'EMPLOYEES_EXPORTED',
    entityType: AUDIT_ENTITY_TYPE.EMPLOYEE,
    entityId: actor._id,
    summary: `Exported ${formatted.length} employee(s)`,
    metadata: {
      exportedCount: formatted.length,
      filters: query,
    },
  });

  return {
    employees: formatted,
    totalCount: formatted.length,
  };
}

export async function getEmployeeStats() {
  const [summary] = (await User.aggregate([
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalEmployees: { $sum: 1 },
              active: {
                $sum: { $cond: [{ $eq: ['$status', EMPLOYEE_STATUS.ACTIVE] }, 1, 0] },
              },
              inactive: {
                $sum: { $cond: [{ $eq: ['$status', EMPLOYEE_STATUS.INACTIVE] }, 1, 0] },
              },
              terminated: {
                $sum: { $cond: [{ $eq: ['$status', EMPLOYEE_STATUS.TERMINATED] }, 1, 0] },
              },
            },
          },
        ],
        byDepartment: [
          { $group: { _id: { $ifNull: ['$department', 'Unassigned'] }, count: { $sum: 1 } } },
        ],
        byType: [
          {
            $group: {
              _id: { $ifNull: ['$employmentType', EMPLOYMENT_TYPE.FULL_TIME] },
              count: { $sum: 1 },
            },
          },
        ],
        byLocation: [
          { $group: { _id: { $ifNull: ['$location', 'Headquarters'] }, count: { $sum: 1 } } },
        ],
      },
    },
  ])) as Array<{
    totals: Array<{
      totalEmployees: number;
      active: number;
      inactive: number;
      terminated: number;
    }>;
    byDepartment: Array<{ _id: string; count: number }>;
    byType: Array<{ _id: string; count: number }>;
    byLocation: Array<{ _id: string; count: number }>;
  }>;

  const totals = summary?.totals?.[0] ?? {
    totalEmployees: 0,
    active: 0,
    inactive: 0,
    terminated: 0,
  };

  const toRecord = (items: Array<{ _id: string; count: number }> = []) =>
    items.reduce<Record<string, number>>((acc, item) => {
      const key = item._id || 'Unassigned';
      acc[key] = item.count;
      return acc;
    }, {});

  return {
    totalEmployees: totals.totalEmployees,
    active: totals.active,
    inactive: totals.inactive,
    terminated: totals.terminated,
    byDepartment: toRecord(summary?.byDepartment),
    byType: toRecord(summary?.byType),
    byLocation: toRecord(summary?.byLocation),
  };
}

export async function createEmployee(input: CreateEmployeeInput, actor: IUser) {
  const cleanEmail = input.email.toLowerCase();
  const existingEmail = await User.findOne({ email: cleanEmail });
  if (existingEmail) {
    throw new ApiError(409, 'An employee with this email address already exists.');
  }

  let employeeCode = input.employeeCode || input.employeeId;
  if (employeeCode) {
    employeeCode = employeeCode.toUpperCase();
    const existingCode = await User.findOne({ employeeCode });
    if (existingCode) {
      throw new ApiError(409, `Employee code ${employeeCode} already exists.`);
    }
  } else {
    employeeCode = generateEmployeeCode();
    while (await User.exists({ employeeCode })) {
      employeeCode = generateEmployeeCode();
    }
  }

  const { firstName, lastName, fullName } = splitName(
    input.fullName,
    input.firstName,
    input.lastName,
  );
  const designation = (input.designation || input.position || '').trim();
  const employmentType = input.employmentType || input.type || EMPLOYMENT_TYPE.FULL_TIME;
  const status = input.status || EMPLOYEE_STATUS.ACTIVE;
  const isActive = status === EMPLOYEE_STATUS.ACTIVE;
  const rawPassword = input.password || DEFAULT_EMPLOYEE_PASSWORD;

  const employee = await User.create({
    employeeCode,
    firstName,
    lastName,
    fullName,
    email: cleanEmail,
    passwordHash: rawPassword,
    role: input.role || ROLES.EMPLOYEE,
    department: input.department.trim(),
    designation,
    phone: input.phone || '',
    status,
    isActive,
    employmentType,
    location: input.location || 'Headquarters',
    avatar:
      input.avatar ||
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fullName || employeeCode)}`,
  });

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'EMPLOYEE_CREATED',
    entityType: AUDIT_ENTITY_TYPE.EMPLOYEE,
    entityId: employee._id,
    summary: `Created employee ${employee.fullName} (${employee.employeeCode})`,
    metadata: {
      employeeCode: employee.employeeCode,
      email: employee.email,
      role: employee.role,
      department: employee.department,
      status: employee.status,
    },
  });

  return formatEmployeeResponse(employee, 0, []);
}

export async function bulkCreateEmployees(input: BulkCreateEmployeesInput, actor: IUser) {
  const created: ReturnType<typeof formatEmployeeResponse>[] = [];
  const skipped: Array<{ email: string; employeeCode?: string; reason: string }> = [];

  for (const item of input.employees) {
    const cleanEmail = item.email.toLowerCase();
    const requestedCode = (item.employeeCode || item.employeeId)?.toUpperCase();

    const duplicate = await User.findOne({
      $or: [
        { email: cleanEmail },
        ...(requestedCode ? [{ employeeCode: requestedCode }] : []),
      ],
    });

    if (duplicate) {
      skipped.push({
        email: cleanEmail,
        employeeCode: requestedCode,
        reason:
          duplicate.email === cleanEmail
            ? 'Email already exists'
            : `Employee code ${requestedCode} already exists`,
      });
      continue;
    }

    let employeeCode = requestedCode;
    if (!employeeCode) {
      employeeCode = generateEmployeeCode();
      while (await User.exists({ employeeCode })) {
        employeeCode = generateEmployeeCode();
      }
    }

    const { firstName, lastName, fullName } = splitName(
      item.fullName,
      item.firstName,
      item.lastName,
    );
    const status = item.status || EMPLOYEE_STATUS.ACTIVE;
    const employmentType = item.employmentType || item.type || EMPLOYMENT_TYPE.FULL_TIME;

    const employee = await User.create({
      employeeCode,
      firstName,
      lastName,
      fullName,
      email: cleanEmail,
      passwordHash: item.password || DEFAULT_EMPLOYEE_PASSWORD,
      role: item.role || ROLES.EMPLOYEE,
      department: item.department.trim(),
      designation: (item.designation || item.position || '').trim(),
      phone: item.phone || '',
      status,
      isActive: status === EMPLOYEE_STATUS.ACTIVE,
      employmentType,
      location: item.location || 'Headquarters',
      avatar:
        item.avatar ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(fullName || employeeCode)}`,
    });

    created.push(formatEmployeeResponse(employee, 0, []));
  }

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'EMPLOYEES_BULK_IMPORTED',
    entityType: AUDIT_ENTITY_TYPE.EMPLOYEE,
    entityId: actor._id,
    summary: `Bulk imported ${created.length} employee(s), skipped ${skipped.length}`,
    metadata: {
      createdCount: created.length,
      skippedCount: skipped.length,
    },
  });

  return {
    createdCount: created.length,
    skippedCount: skipped.length,
    created,
    skipped,
  };
}

export async function getEmployeeById(idOrCode: string) {
  const employee = await findEmployeeByIdOrCode(idOrCode);

  const AllocationModel = mongoose.models.Allocation;
  const AssetRequestModel = mongoose.models.AssetRequest;

  const allocations = AllocationModel
    ? await AllocationModel.find({ employeeId: employee._id })
        .populate('assetId', 'assetTag name category status location serialNumber')
        .sort({ createdAt: -1 })
    : [];

  const activeAllocations = allocations.filter(
    (alloc: { status?: string }) => alloc.status === 'ACTIVE',
  );
  const assignedAssetIds = activeAllocations.map((alloc: { assetId?: unknown }) => {
    const asset = alloc.assetId as { _id?: unknown; id?: string } | undefined;
    return String(asset?._id || asset?.id || alloc.assetId || '');
  });

  const requests = AssetRequestModel
    ? await AssetRequestModel.find({ requesterId: employee._id }).sort({ createdAt: -1 }).limit(20)
    : [];

  return {
    ...formatEmployeeResponse(employee, activeAllocations.length, assignedAssetIds),
    allocations,
    requests,
  };
}

export async function updateEmployee(
  idOrCode: string,
  input: UpdateEmployeeInput,
  actor: IUser,
) {
  const employee = await findEmployeeByIdOrCode(idOrCode);
  const previousValues: Record<string, unknown> = {};
  const newValues: Record<string, unknown> = {};

  if (input.email && input.email.toLowerCase() !== employee.email) {
    const existingEmail = await User.findOne({
      email: input.email.toLowerCase(),
      _id: { $ne: employee._id },
    });
    if (existingEmail) {
      throw new ApiError(409, 'An employee with this email address already exists.');
    }
    previousValues.email = employee.email;
    employee.email = input.email.toLowerCase();
    newValues.email = employee.email;
  }

  const nextCode = (input.employeeCode || input.employeeId)?.toUpperCase();
  if (nextCode && nextCode !== employee.employeeCode) {
    const existingCode = await User.findOne({
      employeeCode: nextCode,
      _id: { $ne: employee._id },
    });
    if (existingCode) {
      throw new ApiError(409, `Employee code ${nextCode} already exists.`);
    }
    previousValues.employeeCode = employee.employeeCode;
    employee.employeeCode = nextCode;
    newValues.employeeCode = nextCode;
  }

  if (input.firstName !== undefined || input.lastName !== undefined || input.fullName !== undefined) {
    previousValues.fullName = employee.fullName;
    const { firstName, lastName, fullName } = splitName(
      input.fullName,
      input.firstName !== undefined ? input.firstName : input.fullName ? undefined : employee.firstName,
      input.lastName !== undefined ? input.lastName : employee.lastName,
    );
    employee.firstName = firstName;
    employee.lastName = lastName;
    employee.fullName = fullName;
    newValues.fullName = fullName;
  }

  if (input.phone !== undefined) {
    previousValues.phone = employee.phone;
    employee.phone = input.phone;
    newValues.phone = input.phone;
  }

  if (input.department !== undefined) {
    previousValues.department = employee.department;
    employee.department = input.department;
    newValues.department = input.department;
  }

  const nextDesignation = input.designation ?? input.position;
  if (nextDesignation !== undefined) {
    previousValues.designation = employee.designation;
    employee.designation = nextDesignation;
    newValues.designation = nextDesignation;
  }

  const nextType = input.employmentType ?? input.type;
  if (nextType !== undefined) {
    previousValues.employmentType = employee.employmentType;
    employee.employmentType = nextType;
    newValues.employmentType = nextType;
  }

  if (input.location !== undefined) {
    previousValues.location = employee.location;
    employee.location = input.location;
    newValues.location = input.location;
  }

  if (input.avatar !== undefined) {
    previousValues.avatar = employee.avatar;
    employee.avatar = input.avatar;
    newValues.avatar = input.avatar;
  }

  if (input.role !== undefined) {
    previousValues.role = employee.role;
    employee.role = input.role;
    newValues.role = input.role;
  }

  if (input.status !== undefined) {
    previousValues.status = employee.status;
    employee.status = input.status;
    employee.isActive = input.status === EMPLOYEE_STATUS.ACTIVE;
    newValues.status = employee.status;
    newValues.isActive = employee.isActive;
  } else if (input.isActive !== undefined) {
    previousValues.isActive = employee.isActive;
    employee.isActive = input.isActive;
    employee.status = input.isActive ? EMPLOYEE_STATUS.ACTIVE : EMPLOYEE_STATUS.INACTIVE;
    newValues.isActive = employee.isActive;
    newValues.status = employee.status;
  }

  if (input.password) {
    employee.passwordHash = input.password;
    newValues.passwordReset = true;
  }

  if (!employee.isActive) {
    employee.refreshTokenHash = null;
  }

  await employee.save();

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'EMPLOYEE_UPDATED',
    entityType: AUDIT_ENTITY_TYPE.EMPLOYEE,
    entityId: employee._id,
    summary: `Updated employee ${employee.fullName} (${employee.employeeCode})`,
    metadata: { previousValues, newValues },
  });

  const allocationMap = await getActiveAllocationCountsByEmployeeIds([
    employee._id as mongoose.Types.ObjectId,
  ]);
  const allocInfo = allocationMap.get(String(employee._id));

  return formatEmployeeResponse(
    employee,
    allocInfo?.count ?? 0,
    allocInfo?.assetIds ?? [],
  );
}

export async function deleteEmployee(idOrCode: string, actor: IUser) {
  const employee = await findEmployeeByIdOrCode(idOrCode);

  if (String(employee._id) === String(actor._id)) {
    throw new ApiError(400, 'You cannot deactivate your own currently logged-in account.');
  }

  const AllocationModel = mongoose.models.Allocation;
  if (AllocationModel) {
    const activeCount = await AllocationModel.countDocuments({
      employeeId: employee._id,
      status: 'ACTIVE',
    });
    if (activeCount > 0) {
      throw new ApiError(
        400,
        `Cannot deactivate employee with ${activeCount} active asset allocation(s). Check out assigned assets first.`,
      );
    }
  }

  employee.isActive = false;
  employee.status = EMPLOYEE_STATUS.INACTIVE;
  employee.refreshTokenHash = null;
  await employee.save();

  await AuditLog.create({
    actorId: actor._id,
    actorRole: actor.role,
    actionType: 'EMPLOYEE_DEACTIVATED',
    entityType: AUDIT_ENTITY_TYPE.EMPLOYEE,
    entityId: employee._id,
    summary: `Deactivated employee ${employee.fullName} (${employee.employeeCode})`,
    metadata: {
      employeeCode: employee.employeeCode,
      email: employee.email,
      status: employee.status,
    },
  });

  return formatEmployeeResponse(employee, 0, []);
}
