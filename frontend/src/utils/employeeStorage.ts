import type { Employee } from '@/types/employee';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { DEFAULT_EMPLOYEE_PASSWORD } from '@/constant/auth.constants';

export const EMPLOYEE_STORAGE_KEY = 'assetops_employees_store_v2';
export { DEFAULT_EMPLOYEE_PASSWORD };

interface StoredEmployeeState {
  state?: {
    employees?: Employee[];
  };
}

/**
 * @description: Retrieve the list of employees stored in localStorage or fallback to memory store
 * @returns {Employee[]} Array of stored employee records
 */
export function getStoredEmployees(): Employee[] {
  if (typeof window === 'undefined') return [];

  // 1. Primary Zustand persist storage key
  try {
    const raw = localStorage.getItem(EMPLOYEE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredEmployeeState | Employee[] | null;
      if (Array.isArray(parsed)) {
        return parsed;
      }
      if (parsed && typeof parsed === 'object' && Array.isArray(parsed.state?.employees)) {
        return parsed.state.employees;
      }
    }
  } catch (err) {
    console.warn('[employeeStorage] Failed to parse primary employee storage:', err);
  }

  // 2. Check alternative/legacy storage keys
  const altKeys = ['assetops_employees_store', 'assetops_employees', 'employees'];
  for (const key of altKeys) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredEmployeeState | Employee[] | null;
        if (Array.isArray(parsed)) {
          return parsed;
        }
        if (parsed && typeof parsed === 'object' && Array.isArray(parsed.state?.employees)) {
          return parsed.state.employees;
        }
      }
    } catch {
      // ignore
    }
  }

  // 3. Fallback to useEmployeeStore state in memory (e.g. before initial sync or when freshly seeded)
  try {
    const memoryEmployees = useEmployeeStore.getState().employees;
    if (Array.isArray(memoryEmployees) && memoryEmployees.length > 0) {
      // Synchronize to localStorage so future reads find it immediately
      try {
        localStorage.setItem(
          EMPLOYEE_STORAGE_KEY,
          JSON.stringify({ state: { employees: memoryEmployees }, version: 0 }),
        );
      } catch {
        // ignore storage error
      }
      return memoryEmployees;
    }
  } catch {
    // ignore
  }

  return [];
}

/**
 * @description: Search for an employee in localStorage by email or employeeId (case-insensitive)
 * @param {string} identifier - Work email or employee ID to find
 * @returns {Employee | undefined} Matched Employee record or undefined
 */
export function findEmployeeInStorage(identifier: string): Employee | undefined {
  if (!identifier || !identifier.trim()) return undefined;
  const cleanId = identifier.trim().toLowerCase();
  const employees = getStoredEmployees();

  return employees.find(
    (employee) =>
      employee.email.trim().toLowerCase() === cleanId ||
      employee.employeeId.trim().toLowerCase() === cleanId,
  );
}

/**
 * @description: Verify whether the provided credentials match an employee stored in localStorage
 * @param {string} identifier - Work email or employee ID
 * @param {string} passwordInput - Plaintext password input
 * @returns {{ success: boolean; employee?: Employee; error?: string }} Verification result with employee record or error
 */
export function verifyEmployeeCredentials(
  identifier: string,
  passwordInput: string,
): {
  success: boolean;
  employee?: Employee;
  error?: string;
} {
  const cleanId = identifier.trim();
  if (!cleanId) {
    return {
      success: false,
      error: 'Please enter your work email or employee ID.',
    };
  }

  const employee = findEmployeeInStorage(cleanId);
  if (!employee) {
    return {
      success: false,
      error:
        'No employee account found in system. Please verify your details or contact your administrator.',
    };
  }

  // Check against common default password "Password" or any custom password property on employee
  const employeeCustomPassword = (employee as unknown as { password?: string }).password;
  const isPasswordValid =
    passwordInput === DEFAULT_EMPLOYEE_PASSWORD ||
    (Boolean(employeeCustomPassword) && employeeCustomPassword === passwordInput);

  if (!isPasswordValid) {
    return {
      success: false,
      error: `Incorrect password. The default login password for employees is "${DEFAULT_EMPLOYEE_PASSWORD}".`,
    };
  }

  return {
    success: true,
    employee,
  };
}
