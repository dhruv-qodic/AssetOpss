import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as requestService from '@/services/requestService';
import { useAuthStore } from '@/store/useAuthStore';
import { useActivityStore } from '@/store/useActivityStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { getEmployeeHistoryRecords, filterNotificationsForUser } from '@/utils/activityFiltering';
import { syncEmployeeProfileUpdate } from '@/utils/employeeProfile';

describe('Employee Activity Logging & History Audit Trail', () => {
  const mockEmployee = {
    id: 'usr_emp_100',
    employeeId: 'EMP-100',
    name: 'Sarah Connor',
    email: 'sarah.connor@company.com',
    role: 'EMPLOYEE' as const,
    department: 'Security & Operations',
    position: 'Security Specialist',
    location: 'Cyberdyne Branch',
  };

  beforeEach(() => {
    useActivityStore.getState().clearActivities();
    useAssetStore.setState({ assets: [] });
    useEmployeeStore.setState({ employees: [] });
    useEmployeePortalStore.setState({ requests: [] });
    vi.restoreAllMocks();
    vi.spyOn(requestService, 'createRequestApi').mockImplementation(async (input) => {
      const now = new Date().toISOString();
      return {
        id: `req_${Math.random().toString(36).slice(2)}`,
        requestId: 'REQ-1001',
        employeeId: mockEmployee.employeeId,
        employeeName: mockEmployee.name,
        employeeEmail: mockEmployee.email,
        department: mockEmployee.department,
        type: input.type,
        workflowMode: input.workflowMode || 'NEW_ASSET',
        issueCategory: input.issueCategory,
        title: input.title,
        description: input.description,
        assetId: input.assetId,
        assetName: input.assetName,
        priority: input.priority || 'MEDIUM',
        status: 'PENDING',
        isReviewed: false,
        isActionTaken: false,
        isResolved: false,
        createdAt: now,
        updatedAt: now,
      };
    });
    vi.spyOn(requestService, 'reviewRequestApi').mockImplementation(async (id, notes) => ({
      ...(useEmployeePortalStore.getState().requests.find((r) => r.id === id)!),
      isReviewed: true,
      reviewNotes: notes,
      status: 'REVIEWED',
    }));
    vi.spyOn(requestService, 'resolveRequestApi').mockImplementation(async (id, notes) => ({
      ...(useEmployeePortalStore.getState().requests.find((r) => r.id === id)!),
      isReviewed: true,
      isActionTaken: true,
      isResolved: true,
      resolutionNotes: notes,
      status: 'RESOLVED',
    }));
    useAuthStore.setState({
      user: mockEmployee,
      isAuthenticated: true,
    });
  });

  it('logs activity when an employee requests a new asset and displays it in employee history', async () => {
    const portalStore = useEmployeePortalStore.getState();

    // Employee requests a new asset
    const newReq = await portalStore.createRequest(
      {
        type: 'NEW_HARDWARE',
        workflowMode: 'NEW_ASSET',
        title: 'Need High Performance Laptop',
        description: 'For security scanning operations',
        priority: 'HIGH',
        assetId: 'AST-7001',
        assetName: 'Dell Precision Workstation',
      },
      {
        id: mockEmployee.id,
        name: mockEmployee.name,
        email: mockEmployee.email,
        employeeId: mockEmployee.employeeId,
        department: mockEmployee.department,
      },
    );

    expect(newReq.requestId).toBeDefined();

    // Verify activity logged in useActivityStore
    const activities = useActivityStore.getState().activities;
    expect(activities.length).toBe(1);

    const activity = activities[0];
    expect(activity.action).toBe('Asset Requested');
    expect(activity.title).toBe('Requested Dell Precision Workstation');
    expect(activity.actor.name).toBe('Sarah Connor');
    expect(activity.actor.email).toBe('sarah.connor@company.com');
    expect(activity.actor.role).toBe('Employee');
    expect(activity.metadata?.requestId).toBe(newReq.requestId);
    expect(activity.metadata?.workflowMode).toBe('NEW_ASSET');

    // Verify it appears in employee history records
    const employeeHistory = getEmployeeHistoryRecords(
      activities,
      mockEmployee,
      [],
      portalStore.requests,
    );
    expect(employeeHistory.length).toBe(1);
    expect(employeeHistory[0].title).toBe('Requested Dell Precision Workstation');
  });

  it('logs activity when an employee reports an issue and displays it in employee history', async () => {
    const portalStore = useEmployeePortalStore.getState();

    // Employee reports an issue
    const newReq = await portalStore.createRequest(
      {
        type: 'MAINTENANCE',
        workflowMode: 'REPORT_ISSUE',
        issueCategory: 'Hardware Malfunction',
        title: 'Keyboard Keys Unresponsive',
        description: 'Spacebar and enter keys do not register',
        priority: 'CRITICAL',
        assetId: 'AST-5500',
        assetName: 'ThinkPad T14',
      },
      {
        id: mockEmployee.id,
        name: mockEmployee.name,
        email: mockEmployee.email,
        employeeId: mockEmployee.employeeId,
        department: mockEmployee.department,
      },
    );

    expect(newReq.requestId).toBeDefined();

    const activities = useActivityStore.getState().activities;
    expect(activities.length).toBe(1);

    const activity = activities[0];
    expect(activity.action).toBe('Issue Reported');
    expect(activity.title).toBe('Issue Reported: Keyboard Keys Unresponsive');
    expect(activity.actor.name).toBe('Sarah Connor');
    expect(activity.metadata?.issueCategory).toBe('Hardware Malfunction');
    expect(activity.metadata?.priority).toBe('CRITICAL');
    expect(activity.metadata?.workflowMode).toBe('REPORT_ISSUE');

    // Verify employee history
    const employeeHistory = getEmployeeHistoryRecords(
      activities,
      mockEmployee,
      [],
      portalStore.requests,
    );
    expect(employeeHistory.length).toBe(1);
    expect(employeeHistory[0].action).toBe('Issue Reported');
  });

  it('logs activity when an employee returns an asset and displays it in employee history', () => {
    // Seed asset assigned to employee
    useAssetStore.setState({
      assets: [
        {
          id: 'ast_101',
          assetId: 'AST-101',
          name: 'MacBook Air M2',
          category: 'Laptop',
          status: 'Allocated',
          location: 'Cyberdyne Branch',
          assignedTo: {
            id: mockEmployee.id,
            name: mockEmployee.name,
            email: mockEmployee.email,
            employeeId: mockEmployee.employeeId,
          },
          serialNumber: 'SN-MBA-101',
          purchaseDate: '2023-01-01',
          purchaseCost: 1200,
          warrantyExpiry: '2026-12-01',
          createdAt: '2023-01-01T00:00:00Z',
          updatedAt: '2023-01-01T00:00:00Z',
        },
      ],
    });

    // Employee returns the hardware
    useActivityStore.getState().logActivity({
      type: 'asset_deallocated',
      category: 'allocation',
      actionType: 'allocation_returned',
      action: 'Hardware Returned by Employee',
      title: 'MacBook Air M2 Returned to Inventory Pool',
      description: 'Employee Sarah Connor initiated Return Asset.',
      entityName: 'MacBook Air M2 (AST-101)',
      entityId: 'AST-101',
      entityType: 'Asset',
      actor: {
        name: mockEmployee.name,
        email: mockEmployee.email,
        role: 'Employee',
        avatarInitials: 'SC',
      },
      metadata: {
        assetId: 'AST-101',
        employeeId: mockEmployee.employeeId,
        employeeEmail: mockEmployee.email,
      },
    });

    const activities = useActivityStore.getState().activities;
    expect(activities.length).toBe(1);
    expect(activities[0].action).toBe('Hardware Returned by Employee');

    // Verify employee history and notifications
    const employeeHistory = getEmployeeHistoryRecords(activities, mockEmployee);
    expect(employeeHistory.length).toBe(1);
    expect(employeeHistory[0].title).toBe('MacBook Air M2 Returned to Inventory Pool');
  });

  it('logs activity when an employee updates their profile and displays it in employee history', () => {
    // Initial employee record
    useEmployeeStore.setState({
      employees: [
        {
          id: mockEmployee.id,
          employeeId: mockEmployee.employeeId,
          firstName: 'Sarah',
          lastName: 'Connor',
          email: mockEmployee.email,
          phone: '+1 555-0199',
          department: mockEmployee.department,
          position: mockEmployee.position,
          status: 'active',
          type: 'full-time',
          location: mockEmployee.location,
          assignedAssets: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
    });

    // Employee updates profile
    const result = syncEmployeeProfileUpdate({
      displayName: 'Sarah Connor-Reese',
      email: 'sarah.connor@company.com',
      phone: '+1 555-9999',
      department: 'Special Operations',
      designation: 'Lead Security Specialist',
    });

    expect(result.success).toBe(true);

    const activities = useActivityStore.getState().activities;
    expect(activities.length).toBeGreaterThanOrEqual(1);

    const profileActivity = activities.find((a) => a.action === 'Profile Updated');
    expect(profileActivity).toBeDefined();
    expect(profileActivity?.title).toBe('Updated Sarah Connor-Reese Profile');
    expect(profileActivity?.actor.name).toBe('Sarah Connor-Reese');
    expect(profileActivity?.metadata?.employeeId).toBe('EMP-100');
    expect(profileActivity?.metadata?.employeeEmail).toBe('sarah.connor@company.com');

    // Verify employee history
    const employeeHistory = getEmployeeHistoryRecords(activities, mockEmployee);
    expect(employeeHistory.length).toBeGreaterThanOrEqual(1);
    expect(employeeHistory.some((a) => a.title === 'Updated Sarah Connor-Reese Profile')).toBe(
      true,
    );
  });

  it('logs activity when an admin reviews or resolves an employee request and surfaces it to employee', async () => {
    const portalStore = useEmployeePortalStore.getState();

    // 1. Employee creates request
    const req = await portalStore.createRequest(
      {
        type: 'NEW_HARDWARE',
        workflowMode: 'NEW_ASSET',
        title: 'Need 4K Monitor',
        description: 'For dual screen setup',
        priority: 'MEDIUM',
        assetId: 'AST-MON-01',
        assetName: 'Dell UltraSharp 27',
      },
      {
        id: mockEmployee.id,
        name: mockEmployee.name,
        email: mockEmployee.email,
        employeeId: mockEmployee.employeeId,
        department: mockEmployee.department,
      },
    );

    // 2. Admin reviews the request
    await portalStore.markAsReviewed(
      req.id,
      { name: 'Miles Dyson', id: 'admin_miles' },
      'Approved for IT provisioning',
    );

    // 3. Admin resolves the request
    await portalStore.markAsResolved(
      req.id,
      { name: 'Miles Dyson', id: 'admin_miles' },
      'Hardware deployed to desk',
    );

    const activities = useActivityStore.getState().activities;
    // Should have 3 activities: Asset Requested, Request Reviewed, Request Resolved
    expect(activities.length).toBe(3);

    // Verify all 3 appear in the employee's history
    const employeeHistory = getEmployeeHistoryRecords(
      activities,
      mockEmployee,
      [],
      portalStore.requests,
    );
    expect(employeeHistory.length).toBe(3);

    // Verify notifications for employee include all 3
    const employeeNotifications = filterNotificationsForUser(
      activities,
      mockEmployee,
      [],
      portalStore.requests,
    );
    expect(employeeNotifications.length).toBe(3);
  });
});
