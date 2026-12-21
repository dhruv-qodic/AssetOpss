import { describe, it, expect, beforeEach } from 'vitest';
import { useLocationStore } from '../useLocationStore';
import { useAssetStore } from '../useAssetStore';
import { useEmployeeStore } from '../useEmployeeStore';
import { useMaintenanceStore } from '../useMaintenanceStore';
import { useActiveAllocationFilterStore } from '../useActiveAllocationFilterStore';
import { DEFAULT_LOCATIONS } from '@/constant/organization.constants';
import type { Asset } from '@/types/asset';
import type { Employee } from '@/types/employee';
import type { MaintenanceTicket } from '@/types/maintenance';

const MOCK_ASSET: Asset = {
  id: 'ast-loc-1',
  assetId: 'A2001',
  name: 'Dell Monitor',
  category: 'Monitor',
  status: 'Available',
  location: 'Ahmedabad HQ',
  serialNumber: 'SN-LOC-1',
  purchaseDate: '2024-01-01',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const MOCK_EMPLOYEE: Employee = {
  id: 'emp-loc-1',
  employeeId: 'E2001',
  firstName: 'Jane',
  lastName: 'Smith',
  email: 'jane.smith@company.com',
  phone: '9876543210',
  department: 'IT',
  position: 'Engineer',
  status: 'active',
  type: 'full-time',
  location: 'Ahmedabad HQ',
  assignedAssets: [],
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

const MOCK_TICKET: MaintenanceTicket = {
  id: 'ticket-loc-1',
  ticketId: 'MT-2001',
  assetId: 'ast-loc-1',
  title: 'Hardware check',
  description: 'Regular check',
  dueDate: '2024-02-01',
  status: 'Open',
  priority: 'Medium',
  assetLocation: 'Ahmedabad HQ',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
};

describe('useLocationStore', () => {
  beforeEach(() => {
    useLocationStore.setState({ locations: DEFAULT_LOCATIONS });
    useAssetStore.setState({
      assets: [MOCK_ASSET],
      selectedAsset: MOCK_ASSET,
    });
    useEmployeeStore.setState({
      employees: [MOCK_EMPLOYEE],
      selectedEmployee: MOCK_EMPLOYEE,
      filters: {
        search: '',
        status: 'All',
        department: 'All',
        location: 'Ahmedabad HQ',
        sortBy: 'recently_added',
        page: 1,
        pageSize: 10,
      },
    });
    useMaintenanceStore.setState({
      tickets: [MOCK_TICKET],
    });
    useActiveAllocationFilterStore.setState({
      selectedLocations: ['Ahmedabad HQ', 'Pune Office'],
    });
  });

  it('should initialize with default locations', () => {
    const locations = useLocationStore.getState().locations;
    expect(locations).toEqual(DEFAULT_LOCATIONS);
    expect(locations.some((l) => l.name === 'Ahmedabad HQ')).toBe(true);
    expect(locations.some((l) => l.name === 'Pune Office')).toBe(true);
  });

  it('should add a new location', () => {
    const newItem = useLocationStore.getState().addLocation('Dubai Tech Park');
    expect(newItem.name).toBe('Dubai Tech Park');
    expect(newItem.isNew).toBe(true);

    const locations = useLocationStore.getState().locations;
    expect(locations[0].name).toBe('Dubai Tech Park');
  });

  it('should update location and cascade rename across assets, employees, tickets, and filters', () => {
    const ahmedabad = useLocationStore.getState().locations.find((l) => l.name === 'Ahmedabad HQ');
    expect(ahmedabad).toBeDefined();
    if (!ahmedabad) return;

    const success = useLocationStore
      .getState()
      .updateLocation(ahmedabad.id, 'Ahmedabad Global Campus');
    expect(success).toBe(true);

    // Verify location store updated
    expect(
      useLocationStore.getState().locations.some((l) => l.name === 'Ahmedabad Global Campus'),
    ).toBe(true);
    expect(useLocationStore.getState().locations.some((l) => l.name === 'Ahmedabad HQ')).toBe(
      false,
    );

    // Verify asset store cascaded
    expect(useAssetStore.getState().assets[0].location).toBe('Ahmedabad Global Campus');
    expect(useAssetStore.getState().selectedAsset?.location).toBe('Ahmedabad Global Campus');

    // Verify employee store cascaded
    expect(useEmployeeStore.getState().employees[0].location).toBe('Ahmedabad Global Campus');
    expect(useEmployeeStore.getState().selectedEmployee?.location).toBe('Ahmedabad Global Campus');
    expect(useEmployeeStore.getState().filters.location).toBe('Ahmedabad Global Campus');

    // Verify maintenance tickets cascaded
    expect(useMaintenanceStore.getState().tickets[0].assetLocation).toBe('Ahmedabad Global Campus');

    // Verify active allocation filters cascaded
    expect(useActiveAllocationFilterStore.getState().selectedLocations).toContain(
      'Ahmedabad Global Campus',
    );
    expect(useActiveAllocationFilterStore.getState().selectedLocations).not.toContain(
      'Ahmedabad HQ',
    );
  });

  it('should delete location and remove it from active filter stores', () => {
    const ahmedabad = useLocationStore.getState().locations.find((l) => l.name === 'Ahmedabad HQ');
    expect(ahmedabad).toBeDefined();
    if (!ahmedabad) return;

    const success = useLocationStore.getState().deleteLocation(ahmedabad.id);
    expect(success).toBe(true);

    // Verify removed from location store
    expect(useLocationStore.getState().locations.some((l) => l.name === 'Ahmedabad HQ')).toBe(
      false,
    );

    // Verify removed from active allocation filter store
    expect(useActiveAllocationFilterStore.getState().selectedLocations).not.toContain(
      'Ahmedabad HQ',
    );

    // Verify employee filter reset if active filter was deleted
    expect(useEmployeeStore.getState().filters.location).toBe('All');
  });

  it('should reset locations to defaults', () => {
    useLocationStore.setState({ locations: [{ id: 'custom-loc', name: 'Custom Office' }] });
    expect(useLocationStore.getState().locations).toHaveLength(1);

    useLocationStore.getState().resetLocations();
    expect(useLocationStore.getState().locations).toEqual(DEFAULT_LOCATIONS);
  });

  it('should validate location existence with isLocationValid', () => {
    expect(useLocationStore.getState().isLocationValid('Ahmedabad HQ')).toBe(true);
    expect(useLocationStore.getState().isLocationValid('ahmedabad hq')).toBe(true);
    expect(useLocationStore.getState().isLocationValid('Unknown Office')).toBe(false);
  });
});
