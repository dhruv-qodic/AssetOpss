import { getInitials } from '@/utils/string';
import { useAuthStore } from '@/store/useAuthStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useActivityStore } from '@/store/useActivityStore';
import type { Employee, EmployeeType, EmployeeStatus } from '@/types/employee';

/**
 * @description: Extract the first 2 letters (initials) of the employee's name (e.g. "John Doe" -> "JD")
 * @param {string} [name] - Full name of the employee
 * @returns {string} Two-letter initials or default fallback
 */
export const getEmployeeInitials = (name?: string): string => {
  return getInitials(name, 'EP');
};

export interface EmployeeProfileUpdateInput {
  displayName: string;
  employeeId?: string;
  designation?: string;
  department?: string;
  email?: string;
  phone?: string;
  location?: string;
  employmentType?: string;
  status?: string;
}

/**
 * @description: Persist employee profile changes and synchronize across auth, employee, and asset stores
 * @param {EmployeeProfileUpdateInput} data - Profile updates to apply
 * @returns {{ success: boolean; error?: string }} Result object with status and optional error message
 */
export function syncEmployeeProfileUpdate(data: EmployeeProfileUpdateInput): {
  success: boolean;
  error?: string;
} {
  const trimmedName = (data.displayName || '').trim();
  if (!trimmedName) {
    return { success: false, error: 'Full legal name is required.' };
  }

  const trimmedEmail = (data.email || '').trim();
  if (!trimmedEmail) {
    return { success: false, error: 'Work email is required.' };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmedEmail)) {
    return { success: false, error: 'Please enter a valid work email address.' };
  }

  // 1. Split name into first and last name
  const nameParts = trimmedName.split(/\s+/);
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  // 2. Map employment type string to valid EmployeeType
  let mappedType: EmployeeType = 'full-time';
  if (data.employmentType) {
    const lowerType = data.employmentType.toLowerCase();
    if (lowerType.includes('contractor')) {
      mappedType = 'contractor';
    } else if (lowerType.includes('intern')) {
      mappedType = 'intern';
    }
  }

  const authUser = useAuthStore.getState().user;
  const cleanEmail = authUser?.email ? authUser.email.trim().toLowerCase() : '';
  const cleanEmpId = (data.employeeId || authUser?.employeeId || '').trim().toLowerCase();
  const employeeId = data.employeeId || authUser?.employeeId || 'E001';
  const position = data.designation?.trim() || authUser?.position || 'Senior Systems Engineer';
  const department = data.department?.trim() || authUser?.department || 'IT';
  const phone = data.phone?.trim() ?? authUser?.phone ?? '';
  const location = data.location?.trim() || authUser?.location || 'Headquarters';
  const rawStatus = data.status || authUser?.status;
  const status: EmployeeStatus =
    rawStatus === 'inactive' || rawStatus === 'terminated' ? rawStatus : 'active';

  // 3. Update useAuthStore (Current session)
  useAuthStore.getState().updateUser({
    name: trimmedName,
    email: trimmedEmail,
    phone,
    department,
    position,
    location,
    status,
  });

  // 4. Update useEmployeeStore (Admin / Manager portal synchronization)
  const employeeStore = useEmployeeStore.getState();
  const employees = employeeStore.employees;
  const existingEmployee = employees.find(
    (employee) =>
      (cleanEmpId && employee.employeeId.trim().toLowerCase() === cleanEmpId) ||
      (cleanEmail && employee.email.trim().toLowerCase() === cleanEmail) ||
      (authUser?.id && employee.id === authUser.id),
  );

  if (existingEmployee) {
    employeeStore.updateEmployee(existingEmployee.id, {
      firstName,
      lastName,
      email: trimmedEmail,
      phone,
      department,
      position,
      location,
      type: mappedType,
    });
  } else {
    const newEmp: Employee = {
      id: authUser?.id || `emp_${employeeId}`,
      employeeId,
      firstName,
      lastName,
      email: trimmedEmail,
      phone,
      department,
      position,
      status,
      type: mappedType,
      location,
      assignedAssets: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    useEmployeeStore.setState((state) => ({
      employees: [newEmp, ...state.employees],
      selectedEmployee: state.selectedEmployee?.id === newEmp.id ? newEmp : state.selectedEmployee,
    }));
  }

  // 6. Update useAssetStore (Assigned hardware allocations sync across roles)
  useAssetStore.setState((state) => ({
    assets: state.assets.map((asset) => {
      if (
        asset.assignedTo &&
        (asset.assignedTo.id === (existingEmployee?.id || authUser?.id) ||
          (cleanEmpId && asset.assignedTo.employeeId?.trim().toLowerCase() === cleanEmpId) ||
          (cleanEmail && asset.assignedTo.email?.trim().toLowerCase() === cleanEmail))
      ) {
        return {
          ...asset,
          assignedTo: {
            ...asset.assignedTo,
            name: trimmedName,
            email: trimmedEmail,
            department,
          },
        };
      }
      return asset;
    }),
  }));

  // 7. Log Activity in useActivityStore
  try {
    useActivityStore.getState().logActivity({
      type: 'employee_updated',
      category: 'employee',
      actionType: 'employee_updated',
      action: 'Profile Updated',
      title: `Updated ${trimmedName} Profile`,
      description: `Employee profile ${employeeId} (${position}) in ${department} was updated via Employee Portal.`,
      entityName: `${trimmedName} (${employeeId})`,
      entityId: employeeId,
      entityType: 'Employee',
      actor: {
        name: trimmedName,
        email: trimmedEmail,
        role: 'Employee',
        avatarInitials: getEmployeeInitials(trimmedName),
      },
      department,
      location,
      statusBadge: { label: 'Updated', variant: 'purple' },
      badge: 'Updated',
      badgeClass: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
      isUnread: true,
      metadata: {
        employeeId: employeeId,
        employeeEmail: trimmedEmail,
      },
    });
  } catch {
    // ignore activity logging failure if any
  }

  return { success: true };
}
