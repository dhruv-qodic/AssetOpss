import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import {
  getStoredEmployees,
  findEmployeeInStorage,
  verifyEmployeeCredentials,
  EMPLOYEE_STORAGE_KEY,
  DEFAULT_EMPLOYEE_PASSWORD,
} from '@/utils/employeeStorage';
import type { Employee } from '@/types/employee';

describe('utils/employeeStorage', () => {
  const mockEmployees: Employee[] = [
    {
      id: 'emp_001',
      employeeId: 'E001',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@company.com',
      phone: '+1 555-0101',
      department: 'Engineering',
      position: 'Senior Engineer',
      status: 'active',
      type: 'full-time',
      location: 'New York',
      assignedAssets: [],
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    {
      id: 'emp_002',
      employeeId: 'E002',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@company.com',
      phone: '+1 555-0102',
      department: 'Human Resources',
      position: 'HR Specialist',
      status: 'active',
      type: 'full-time',
      location: 'London',
      assignedAssets: [],
      createdAt: '2024-01-02T00:00:00Z',
      updatedAt: '2024-01-02T00:00:00Z',
    },
  ];

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  describe('getStoredEmployees', () => {
    it('should retrieve employees from Zustand persist localStorage key', () => {
      localStorage.setItem(
        EMPLOYEE_STORAGE_KEY,
        JSON.stringify({ state: { employees: mockEmployees }, version: 0 }),
      );

      const result = getStoredEmployees();
      expect(result).toHaveLength(2);
      expect(result[0].email).toBe('john.doe@company.com');
      expect(result[1].employeeId).toBe('E002');
    });

    it('should return empty array if localStorage contains empty employees array', () => {
      localStorage.setItem(
        EMPLOYEE_STORAGE_KEY,
        JSON.stringify({ state: { employees: [] }, version: 0 }),
      );

      const result = getStoredEmployees();
      expect(result).toEqual([]);
    });

    it('should support alternative legacy localStorage keys if present', () => {
      localStorage.setItem('employees', JSON.stringify(mockEmployees));

      const result = getStoredEmployees();
      expect(result).toHaveLength(2);
      expect(result[0].firstName).toBe('John');
    });
  });

  describe('findEmployeeInStorage', () => {
    beforeEach(() => {
      localStorage.setItem(
        EMPLOYEE_STORAGE_KEY,
        JSON.stringify({ state: { employees: mockEmployees }, version: 0 }),
      );
    });

    it('should find employee by email (case-insensitive and trimmed)', () => {
      const emp = findEmployeeInStorage('  JOHN.DOE@COMPANY.COM  ');
      expect(emp).toBeDefined();
      expect(emp?.firstName).toBe('John');
      expect(emp?.employeeId).toBe('E001');
    });

    it('should find employee by employeeId (case-insensitive and trimmed)', () => {
      const emp = findEmployeeInStorage('e002');
      expect(emp).toBeDefined();
      expect(emp?.firstName).toBe('Jane');
      expect(emp?.email).toBe('jane.smith@company.com');
    });

    it('should return undefined if employee is not found in localStorage', () => {
      const emp = findEmployeeInStorage('nonexistent@company.com');
      expect(emp).toBeUndefined();
    });

    it('should return undefined for empty string', () => {
      expect(findEmployeeInStorage('')).toBeUndefined();
      expect(findEmployeeInStorage('   ')).toBeUndefined();
    });
  });

  describe('verifyEmployeeCredentials', () => {
    beforeEach(() => {
      localStorage.setItem(
        EMPLOYEE_STORAGE_KEY,
        JSON.stringify({ state: { employees: mockEmployees }, version: 0 }),
      );
    });

    it('should verify successfully with default password "Password"', () => {
      const result = verifyEmployeeCredentials('john.doe@company.com', DEFAULT_EMPLOYEE_PASSWORD);
      expect(result.success).toBe(true);
      expect(result.employee?.email).toBe('john.doe@company.com');
      expect(result.employee?.firstName).toBe('John');
      expect(result.error).toBeUndefined();
    });

    it('should verify successfully using employee ID and password "Password"', () => {
      const result = verifyEmployeeCredentials('E002', 'Password');
      expect(result.success).toBe(true);
      expect(result.employee?.lastName).toBe('Smith');
    });

    it('should fail when employee is not found in localStorage', () => {
      const result = verifyEmployeeCredentials('ghost@company.com', 'Password');
      expect(result.success).toBe(false);
      expect(result.employee).toBeUndefined();
      expect(result.error).toMatch(/no employee account found/i);
    });

    it('should fail when password is not "Password"', () => {
      const result = verifyEmployeeCredentials('john.doe@company.com', 'WrongPassword123');
      expect(result.success).toBe(false);
      expect(result.employee).toBeUndefined();
      expect(result.error).toMatch(/incorrect password/i);
    });
  });
});
