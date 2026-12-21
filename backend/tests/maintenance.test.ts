import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import { ROLES } from '../src/constants/roles';
import {
  ASSET_STATUS,
  EMPLOYEE_STATUS,
  PRIORITY_LEVELS,
  TICKET_STATUS,
} from '../src/constants/statuses';
import { Allocation } from '../src/models/Allocation.model';
import { Asset } from '../src/models/Asset.model';
import { AuditLog } from '../src/models/AuditLog.model';
import { Ticket } from '../src/models/Ticket.model';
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

describe('Maintenance Tickets APIs (/api/v1/maintenance)', () => {
  const adminId = makeObjectId();
  const managerId = makeObjectId();
  const employeeId = makeObjectId();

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
      return Promise.resolve(null) as never;
    });
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/maintenance');
    expect(res.status).toBe(401);
  });

  it('blocks EMPLOYEE from updating or deleting maintenance tickets (403)', async () => {
    const ticketId = makeObjectId();

    const patchRes = await request(app)
      .patch(`/api/v1/maintenance/${ticketId}`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ status: TICKET_STATUS.IN_PROGRESS });
    expect(patchRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/v1/maintenance/${ticketId}`)
      .set('Authorization', `Bearer ${employeeToken}`);
    expect(deleteRes.status).toBe(403);
  });

  it('lists maintenance tickets with pagination metadata', async () => {
    const ticketId = makeObjectId();
    const mockTicket = {
      toJSON: () => ({
        id: ticketId,
        ticketCode: 'TKT-2026-101',
        issueTitle: 'Battery swelling',
        status: TICKET_STATUS.OPEN,
        priority: PRIORITY_LEVELS.HIGH,
      }),
    };

    const queryChain = {
      populate: jest.fn().mockReturnThis(),
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue([mockTicket]),
    };

    jest.spyOn(Ticket, 'find').mockReturnValue(queryChain as never);
    jest.spyOn(Ticket, 'countDocuments').mockResolvedValue(1 as never);

    const res = await request(app)
      .get('/api/v1/maintenance?page=1&limit=10')
      .set('Authorization', `Bearer ${managerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.totalItems).toBe(1);
  });

  it('creates a maintenance ticket and atomically sets Asset.status to MAINTENANCE (201)', async () => {
    const assetId = makeObjectId();
    const ticketId = makeObjectId();

    const mockAsset = {
      _id: assetId,
      assetTag: 'AST-1042',
      name: 'MacBook Pro 14',
      status: ASSET_STATUS.AVAILABLE,
      save: jest.fn().mockResolvedValue(true),
    };

    jest.spyOn(Asset, 'findById').mockResolvedValue(mockAsset as never);
    jest.spyOn(Ticket, 'findOne').mockResolvedValue(null as never);
    jest.spyOn(Ticket, 'exists').mockResolvedValue(null as never);
    jest.spyOn(Ticket, 'create').mockResolvedValue([{ _id: ticketId }] as never);

    const populatedTicket = {
      toJSON: () => ({
        id: ticketId,
        ticketCode: 'TKT-2026-404',
        issueTitle: 'Screen flickering',
        status: TICKET_STATUS.OPEN,
        assetId: { id: assetId, assetTag: 'AST-1042', status: ASSET_STATUS.MAINTENANCE },
      }),
    };

    jest.spyOn(Ticket, 'findById').mockReturnValue({
      populate: jest.fn().mockReturnThis(),
      then: (resolve: (val: unknown) => void) => Promise.resolve(populatedTicket).then(resolve),
    } as never);

    const res = await request(app)
      .post('/api/v1/maintenance')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        assetId,
        issueTitle: 'Screen flickering',
        description: 'Display flickers intermittently',
        priority: PRIORITY_LEVELS.HIGH,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(mockAsset.status).toBe(ASSET_STATUS.MAINTENANCE);
    expect(mockAsset.save).toHaveBeenCalled();
  });

  it('rejects duplicate active maintenance ticket for same asset (409)', async () => {
    const assetId = makeObjectId();
    jest.spyOn(Asset, 'findById').mockResolvedValue({
      _id: assetId,
      assetTag: 'AST-1042',
      status: ASSET_STATUS.MAINTENANCE,
    } as never);
    jest.spyOn(Ticket, 'findOne').mockResolvedValue({
      _id: makeObjectId(),
      ticketCode: 'TKT-2026-101',
      status: TICKET_STATUS.OPEN,
    } as never);

    const res = await request(app)
      .post('/api/v1/maintenance')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assetId, issueTitle: 'Another issue' });

    expect(res.status).toBe(409);
  });

  it('updates ticket to IN_PROGRESS and COMPLETED, restoring Asset.status to AVAILABLE', async () => {
    const ticketId = makeObjectId();
    const assetId = makeObjectId();

    const mockTicket = {
      _id: ticketId,
      ticketCode: 'TKT-2026-500',
      assetId,
      status: TICKET_STATUS.OPEN,
      previousAssetStatus: ASSET_STATUS.AVAILABLE,
      resolvedAt: null as Date | null,
      save: jest.fn().mockResolvedValue(true),
    };

    const mockAsset = {
      _id: assetId,
      assetTag: 'AST-500',
      status: ASSET_STATUS.MAINTENANCE,
      save: jest.fn().mockResolvedValue(true),
    };

    const populatedCompleted = {
      toJSON: () => ({
        id: ticketId,
        ticketCode: 'TKT-2026-500',
        status: TICKET_STATUS.COMPLETED,
      }),
    };

    jest
      .spyOn(Ticket, 'findById')
      .mockResolvedValueOnce(mockTicket as never)
      .mockReturnValueOnce({
        populate: jest.fn().mockReturnThis(),
        then: (resolve: (val: unknown) => void) => Promise.resolve(populatedCompleted).then(resolve),
      } as never);
    jest.spyOn(Asset, 'findById').mockResolvedValue(mockAsset as never);
    jest.spyOn(Ticket, 'findOne').mockResolvedValue(null as never);
    jest.spyOn(Allocation, 'findOne').mockResolvedValue(null as never);

    const res = await request(app)
      .patch(`/api/v1/maintenance/${ticketId}`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ status: TICKET_STATUS.COMPLETED });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockTicket.status).toBe(TICKET_STATUS.COMPLETED);
    expect(mockTicket.resolvedAt).toBeInstanceOf(Date);
    expect(mockAsset.status).toBe(ASSET_STATUS.AVAILABLE);
    expect(mockAsset.save).toHaveBeenCalled();
  });

  it('deletes an active ticket and restores Asset.status to ALLOCATED if an active allocation exists', async () => {
    const ticketId = makeObjectId();
    const assetId = makeObjectId();

    const mockTicket = {
      _id: ticketId,
      ticketCode: 'TKT-2026-600',
      assetId,
      status: TICKET_STATUS.IN_PROGRESS,
      previousAssetStatus: ASSET_STATUS.ALLOCATED,
      deleteOne: jest.fn().mockResolvedValue(true),
    };

    const mockAsset = {
      _id: assetId,
      assetTag: 'AST-600',
      status: ASSET_STATUS.MAINTENANCE,
      save: jest.fn().mockResolvedValue(true),
    };

    jest.spyOn(Ticket, 'findById').mockResolvedValue(mockTicket as never);
    jest.spyOn(Ticket, 'findOne').mockResolvedValue(null as never);
    jest.spyOn(Asset, 'findById').mockResolvedValue(mockAsset as never);
    jest.spyOn(Allocation, 'findOne').mockResolvedValue({ _id: makeObjectId() } as never);

    const res = await request(app)
      .delete(`/api/v1/maintenance/${ticketId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockAsset.status).toBe(ASSET_STATUS.ALLOCATED);
    expect(mockTicket.deleteOne).toHaveBeenCalled();
  });
});
