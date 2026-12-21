import type { Asset } from '@/types/asset';
import type { Employee } from '@/types/employee';

/**
 * @description: Resolve the department of an asset by checking assignedTo metadata, matching employee, or fallback
 * @param {Asset} asset - Target Asset record
 * @param {Employee[]} employees - List of all employees to look up
 * @returns {string} Resolved department name or 'Unassigned'
 */
export function getAssetDepartment(asset: Asset, employees: Employee[]): string {
  if (asset.assignedTo?.department) {
    return asset.assignedTo.department;
  }

  if (asset.assignedTo?.id || asset.assignedTo?.employeeId || asset.assignedTo?.name) {
    const assignedEmployee = employees.find(
      (employee) =>
        (asset.assignedTo?.id && employee.id === asset.assignedTo.id) ||
        (asset.assignedTo?.employeeId && employee.employeeId === asset.assignedTo.employeeId) ||
        (asset.assignedTo?.name &&
          `${employee.firstName} ${employee.lastName}`.trim().toLowerCase() ===
            asset.assignedTo.name.trim().toLowerCase()),
    );

    if (assignedEmployee?.department) {
      return assignedEmployee.department;
    }
  }

  return 'Unassigned';
}
