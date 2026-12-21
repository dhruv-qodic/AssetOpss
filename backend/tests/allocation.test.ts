import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import { ROLES } from '../src/constants/roles';
import { ALLOCATION_STATUS, ASSET_STATUS, EMPLOYEE_STATUS } from '../src/constants/statuses';
import { Allocation } from '../src/models/Allocation.model';
import { Asset } from '../src/models/Asset.model';
import { AuditLog } from '../src/models/AuditLog.model';
import { User } from '../src/models/User.model';
import { signAccessToken } from '../src/utils/jwt';

function makeObjectId(): string {
  return new mongoose.Types.ObjectId().toString();
}

function makeMockUser(
  role: (typeof ROLES)[keyof typeof ROLES],
  id = makeObjectId(),
  overrides: Record<string, unknown> = {},
) {
  return {
    _id: id,
    id,
    employeeCode: 'EMP-1001',
    fullName: `Test ${role}`,
    email: `${role.toLowerCase()}@assetops.local`,
    role,
    isActive: true,
    status: EMPLOYEE_STATUS.ACTIVE,
    preferences: { themeColor: 'blue', darkMode: false, language: 'en' },
    ...overrides,
    toJSON() {
      return {
        id,
        employeeCode: this.employeeCode,
        fullName: this.fullName,
        email: this.email,
        role: this.role,
        isActive: this.isActive,
        status: this.status,
        preferences: this.preferences,
      };
    },
  };
}

describe('Asset Allocation APIs (/api/v1/allocations)', () => {
  const adminId = makeObjectId();
  const managerId = makeObjectId();
  const employeeId = makeObjectId();
  const otherEmployeeId = makeObjectId();

  const adminToken = signAccessToken({
    sub: adminId,
    role: ROLES.ADMIN,
    email: 'admin@assetops.local',
  });
  const managerToken = signAccessToken({
    sub: managerId,
    role: ROLES.MANAGER,
    email: 'manager@assetops.local',
  });
  const employeeToken = signAccessToken({
    sub: employeeId,
    role: ROLES.EMPLOYEE,
    email: 'employee@assetops.local',
  });

  beforeEach(() => {
    jest.restoreAllMocks();
    jest.spyOn(AuditLog, 'create').mockResolvedValue({} as never);
    jest.spyOn(User, 'findById').mockImplementation((id: unknown) => {
      const strId = String(id);
      if (strId === adminId) return Promise.resolve(makeMockUser(ROLES.ADMIN, adminId)) as never;
      if (strId === managerId) return Promise.resolve(makeMockUser(ROLES.MANAGER, managerId)) as never;
      if (strId === employeeId) return Promise.resolve(makeMockUser(ROLES.EMPLOYEE, employeeId)) as never;
      if (strId === otherEmployeeId)
        return Promise.resolve(makeMockUser(ROLES.EMPLOYEE, otherEmployeeId)) as never;
      return Promise.resolve(null) as never;
    });
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/allocations');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('blocks EMPLOYEE role from admin/manager allocation endpoints (403)', async () => {
    const assetId = makeObjectId();

    const listRes = await request(app)
      .get('/api/v1/allocations')
      .set('Authorization', `Bearer ${employeeToken}`);
    expect(listRes.status).toBe(403);

    const checkInRes = await request(app)
      .post('/api/v1/allocations/check-in')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ assetId, employeeId });
    expect(checkInRes.status).toBe(403);

    const assetCheckOutRes = await request(app)
      .post(`/api/v1/allocations/asset/${assetId}/check-out`)
      .set('Authorization', `Bearer ${employeeToken}`);
    expect(assetCheckOutRes.status).toBe(403);

    const bulkCheckOutRes = await request(app)
      .post('/api/v1/allocations/bulk-check-out')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ assetIds: [assetId] });
    expect(bulkCheckOutRes.status).toBe(403);
  });

  it('allows MANAGER to list allocations with pagination metadata', async () => {
    const allocId = makeObjectId();
    const assetId = makeObjectId();
    const mockAlloc = {
      toJSON: () => ({
        id: allocId,
        assetId: { id: assetId, assetTag: 'AST-1001', name: 'MacBook Pro', status: ASSET_STATUS.ALLOCATED },
        employeeId: { id: employeeId, employeeCode: 'EMP-1001', fullName: 'Test EMPLOYEE' },
        status: ALLOCATION_STATUS.ACTIVE,
        checkedInAt: new Date().toISOString(),
      }),
    };

    const queryChain = {
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue([mockAlloc]),
    };

    jest.spyOn(Allocation, 'find').mockReturnValue(queryChain as never);
    jest.spyOn(Allocation, 'countDocuments').mockResolvedValue(1 as never);

    const res = await request(app)
      .get('/api/v1/allocations?page=1&limit=10&status=ACTIVE')
      .set('Authorization', `Bearer ${managerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination).toMatchObject({
      page: 1,
      limit: 10,
      totalItems: 1,
      totalPages: 1,
    });
  });

  it('allows EMPLOYEE to fetch their own allocations via GET /allocations/my', async () => {
    const allocId = makeObjectId();
    const mockAlloc = {
      toJSON: () => ({
        id: allocId,
        employeeId,
        status: ALLOCATION_STATUS.ACTIVE,
      }),
    };

    const queryChain = {
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue([mockAlloc]),
    };

    jest.spyOn(Allocation, 'find').mockReturnValue(queryChain as never);
    jest.spyOn(Allocation, 'countDocuments').mockResolvedValue(1 as never);

    const res = await request(app)
      .get('/api/v1/allocations/my')
      .set('Authorization', `Bearer ${employeeToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
  });

  it('allocates an AVAILABLE asset to an active employee and updates Asset.status to ALLOCATED', async () => {
    const assetId = makeObjectId();
    const allocId = makeObjectId();

    const mockAsset = {
      _id: assetId,
      assetTag: 'AST-2001',
      name: 'ThinkPad X1',
      status: ASSET_STATUS.AVAILABLE,
      save: jest.fn().mockResolvedValue(true),
    };

    jest.spyOn(Asset, 'findById').mockResolvedValue(mockAsset as never);
    jest.spyOn(Allocation, 'findOne').mockResolvedValue(null as never);
    jest.spyOn(Allocation, 'create').mockResolvedValue([{ _id: allocId }] as never);

    const populatedAlloc = {
      toJSON: () => ({
        id: allocId,
        assetId: { id: assetId, assetTag: 'AST-2001', name: 'ThinkPad X1', status: ASSET_STATUS.ALLOCATED },
        employeeId: { id: employeeId, employeeCode: 'EMP-1001', fullName: 'Test EMPLOYEE' },
        status: ALLOCATION_STATUS.ACTIVE,
      }),
    };
    const findByIdChain = {
      populate: jest.fn().mockReturnThis(),
      then: (resolve: (val: unknown) => void) => Promise.resolve(populatedAlloc).then(resolve),
    };
    jest.spyOn(Allocation, 'findById').mockReturnValue(findByIdChain as never);

    const res = await request(app)
      .post('/api/v1/allocations/check-in')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assetId, employeeId, notes: 'Onboarding laptop' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(mockAsset.status).toBe(ASSET_STATUS.ALLOCATED);
    expect(mockAsset.save).toHaveBeenCalled();
    expect(res.body.data.status).toBe(ALLOCATION_STATUS.ACTIVE);
  });

  it('reallocates an already ALLOCATED asset to another employee and closes previous allocation', async () => {
    const assetId = makeObjectId();
    const prevAllocId = makeObjectId();
    const newAllocId = makeObjectId();

    const mockAsset = {
      _id: assetId,
      assetTag: 'AST-2002',
      name: 'MacBook Pro 16',
      status: ASSET_STATUS.ALLOCATED,
      save: jest.fn().mockResolvedValue(true),
    };

    const prevAllocation = {
      _id: prevAllocId,
      assetId,
      employeeId,
      status: ALLOCATION_STATUS.ACTIVE,
      checkedOutAt: null as Date | null,
      save: jest.fn().mockResolvedValue(true),
    };

    jest.spyOn(Asset, 'findById').mockResolvedValue(mockAsset as never);
    jest.spyOn(Allocation, 'findOne').mockResolvedValue(prevAllocation as never);
    jest.spyOn(Allocation, 'create').mockResolvedValue([{ _id: newAllocId }] as never);

    const populatedAlloc = {
      toJSON: () => ({
        id: newAllocId,
        assetId: { id: assetId, assetTag: 'AST-2002', name: 'MacBook Pro 16', status: ASSET_STATUS.ALLOCATED },
        employeeId: { id: otherEmployeeId, employeeCode: 'EMP-1002', fullName: 'Test EMPLOYEE' },
        status: ALLOCATION_STATUS.ACTIVE,
      }),
    };
    const findByIdChain = {
      populate: jest.fn().mockReturnThis(),
      then: (resolve: (val: unknown) => void) => Promise.resolve(populatedAlloc).then(resolve),
    };
    jest.spyOn(Allocation, 'findById').mockReturnValue(findByIdChain as never);

    const res = await request(app)
      .post('/api/v1/allocations/check-in')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assetId, employeeId: otherEmployeeId, notes: 'Reassigned to new team member' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(prevAllocation.status).toBe(ALLOCATION_STATUS.COMPLETED);
    expect(prevAllocation.checkedOutAt).toBeInstanceOf(Date);
    expect(prevAllocation.save).toHaveBeenCalled();
    expect(res.body.data.status).toBe(ALLOCATION_STATUS.ACTIVE);
  });

  it('rejects reallocation to the same employee (400)', async () => {
    const assetId = makeObjectId();
    jest.spyOn(Asset, 'findById').mockResolvedValue({
      _id: assetId,
      assetTag: 'AST-2002',
      status: ASSET_STATUS.ALLOCATED,
    } as never);
    jest.spyOn(Allocation, 'findOne').mockResolvedValue({
      _id: makeObjectId(),
      assetId,
      employeeId,
      status: ALLOCATION_STATUS.ACTIVE,
    } as never);

    const res = await request(app)
      .post('/api/v1/allocations/check-in')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assetId, employeeId });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('already allocated');
  });

  it('rejects check-in when asset is in MAINTENANCE (400)', async () => {
    const assetId = makeObjectId();
    jest.spyOn(Asset, 'findById').mockResolvedValue({
      _id: assetId,
      assetTag: 'AST-2002',
      status: ASSET_STATUS.MAINTENANCE,
    } as never);

    const res = await request(app)
      .post('/api/v1/allocations/check-in')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assetId, employeeId });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('MAINTENANCE');
  });

  it('rejects check-in when employee is inactive (400)', async () => {
    const assetId = makeObjectId();
    const inactiveEmpId = makeObjectId();

    jest.spyOn(Asset, 'findById').mockResolvedValue({
      _id: assetId,
      assetTag: 'AST-2003',
      status: ASSET_STATUS.AVAILABLE,
    } as never);

    jest.spyOn(User, 'findById').mockImplementation((id: unknown) => {
      if (String(id) === adminId) return Promise.resolve(makeMockUser(ROLES.ADMIN, adminId)) as never;
      if (String(id) === inactiveEmpId)
        return Promise.resolve(
          makeMockUser(ROLES.EMPLOYEE, inactiveEmpId, {
            isActive: false,
            status: EMPLOYEE_STATUS.INACTIVE,
          }),
        ) as never;
      return Promise.resolve(null) as never;
    });

    const res = await request(app)
      .post('/api/v1/allocations/check-in')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assetId, employeeId: inactiveEmpId });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('checks out an allocation by ID and restores Asset.status to AVAILABLE', async () => {
    const allocId = makeObjectId();
    const assetId = makeObjectId();

    const mockAllocation = {
      _id: allocId,
      assetId,
      employeeId,
      status: ALLOCATION_STATUS.ACTIVE,
      checkedOutAt: null as Date | null,
      notes: '',
      save: jest.fn().mockResolvedValue(true),
    };

    const mockAsset = {
      _id: assetId,
      assetTag: 'AST-3001',
      name: 'Dell XPS',
      status: ASSET_STATUS.ALLOCATED,
      save: jest.fn().mockResolvedValue(true),
    };

    const populatedAlloc = {
      toJSON: () => ({
        id: allocId,
        status: ALLOCATION_STATUS.COMPLETED,
        assetId: { id: assetId, assetTag: 'AST-3001', status: ASSET_STATUS.AVAILABLE },
      }),
    };

    jest
      .spyOn(Allocation, 'findById')
      .mockResolvedValueOnce(mockAllocation as never)
      .mockReturnValueOnce({
        populate: jest.fn().mockReturnThis(),
        then: (resolve: (val: unknown) => void) => Promise.resolve(populatedAlloc).then(resolve),
      } as never);

    jest.spyOn(Asset, 'findById').mockResolvedValue(mockAsset as never);

    const res = await request(app)
      .post(`/api/v1/allocations/${allocId}/check-out`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ notes: 'Returned in good condition' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockAllocation.status).toBe(ALLOCATION_STATUS.COMPLETED);
    expect(mockAllocation.checkedOutAt).toBeInstanceOf(Date);
    expect(mockAsset.status).toBe(ASSET_STATUS.AVAILABLE);
    expect(mockAsset.save).toHaveBeenCalled();
  });

  it('blocks EMPLOYEE from checking out another employee allocation (403)', async () => {
    const allocId = makeObjectId();
    jest.spyOn(Allocation, 'findById').mockResolvedValue({
      _id: allocId,
      assetId: makeObjectId(),
      employeeId: otherEmployeeId,
      status: ALLOCATION_STATUS.ACTIVE,
    } as never);

    const res = await request(app)
      .post(`/api/v1/allocations/${allocId}/check-out`)
      .set('Authorization', `Bearer ${employeeToken}`);

    expect(res.status).toBe(403);
  });

  it('deallocates an allocated asset by assetId via POST /allocations/asset/:assetId/check-out', async () => {
    const allocId = makeObjectId();
    const assetId = makeObjectId();

    const mockAllocation = {
      _id: allocId,
      assetId,
      employeeId,
      status: ALLOCATION_STATUS.ACTIVE,
      checkedOutAt: null as Date | null,
      notes: '',
      save: jest.fn().mockResolvedValue(true),
    };

    const mockAsset = {
      _id: assetId,
      assetTag: 'AST-4001',
      name: 'LG UltraFine',
      status: ASSET_STATUS.ALLOCATED,
      save: jest.fn().mockResolvedValue(true),
    };

    const populatedAlloc = {
      toJSON: () => ({
        id: allocId,
        status: ALLOCATION_STATUS.COMPLETED,
        assetId: { id: assetId, assetTag: 'AST-4001', status: ASSET_STATUS.AVAILABLE },
      }),
    };

    jest.spyOn(Allocation, 'findOne').mockResolvedValue(mockAllocation as never);
    jest
      .spyOn(Allocation, 'findById')
      .mockResolvedValueOnce(mockAllocation as never)
      .mockReturnValueOnce({
        populate: jest.fn().mockReturnThis(),
        then: (resolve: (val: unknown) => void) => Promise.resolve(populatedAlloc).then(resolve),
      } as never);
    jest.spyOn(Asset, 'findById').mockResolvedValue(mockAsset as never);

    const res = await request(app)
      .post(`/api/v1/allocations/asset/${assetId}/check-out`)
      .set('Authorization', `Bearer ${managerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockAsset.status).toBe(ASSET_STATUS.AVAILABLE);
    expect(mockAllocation.status).toBe(ALLOCATION_STATUS.COMPLETED);
  });

  it('bulk deallocates assets via POST /allocations/bulk-check-out', async () => {
    const assetIds = [makeObjectId(), makeObjectId()];
    jest.spyOn(Allocation, 'updateMany').mockResolvedValue({ modifiedCount: 2 } as never);
    jest.spyOn(Asset, 'updateMany').mockResolvedValue({ modifiedCount: 2 } as never);

    const res = await request(app)
      .post('/api/v1/allocations/bulk-check-out')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assetIds });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.deallocatedCount).toBe(2);
  });

  it('allows EMPLOYEE to request return for their active allocation', async () => {
    const allocId = makeObjectId();
    const mockAllocation = {
      _id: allocId,
      assetId: makeObjectId(),
      employeeId,
      status: ALLOCATION_STATUS.ACTIVE,
      notes: '',
      save: jest.fn().mockResolvedValue(true),
    };

    const populatedAlloc = {
      toJSON: () => ({
        id: allocId,
        status: ALLOCATION_STATUS.RETURN_REQUESTED,
      }),
    };

    jest
      .spyOn(Allocation, 'findById')
      .mockResolvedValueOnce(mockAllocation as never)
      .mockReturnValueOnce({
        populate: jest.fn().mockReturnThis(),
        then: (resolve: (val: unknown) => void) => Promise.resolve(populatedAlloc).then(resolve),
      } as never);

    const res = await request(app)
      .post(`/api/v1/allocations/${allocId}/request-return`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ notes: 'Project completed' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockAllocation.status).toBe(ALLOCATION_STATUS.RETURN_REQUESTED);
  });
});
