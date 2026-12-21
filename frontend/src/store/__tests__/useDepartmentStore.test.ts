import { describe, it, expect, beforeEach } from 'vitest';
import { useDepartmentStore } from '../useDepartmentStore';
import { useEmployeeStore } from '../useEmployeeStore';
import { useAssetStore } from '../useAssetStore';
import { useAssetFilterStore } from '../useAssetFilterStore';
import { useActiveAllocationFilterStore } from '../useActiveAllocationFilterStore';
import { DEFAULT_DEPARTMENTS } from '@/constant/organization.constants';
import type { Employee } from '@/types/employee';
import type { Asset } from '@/types/asset';

const MOCK_EMPLOYEE: Employee = {
  id: 'emp-test-1',
  employeeId: 'E1001',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@company.com',
  phone: '1234567890',
  department: 'IT',
  position: 'Developer',
  status: 'active',
  type: 'full-time',
  location: 'Headquarters',
  assignedAssets: ['ast_1'],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const MOCK_ASSET: Asset = {
  id: 'ast_1',
  assetId: 'A1001',
  name: 'Dell XPS 15',
  category: 'Laptop',
  status: 'Allocated',
  location: 'Headquarters',
  serialNumber: 'SN-TEST-1',
  purchaseDate: '2024-01-01',
  assignedTo: {
    id: 'emp-test-1',
    name: 'John Doe',
    email: 'john.doe@company.com',
    department: 'IT',
  },
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('useDepartmentStore', () => {
  beforeEach(() => {
    useDepartmentStore.setState({ departments: DEFAULT_DEPARTMENTS });
    useEmployeeStore.setState({
      employees: [MOCK_EMPLOYEE],
      selectedEmployee: MOCK_EMPLOYEE,
      filters: {
        search: '',
        status: 'All',
        department: 'IT',
        location: 'All',
        sortBy: 'recently_added',
        page: 1,
        pageSize: 10,
      },
    });
    useAssetStore.setState({
      assets: [MOCK_ASSET],
      selectedAsset: MOCK_ASSET,
    });
    useAssetFilterStore.setState({
      selectedDepartments: ['IT', 'Finance'],
    });
    useActiveAllocationFilterStore.setState({
      selectedDepartments: ['IT'],
    });
  });

  it('should initialize with default departments', () => {
    const departments = useDepartmentStore.getState().departments;
    expect(departments).toEqual(DEFAULT_DEPARTMENTS);
    expect(departments.some((d) => d.name === 'IT')).toBe(true);
    expect(departments.some((d) => d.name === 'Finance')).toBe(true);
  });

  it('should add a new department', () => {
    const newItem = useDepartmentStore.getState().addDepartment('Cloud Infrastructure');
    expect(newItem.name).toBe('Cloud Infrastructure');
    expect(newItem.isNew).toBe(true);

    const departments = useDepartmentStore.getState().departments;
    expect(departments[0].name).toBe('Cloud Infrastructure');
  });

  it('should update department and cascade rename across employees, assets, and filters', () => {
    const itDept = useDepartmentStore.getState().departments.find((d) => d.name === 'IT');
    expect(itDept).toBeDefined();
    if (!itDept) return;

    const success = useDepartmentStore
      .getState()
      .updateDepartment(itDept.id, 'Information Technology');
    expect(success).toBe(true);

    // Verify department store updated
    expect(
      useDepartmentStore.getState().departments.some((d) => d.name === 'Information Technology'),
    ).toBe(true);
    expect(useDepartmentStore.getState().departments.some((d) => d.name === 'IT')).toBe(false);

    // Verify employee store cascaded
    const updatedEmp = useEmployeeStore.getState().employees[0];
    expect(updatedEmp.department).toBe('Information Technology');
    expect(useEmployeeStore.getState().selectedEmployee?.department).toBe('Information Technology');
    expect(useEmployeeStore.getState().filters.department).toBe('Information Technology');

    // Verify asset store cascaded
    const updatedAsset = useAssetStore.getState().assets[0];
    expect(updatedAsset.assignedTo?.department).toBe('Information Technology');

    // Verify filter stores cascaded
    expect(useAssetFilterStore.getState().selectedDepartments).toContain('Information Technology');
    expect(useAssetFilterStore.getState().selectedDepartments).not.toContain('IT');

    expect(useActiveAllocationFilterStore.getState().selectedDepartments).toContain(
      'Information Technology',
    );
    expect(useActiveAllocationFilterStore.getState().selectedDepartments).not.toContain('IT');
  });

  it('should delete department and remove it from active filter stores', () => {
    const itDept = useDepartmentStore.getState().departments.find((d) => d.name === 'IT');
    expect(itDept).toBeDefined();
    if (!itDept) return;

    const success = useDepartmentStore.getState().deleteDepartment(itDept.id);
    expect(success).toBe(true);

    // Verify removed from department store
    expect(useDepartmentStore.getState().departments.some((d) => d.name === 'IT')).toBe(false);

    // Verify removed from filter stores
    expect(useAssetFilterStore.getState().selectedDepartments).not.toContain('IT');
    expect(useActiveAllocationFilterStore.getState().selectedDepartments).not.toContain('IT');

    // Verify employee filters reset if active filter was deleted
    expect(useEmployeeStore.getState().filters.department).toBe('All');
  });

  it('should reset departments to defaults', () => {
    useDepartmentStore.setState({ departments: [{ id: 'custom', name: 'Custom Dept' }] });
    expect(useDepartmentStore.getState().departments).toHaveLength(1);

    useDepartmentStore.getState().resetDepartments();
    expect(useDepartmentStore.getState().departments).toEqual(DEFAULT_DEPARTMENTS);
  });

  it('should validate department existence with isDepartmentValid', () => {
    expect(useDepartmentStore.getState().isDepartmentValid('IT')).toBe(true);
    expect(useDepartmentStore.getState().isDepartmentValid('it')).toBe(true);
    expect(useDepartmentStore.getState().isDepartmentValid('NonExistent')).toBe(false);
  });
});
