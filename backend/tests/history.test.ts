import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import { ROLES } from '../src/constants/roles';
import { AUDIT_ENTITY_TYPE, EMPLOYEE_STATUS } from '../src/constants/statuses';
import { AuditLog } from '../src/models/AuditLog.model';
import { User } from '../src/models/User.model';
import { signAccessToken } from '../src/utils/jwt';

function makeObjectId(): string {
  return new mongoose.Types.ObjectId().toString();
}

function makeMockUser(role: (typeof ROLES)[keyof typeof ROLES], id = makeObjectId()) {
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

describe('History / Audit Logs APIs (/api/v1/history)', () => {
  const adminId = makeObjectId();
  const employeeId = makeObjectId();
  const otherEmployeeId = makeObjectId();

  const adminToken = signAccessToken({
    sub: adminId,
    role: ROLES.ADMIN,
    email: 'admin@assetops.local',
  });
  const employeeToken = signAccessToken({
    sub: employeeId,
    role: ROLES.EMPLOYEE,
    email: 'employee@assetops.local',
  });

  beforeEach(() => {
    jest.restoreAllMocks();
    jest.spyOn(User, 'findById').mockImplementation((id: unknown) => {
      const strId = String(id);
      if (strId === adminId) return Promise.resolve(makeMockUser(ROLES.ADMIN, adminId)) as never;
      if (strId === employeeId) return Promise.resolve(makeMockUser(ROLES.EMPLOYEE, employeeId)) as never;
      return Promise.resolve(null) as never;
    });
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/history');
    expect(res.status).toBe(401);
  });

  it('lists paginated audit logs for ADMIN', async () => {
    const logId = makeObjectId();
    const mockLog = {
      toJSON: () => ({
        id: logId,
        actorId: { id: adminId, fullName: 'Test ADMIN', email: 'admin@assetops.local', role: ROLES.ADMIN },
        actorRole: ROLES.ADMIN,
        actionType: 'ASSET_CREATED',
        entityType: AUDIT_ENTITY_TYPE.ASSET,
        entityId: makeObjectId(),
        summary: 'Created asset MacBook Pro (AST-1001)',
        metadata: { assetTag: 'AST-1001' },
        createdAt: new Date().toISOString(),
      }),
    };

    const queryChain = {
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue([mockLog]),
    };

    jest.spyOn(AuditLog, 'find').mockReturnValue(queryChain as never);
    jest.spyOn(AuditLog, 'countDocuments').mockResolvedValue(1 as never);

    const res = await request(app)
      .get('/api/v1/history?page=1&limit=25&category=asset')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.totalItems).toBe(1);
  });

  it('returns history summary counts via GET /history/summary', async () => {
    jest.spyOn(AuditLog, 'aggregate').mockResolvedValue([
      {
        totalHistory: 10,
        assetActions: 5,
        employeeActions: 2,
        allocationActions: 3,
      },
    ] as never);

    const res = await request(app)
      .get('/api/v1/history/summary')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      totalHistory: 10,
      assetActions: 5,
      employeeActions: 2,
      allocationActions: 3,
    });
  });

  it('blocks EMPLOYEE from viewing another user audit log entry (403)', async () => {
    const logId = makeObjectId();
    const mockLog = {
      _id: logId,
      actorId: { _id: otherEmployeeId },
      toJSON: () => ({ id: logId }),
    };

    jest.spyOn(AuditLog, 'findById').mockReturnValue({
      populate: jest.fn().mockResolvedValue(mockLog),
    } as never);

    const res = await request(app)
      .get(`/api/v1/history/${logId}`)
      .set('Authorization', `Bearer ${employeeToken}`);

    expect(res.status).toBe(403);
  });

  it('allows ADMIN to fetch full audit log details via GET /history/:id', async () => {
    const logId = makeObjectId();
    const mockLog = {
      _id: logId,
      actorId: { _id: adminId, fullName: 'Test ADMIN' },
      toJSON: () => ({
        id: logId,
        actionType: 'ASSET_ALLOCATED',
        summary: 'Allocated ThinkPad X1',
        metadata: { assetTag: 'AST-2001' },
      }),
    };

    jest.spyOn(AuditLog, 'findById').mockReturnValue({
      populate: jest.fn().mockResolvedValue(mockLog),
    } as never);

    const res = await request(app)
      .get(`/api/v1/history/${logId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.actionType).toBe('ASSET_ALLOCATED');
  });

  it('marks a single history notification as read via PATCH /history/:id/read', async () => {
    const logId = makeObjectId();
    const mockLog = {
      _id: logId,
      toJSON: () => ({
        id: logId,
        logCode: 'ACT-1234',
        readBy: [adminId],
      }),
    };

    jest.spyOn(AuditLog, 'findOneAndUpdate').mockReturnValue({
      populate: jest.fn().mockResolvedValue(mockLog),
    } as never);

    const res = await request(app)
      .patch(`/api/v1/history/${logId}/read`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.isUnread).toBe(false);
    expect(res.body.data.logCode).toBe('ACT-1234');
  });

  it('marks all history notifications as read via PATCH /history/read-all', async () => {
    jest.spyOn(AuditLog, 'updateMany').mockResolvedValue({ modifiedCount: 4 } as never);

    const res = await request(app)
      .patch('/api/v1/history/read-all')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.modifiedCount).toBe(4);
  });
});
