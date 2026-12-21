import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import EmployeeDetailPage from '@/pages/EmployeeDetailPage';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useAuthStore } from '@/store/useAuthStore';
import type { Employee } from '@/types/employee';
import type { Asset } from '@/types/asset';

const mockTestEmployee: Employee = {
  id: 'emp_001',
  employeeId: 'E001',
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@company.com',
  phone: '+1 (555) 010-0001',
  department: 'IT',
  position: 'Senior Systems Engineer',
  status: 'active',
  type: 'full-time',
  location: 'Headquarters',
  assignedAssets: ['ast_001'],
  avatar: '',
  createdAt: '2023-01-10T09:00:00.000Z',
  updatedAt: '2024-01-10T09:00:00.000Z',
};

const mockTestAsset: Asset = {
  id: 'ast_001',
  assetId: 'A1001',
  name: 'Dell Laptop Latitude 5440',
  model: 'Latitude 5440',
  category: 'Laptop',
  status: 'Allocated',
  location: 'Headquarters',
  assignedTo: {
    id: 'emp_001',
    employeeId: 'E001',
    name: 'John Doe',
    email: 'john.doe@company.com',
    department: 'IT',
    assignedDate: '2023-09-10',
  },
  serialNumber: 'DL-5440-98214',
  purchaseDate: '2023-08-15',
  purchaseCost: 1299,
  warrantyExpiry: '2026-08-15',
  notes: 'Primary workstation laptop.',
  createdAt: '2023-08-15T08:00:00Z',
  updatedAt: '2023-09-10T08:00:00Z',
};

const renderWithRouter = (initialPath: string) => {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/employees" element={<div>Employees List Page</div>} />
        <Route path="/employees/:employeeId" element={<EmployeeDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
};

describe('EmployeeDetailPage Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useEmployeeStore.setState({
      employees: [{ ...mockTestEmployee }],
      selectedEmployee: null,
      isEditModalOpen: false,
      isDeleteModalOpen: false,
      isLoading: false,
    });
    useAssetStore.setState({
      assets: [{ ...mockTestAsset }],
      selectedAsset: null,
      isAllocateModalOpen: false,
      isQrModalOpen: false,
    });
    useAuthStore.setState({
      user: {
        id: 'usr-admin-1',
        name: 'Admin User',
        email: 'admin@assetops.com',
        role: 'ADMIN',
      },
      isAuthenticated: true,
    });
  });

  it('should find and render complete employee profile details based on route param', () => {
    renderWithRouter('/employees/E001');

    // Breadcrumb and name
    expect(screen.getByRole('heading', { level: 1, name: /John Doe/i })).toBeInTheDocument();
    expect(screen.getAllByText('John Doe').length).toBeGreaterThan(0);
    expect(screen.getByText('JD')).toBeInTheDocument();
    expect(screen.getAllByText('E001').length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Senior Systems Engineer/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText('Active').length).toBeGreaterThan(0);

    // Contact Coordinates
    expect(screen.getByText('john.doe@company.com')).toBeInTheDocument();
    expect(screen.getByText('+1 (555) 010-0001')).toBeInTheDocument();
  });

  it('should render 4 summary KPI metric cards', () => {
    renderWithRouter('/employees/E001');

    expect(screen.getAllByText('Assigned Assets').length).toBeGreaterThan(0);
    expect(screen.getByText('1 Unit')).toBeInTheDocument();
    expect(screen.getAllByText('Department').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Work Location').length).toBeGreaterThan(0);
  });

  it('should switch between tabs and display assigned equipment', () => {
    renderWithRouter('/employees/E001');

    // Click on Assigned Hardware tab
    const hardwareTab = screen.getByRole('button', { name: /Assigned Hardware/i });
    fireEvent.click(hardwareTab);

    // Should display the assigned asset card
    expect(screen.getByText('Dell Laptop Latitude 5440')).toBeInTheDocument();
    expect(screen.getByText('A1001')).toBeInTheDocument();
    expect(screen.getByText('DL-5440-98214')).toBeInTheDocument();
  });

  it('should filter assigned equipment using search input', () => {
    renderWithRouter('/employees/E001');

    // Switch to assets tab
    const hardwareTab = screen.getByRole('button', { name: /Assigned Hardware/i });
    fireEvent.click(hardwareTab);

    expect(screen.getByText('Dell Laptop Latitude 5440')).toBeInTheDocument();

    // Search for non-existent asset
    const searchInput = screen.getByPlaceholderText(/Search assigned assets/i);
    fireEvent.change(searchInput, { target: { value: 'MacBook' } });

    expect(screen.queryByText('Dell Laptop Latitude 5440')).not.toBeInTheDocument();
    expect(screen.getByText(/No Assets Assigned/i)).toBeInTheDocument();
  });

  it('should render Not Found empty state when employee does not exist', () => {
    renderWithRouter('/employees/NON_EXISTENT_ID');

    expect(screen.getByText('Employee Not Found')).toBeInTheDocument();
    expect(
      screen.getByText(/We couldn't locate an employee record with identifier "NON_EXISTENT_ID"/i),
    ).toBeInTheDocument();

    const backButton = screen.getByRole('button', { name: /Back to Employee Directory/i });
    expect(backButton).toBeInTheDocument();
    fireEvent.click(backButton);

    expect(screen.getByText('Employees List Page')).toBeInTheDocument();
  });

  it('should open Edit modal when clicking Edit Profile button', () => {
    renderWithRouter('/employees/E001');

    const editBtn = screen.getByRole('button', { name: /Edit Profile/i });
    fireEvent.click(editBtn);

    expect(useEmployeeStore.getState().isEditModalOpen).toBe(true);
    expect(useEmployeeStore.getState().selectedEmployee?.employeeId).toBe('E001');
  });

  it('should allow deallocating an assigned asset', () => {
    renderWithRouter('/employees/E001');

    // Switch to assets tab
    const hardwareTab = screen.getByRole('button', { name: /Assigned Hardware/i });
    fireEvent.click(hardwareTab);

    const returnBtn = screen.getByRole('button', { name: /Return/i });
    fireEvent.click(returnBtn);

    // Asset status should be updated in store
    const updatedAsset = useAssetStore.getState().assets.find((a) => a.id === 'ast_001');
    expect(updatedAsset?.status).toBe('Available');
    expect(updatedAsset?.assignedTo).toBeNull();
  });
});
