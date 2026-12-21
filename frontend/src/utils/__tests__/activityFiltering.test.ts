import { describe, it, expect } from 'vitest';
import {
  isEmployeeActivity,
  getEmployeeHistoryRecords,
  filterNotificationsForUser,
  getAssignedAssetIdSet,
  getUserRequestIdSet,
} from '../activityFiltering';
import type { HistoryRecord } from '@/types/activity';
import type { User } from '@/types/auth';
import type { Asset } from '@/types/asset';
import type { EmployeeAssetRequest } from '@/types/employeePortal';

const mockEmployeeUser: User = {
  id: 'usr_emp_01',
  employeeId: 'EMP-1001',
  name: 'John Doe',
  email: 'john.doe@company.com',
  role: 'EMPLOYEE',
  department: 'Engineering',
  location: 'Headquarters',
};

const mockAdminUser: User = {
  id: 'usr_admin_01',
  name: 'Admin Boss',
  email: 'admin@assetops.com',
  role: 'ADMIN',
};

const mockOtherEmployeeUser: User = {
  id: 'usr_emp_02',
  employeeId: 'EMP-1002',
  name: 'Jane Smith',
  email: 'jane.smith@company.com',
  role: 'EMPLOYEE',
};

const mockAsset: Asset = {
  id: 'ast_laptop_01',
  assetId: 'AST-5001',
  name: 'MacBook Pro 16',
  category: 'Laptop',
  status: 'Allocated',
  location: 'Headquarters',
  assignedTo: {
    id: 'usr_emp_01',
    name: 'John Doe',
    email: 'john.doe@company.com',
    employeeId: 'EMP-1001',
  },
  serialNumber: 'SN-12345',
  purchaseDate: '2023-01-01',
  purchaseCost: 2500,
  warrantyExpiry: '2026-12-01',
  createdAt: '2023-01-01T00:00:00Z',
  updatedAt: '2023-01-01T00:00:00Z',
};

const mockRequest: EmployeeAssetRequest = {
  id: 'req_001',
  requestId: 'REQ-1001',
  employeeId: 'EMP-1001',
  employeeName: 'John Doe',
  employeeEmail: 'john.doe@company.com',
  department: 'Engineering',
  type: 'NEW_HARDWARE',
  workflowMode: 'NEW_ASSET',
  title: 'Need 4K Monitor',
  description: 'For dev setup',
  status: 'PENDING',
  priority: 'MEDIUM',
  isReviewed: false,
  isActionTaken: false,
  isResolved: false,
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

describe('activityFiltering Utilities', () => {
  it('correctly maps assigned asset IDs for employee', () => {
    const assetSet = getAssignedAssetIdSet(mockEmployeeUser, [mockAsset]);
    expect(assetSet.has('ast_laptop_01')).toBe(true);
    expect(assetSet.has('ast-5001')).toBe(true);
  });

  it('correctly maps user request IDs for employee', () => {
    const requestSet = getUserRequestIdSet(mockEmployeeUser, [mockRequest]);
    expect(requestSet.has('req_001')).toBe(true);
    expect(requestSet.has('req-1001')).toBe(true);
  });

  it('identifies employee activity when actor is the employee', () => {
    const activity: HistoryRecord = {
      id: 'HIST-1',
      category: 'asset',
      action: 'Asset Requested',
      actionType: 'asset_created',
      title: 'Requested External Monitor',
      description: 'Employee requested new hardware',
      entityName: 'Dell Monitor',
      entityId: 'REQ-1001',
      entityType: 'Asset',
      actor: {
        name: 'John Doe',
        email: 'john.doe@company.com',
        role: 'Employee',
        avatarInitials: 'JD',
      },
      timestamp: '2024-01-01T10:00:00Z',
    };

    expect(isEmployeeActivity(activity, mockEmployeeUser)).toBe(true);
    expect(isEmployeeActivity(activity, mockOtherEmployeeUser)).toBe(false);
  });

  it('identifies employee activity when metadata specifies employeeId or employeeEmail', () => {
    const activity: HistoryRecord = {
      id: 'HIST-2',
      category: 'asset',
      action: 'Request Reviewed',
      actionType: 'asset_updated',
      title: 'Request REQ-1001 Approved',
      description: 'Admin approved request',
      entityName: 'Dell Monitor',
      entityId: 'REQ-1001',
      entityType: 'Asset',
      actor: {
        name: 'IT Admin',
        email: 'admin@assetops.com',
        role: 'IT Administrator',
        avatarInitials: 'IA',
      },
      timestamp: '2024-01-01T11:00:00Z',
      metadata: {
        requestId: 'REQ-1001',
        employeeId: 'EMP-1001',
        employeeEmail: 'john.doe@company.com',
      },
    };

    expect(isEmployeeActivity(activity, mockEmployeeUser)).toBe(true);
    expect(isEmployeeActivity(activity, mockOtherEmployeeUser)).toBe(false);
  });

  it('filters notifications for Admin vs Employee', () => {
    const employeeActivity: HistoryRecord = {
      id: 'HIST-EMP',
      category: 'asset',
      action: 'Asset Requested',
      actionType: 'asset_created',
      title: 'Requested New Asset',
      description: 'Requisition submitted',
      entityName: 'Dell Monitor',
      entityId: 'REQ-1001',
      entityType: 'Asset',
      actor: {
        name: 'John Doe',
        email: 'john.doe@company.com',
        role: 'Employee',
        avatarInitials: 'JD',
      },
      timestamp: '2024-01-01T10:00:00Z',
    };

    const adminOnlyActivity: HistoryRecord = {
      id: 'HIST-ADM',
      category: 'asset',
      action: 'Hardware Added',
      actionType: 'asset_created',
      title: 'Added Server Rack to Pool',
      description: 'New inventory added',
      entityName: 'Server Rack X1',
      entityId: 'AST-9999',
      entityType: 'Asset',
      actor: {
        name: 'Dhruv Faldu',
        email: 'admin@assetops.com',
        role: 'IT Administrator',
        avatarInitials: 'DF',
      },
      timestamp: '2024-01-01T09:00:00Z',
    };

    const allActivities = [employeeActivity, adminOnlyActivity];

    // Admin sees all
    const adminNotifications = filterNotificationsForUser(allActivities, mockAdminUser);
    expect(adminNotifications.length).toBe(2);

    // Employee sees only their activity
    const employeeNotifications = filterNotificationsForUser(
      allActivities,
      mockEmployeeUser,
      [mockAsset],
      [mockRequest],
    );
    expect(employeeNotifications.length).toBe(1);
    expect(employeeNotifications[0].id).toBe('HIST-EMP');

    // getEmployeeHistoryRecords behaves identically for employee
    const history = getEmployeeHistoryRecords(
      allActivities,
      mockEmployeeUser,
      [mockAsset],
      [mockRequest],
    );
    expect(history.length).toBe(1);
    expect(history[0].id).toBe('HIST-EMP');
  });
});
