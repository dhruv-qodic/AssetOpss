import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../src/app';
import { ROLES } from '../src/constants/roles';
import { EMPLOYEE_STATUS, EMPLOYMENT_TYPE } from '../src/constants/statuses';
import { AuditLog } from '../src/models/AuditLog.model';
import { User } from '../src/models/User.model';
import { DEFAULT_EMPLOYEE_PASSWORD } from '../src/modules/employees/employee.service';
import { signAccessToken } from '../src/utils/jwt';

function makeObjectId(): string {
  return new mongoose.Types.ObjectId().toString();
}

function makeMockUser(
  role: (typeof ROLES)[keyof typeof ROLES],
  id = makeObjectId(),
  overrides: Record<string, unknown> = {},
) {
  const fullName = String(overrides.fullName ?? `Test ${role}`);
  const parts = fullName.split(/\s+/);
  const status = String(overrides.status ?? EMPLOYEE_STATUS.ACTIVE);
  const isActive = overrides.isActive !== undefined ? Boolean(overrides.isActive) : status === 'active';

  return {
    _id: id,
    id,
    employeeCode: String(overrides.employeeCode ?? 'EMP-1001'),
    firstName: String(overrides.firstName ?? parts[0] ?? 'Test'),
    lastName: String(overrides.lastName ?? parts.slice(1).join(' ')),
    fullName,
    email: String(overrides.email ?? `${role.toLowerCase()}@assetops.local`),
    role,
    department: String(overrides.department ?? 'IT'),
    designation: String(overrides.designation ?? 'Engineer'),
    phone: String(overrides.phone ?? '+1 (555) 010-0001'),
    status,
    isActive,
    employmentType: String(overrides.employmentType ?? EMPLOYMENT_TYPE.FULL_TIME),
    location: String(overrides.location ?? 'Headquarters'),
    avatar: overrides.avatar,
    preferences: { themeColor: 'blue', darkMode: false, language: 'en' },
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    save: jest.fn().mockResolvedValue(true),
    toJSON() {
      return {
        id,
        employeeCode: this.employeeCode,
        firstName: this.firstName,
        lastName: this.lastName,
        fullName: this.fullName,
        email: this.email,
        role: this.role,
        department: this.department,
        designation: this.designation,
        phone: this.phone,
        status: this.status,
        isActive: this.isActive,
        employmentType: this.employmentType,
        location: this.location,
        avatar: this.avatar,
        preferences: this.preferences,
        createdAt: this.createdAt,
        updatedAt: this.updatedAt,
      };
    },
  };
}

describe('Employee Management APIs (/api/v1/employees)', () => {
  const adminId = makeObjectId();
  const managerId = makeObjectId();
  const viewerId = makeObjectId();
  const employeeId = makeObjectId();

  const adminToken = signAccessToken({ sub: adminId, role: ROLES.ADMIN, email: 'admin@assetops.local' });
  const managerToken = signAccessToken({ sub: managerId, role: ROLES.MANAGER, email: 'manager@assetops.local' });
  const viewerToken = signAccessToken({ sub: viewerId, role: ROLES.VIEWER, email: 'viewer@assetops.local' });
  const employeeToken = signAccessToken({ sub: employeeId, role: ROLES.EMPLOYEE, email: 'employee@assetops.local' });

  beforeEach(() => {
    jest.restoreAllMocks();
    jest.spyOn(AuditLog, 'create').mockResolvedValue({} as never);
    jest.spyOn(User, 'findById').mockImplementation((id: unknown) => {
      const strId = String(id);
      if (strId === adminId) return Promise.resolve(makeMockUser(ROLES.ADMIN, adminId)) as never;
      if (strId === managerId) return Promise.resolve(makeMockUser(ROLES.MANAGER, managerId)) as never;
      if (strId === viewerId) return Promise.resolve(makeMockUser(ROLES.VIEWER, viewerId)) as never;
      if (strId === employeeId) return Promise.resolve(makeMockUser(ROLES.EMPLOYEE, employeeId)) as never;
      return Promise.resolve(null) as never;
    });
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/employees');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('blocks EMPLOYEE and VIEWER roles from all employee directory endpoints (403)', async () => {
    const targetId = makeObjectId();

    for (const token of [employeeToken, viewerToken]) {
      const listRes = await request(app)
        .get('/api/v1/employees')
        .set('Authorization', `Bearer ${token}`);
      expect(listRes.status).toBe(403);

      const statsRes = await request(app)
        .get('/api/v1/employees/stats')
        .set('Authorization', `Bearer ${token}`);
      expect(statsRes.status).toBe(403);

      const detailRes = await request(app)
        .get(`/api/v1/employees/${targetId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(detailRes.status).toBe(403);

      const createRes = await request(app)
        .post('/api/v1/employees')
        .set('Authorization', `Bearer ${token}`)
        .send({
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@assetops.com',
          department: 'IT',
          position: 'Engineer',
        });
      expect(createRes.status).toBe(403);
    }
  });

  it('allows MANAGER to list and view employees, but blocks create, bulk, update, and delete (403)', async () => {
    const mockEmp = makeMockUser(ROLES.EMPLOYEE, makeObjectId(), {
      employeeCode: 'E001',
      firstName: 'John',
      lastName: 'Doe',
      fullName: 'John Doe',
      email: 'john@assetops.com',
    });

    const queryChain = {
      sort: jest.fn().mockReturnThis(),
      skip: jest.fn().mockReturnThis(),
      limit: jest.fn().mockResolvedValue([mockEmp]),
    };

    jest.spyOn(User, 'find').mockReturnValue(queryChain as never);
    jest.spyOn(User, 'countDocuments').mockResolvedValue(1 as never);

    const listRes = await request(app)
      .get('/api/v1/employees')
      .set('Authorization', `Bearer ${managerToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.success).toBe(true);
    expect(listRes.body.data).toHaveLength(1);
    expect(listRes.body.pagination.totalItems).toBe(1);

    const createRes = await request(app)
      .post('/api/v1/employees')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john2@assetops.com',
        department: 'IT',
        position: 'Engineer',
      });
    expect(createRes.status).toBe(403);

    const bulkRes = await request(app)
      .post('/api/v1/employees/bulk')
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ employees: [] });
    expect(bulkRes.status).toBe(403);

    const patchRes = await request(app)
      .patch(`/api/v1/employees/${mockEmp.id}`)
      .set('Authorization', `Bearer ${managerToken}`)
      .send({ department: 'Finance' });
    expect(patchRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/v1/employees/${mockEmp.id}`)
      .set('Authorization', `Bearer ${managerToken}`);
    expect(deleteRes.status).toBe(403);
  });

  it('allows ADMIN to create an employee with default portal password and lets that employee log in', async () => {
    const createdId = makeObjectId();
    const hashedDefaultPassword = await bcrypt.hash(DEFAULT_EMPLOYEE_PASSWORD, 10);

    jest.spyOn(User, 'findOne').mockResolvedValue(null as never);
    jest.spyOn(User, 'exists').mockResolvedValue(null as never);
    const createSpy = jest.spyOn(User, 'create').mockImplementation((doc: unknown) => {
      const payload = doc as Record<string, unknown>;
      return Promise.resolve(
        makeMockUser(ROLES.EMPLOYEE, createdId, {
          ...payload,
        }),
      ) as never;
    });

    const createRes = await request(app)
      .post('/api/v1/employees')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        employeeId: 'E150',
        firstName: 'Riya',
        lastName: 'Mehta',
        email: 'riya.mehta@assetops.com',
        phone: '+1 (555) 123-4567',
        department: 'IT',
        position: 'Product Engineer',
        status: 'active',
        type: 'full-time',
        location: 'Headquarters',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.success).toBe(true);
    expect(createRes.body.data.employeeCode).toBe('E150');
    expect(createRes.body.data.role).toBe(ROLES.EMPLOYEE);
    expect(createRes.body.data.isActive).toBe(true);
    expect(createSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        employeeCode: 'E150',
        email: 'riya.mehta@assetops.com',
        passwordHash: DEFAULT_EMPLOYEE_PASSWORD,
        role: ROLES.EMPLOYEE,
        isActive: true,
      }),
    );

    // Verify the newly created employee can log in to the Employee Portal via /auth/login
    const loginUserDoc = {
      ...makeMockUser(ROLES.EMPLOYEE, createdId, {
        employeeCode: 'E150',
        fullName: 'Riya Mehta',
        email: 'riya.mehta@assetops.com',
        isActive: true,
      }),
      passwordHash: hashedDefaultPassword,
      comparePassword: (candidate: string) => bcrypt.compare(candidate, hashedDefaultPassword),
    };

    jest.spyOn(User, 'findOne').mockReturnValue({
      select: jest.fn().mockResolvedValue(loginUserDoc),
    } as never);

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      email: 'riya.mehta@assetops.com',
      password: DEFAULT_EMPLOYEE_PASSWORD,
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data.accessToken).toBeDefined();
    expect(loginRes.body.data.user.role).toBe(ROLES.EMPLOYEE);
    expect(loginRes.body.data.user.employeeCode).toBe('E150');
  });

  it('returns 409 when creating an employee with a duplicate email', async () => {
    jest.spyOn(User, 'findOne').mockResolvedValue(makeMockUser(ROLES.EMPLOYEE) as never);

    const res = await request(app)
      .post('/api/v1/employees')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        firstName: 'Duplicate',
        lastName: 'User',
        email: 'employee@assetops.local',
        department: 'IT',
        position: 'Developer',
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('allows ADMIN to soft-deactivate an employee via DELETE /employees/:id', async () => {
    const targetId = makeObjectId();
    const mockEmp = makeMockUser(ROLES.EMPLOYEE, targetId, {
      employeeCode: 'E099',
      email: 'target@assetops.com',
      status: 'active',
      isActive: true,
    });

    jest.spyOn(User, 'findById').mockImplementation((id: unknown) => {
      const strId = String(id);
      if (strId === adminId) return Promise.resolve(makeMockUser(ROLES.ADMIN, adminId)) as never;
      if (strId === targetId) return Promise.resolve(mockEmp) as never;
      return Promise.resolve(null) as never;
    });

    const res = await request(app)
      .delete(`/api/v1/employees/${targetId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mockEmp.isActive).toBe(false);
    expect(mockEmp.status).toBe(EMPLOYEE_STATUS.INACTIVE);
    expect(mockEmp.save).toHaveBeenCalled();
  });
});
