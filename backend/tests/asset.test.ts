import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app';
import { ROLES } from '../src/constants/roles';
import { ASSET_STATUS } from '../src/constants/statuses';
import { Asset } from '../src/models/Asset.model';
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
    preferences: { themeColor: 'blue', darkMode: false, language: 'en' },
    toJSON() {
      return {
        id,
        employeeCode: this.employeeCode,
        fullName: this.fullName,
        email: this.email,
        role: this.role,
        isActive: this.isActive,
        preferences: this.preferences,
      };
    },
  };
}

describe('Asset Inventory APIs (/api/v1/assets)', () => {
  const adminId = makeObjectId();
  const managerId = makeObjectId();
  const employeeId = makeObjectId();

  const adminToken = signAccessToken({ sub: adminId, role: ROLES.ADMIN, email: 'admin@assetops.local' });
  const managerToken = signAccessToken({ sub: managerId, role: ROLES.MANAGER, email: 'manager@assetops.local' });
  const employeeToken = signAccessToken({ sub: employeeId, role: ROLES.EMPLOYEE, email: 'employee@assetops.local' });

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
    const res = await request(app).get('/api/v1/assets');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('blocks EMPLOYEE role from listing, creating, updating, bulk-updating, and deleting assets (403)', async () => {
    const assetId = makeObjectId();

    const listRes = await request(app)
      .get('/api/v1/assets')
      .set('Authorization', `Bearer ${employeeToken}`);
    expect(listRes.status).toBe(403);

    const createRes = await request(app)
      .post('/api/v1/assets')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({
        name: 'MacBook Pro',
        category: 'Laptop',
        serialNumber: 'MBP-12345',
        purchaseDate: '2025-01-10',
        location: 'Headquarters',
      });
    expect(createRes.status).toBe(403);

    const patchRes = await request(app)
      .patch(`/api/v1/assets/${assetId}`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ name: 'Updated Name' });
    expect(patchRes.status).toBe(403);

    const bulkRes = await request(app)
      .patch('/api/v1/assets/bulk-status')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ assetIds: [assetId], status: ASSET_STATUS.RETIRED });
    expect(bulkRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/v1/assets/${assetId}`)
      .set('Authorization', `Bearer ${employeeToken}`);
    expect(deleteRes.status).toBe(403);
  });

  it('allows MANAGER to list assets with pagination metadata', async () => {
    const mockAsset = {
      toJSON: () => ({
        id: makeObjectId(),
        assetTag: 'AST-1001',
        name: 'Dell Latitude 5440',
        category: 'Laptop',
        serialNumber: 'DL-5440-001',
        status: ASSET_STATUS.AVAILABLE,
        location: 'Headquarters',
      }),
    };

    const queryChain = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue([mockAsset]),
    };

    jest.spyOn(Asset, 'find').mockReturnValue(queryChain as never);
    jest.spyOn(Asset, 'countDocuments').mockResolvedValue(1 as never);

    const res = await request(app)
      .get('/api/v1/assets?page=1&limit=10&status=AVAILABLE')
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

  it('creates an asset with generated qrUrl and rejects direct MAINTENANCE status', async () => {
    const badRes = await request(app)
      .post('/api/v1/assets')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Dell Monitor',
        category: 'Monitor',
        serialNumber: 'MON-001',
        purchaseDate: '2025-02-01',
        location: 'Headquarters',
        status: ASSET_STATUS.MAINTENANCE,
      });

    expect(badRes.status).toBe(400);
    expect(badRes.body.success).toBe(false);

    jest.spyOn(Asset, 'findOne').mockResolvedValue(null as never);
    jest.spyOn(Asset, 'exists').mockResolvedValue(null as never);
    jest.spyOn(Asset.prototype, 'save').mockImplementation(function (this: Record<string, unknown>) {
      return Promise.resolve(this as never);
    });

    const okRes = await request(app)
      .post('/api/v1/assets')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        assetTag: 'AST-2026',
        name: 'ThinkPad X1 Carbon',
        category: 'Laptop',
        brand: 'Lenovo',
        model: 'Gen 11',
        serialNumber: 'TP-X1-9988',
        purchaseDate: '2025-03-01',
        purchaseCost: 1850,
        location: 'New York Office',
      });

    expect(okRes.status).toBe(201);
    expect(okRes.body.success).toBe(true);
    expect(okRes.body.data.assetTag).toBe('AST-2026');
    expect(okRes.body.data.qrUrl).toContain('/assets/');
    expect(okRes.body.data.qrUrl).toContain('scan=true');
  });

  it('rejects PATCH /assets/:id with status MAINTENANCE (400 Maintenance Lock Rule)', async () => {
    const assetId = makeObjectId();
    jest.spyOn(Asset, 'findById').mockResolvedValue({
      _id: assetId,
      assetTag: 'AST-1042',
      status: ASSET_STATUS.AVAILABLE,
    } as never);

    const res = await request(app)
      .patch(`/api/v1/assets/${assetId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: ASSET_STATUS.MAINTENANCE });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('MAINTENANCE');
  });

  it('enforces bulk-status restriction to AVAILABLE / RETIRED', async () => {
    const assetId = makeObjectId();

    const invalidStatusRes = await request(app)
      .patch('/api/v1/assets/bulk-status')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assetIds: [assetId], status: ASSET_STATUS.MAINTENANCE });

    expect(invalidStatusRes.status).toBe(400);

    const findChain = {
      select: jest.fn().mockResolvedValue([]),
    };
    jest.spyOn(Asset, 'find').mockReturnValue(findChain as never);
    jest.spyOn(Asset, 'updateMany').mockResolvedValue({
      matchedCount: 1,
      modifiedCount: 1,
    } as never);

    const validRes = await request(app)
      .patch('/api/v1/assets/bulk-status')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ assetIds: [assetId], status: ASSET_STATUS.RETIRED });

    expect(validRes.status).toBe(200);
    expect(validRes.body.success).toBe(true);
    expect(validRes.body.data.modifiedCount).toBe(1);
  });

  it('blocks DELETE /assets/:id for MANAGER (403) and blocks deleting ALLOCATED asset for ADMIN (400)', async () => {
    const assetId = makeObjectId();

    const managerRes = await request(app)
      .delete(`/api/v1/assets/${assetId}`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(managerRes.status).toBe(403);

    jest.spyOn(Asset, 'findById').mockResolvedValue({
      _id: assetId,
      assetTag: 'AST-1099',
      name: 'MacBook Air',
      status: ASSET_STATUS.ALLOCATED,
    } as never);

    const allocatedRes = await request(app)
      .delete(`/api/v1/assets/${assetId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(allocatedRes.status).toBe(400);
    expect(allocatedRes.body.message).toContain('ALLOCATED');
  });

  it('returns 400 for invalid MongoDB ObjectId on GET /assets/:id', async () => {
    const res = await request(app)
      .get('/api/v1/assets/not-a-valid-id')
      .set('Authorization', `Bearer ${employeeToken}`);

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
