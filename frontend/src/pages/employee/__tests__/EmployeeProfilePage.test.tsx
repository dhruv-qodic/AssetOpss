import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EmployeeProfilePage from '@/pages/employee/EmployeeProfilePage';
import { getEmployeeInitials } from '@/utils/employeeProfile';
import { useAuthStore } from '@/store/useAuthStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import type { User } from '@/types/auth';
import type { Asset } from '@/types/asset';
import type { jsPDF } from 'jspdf';
import { toast } from 'sonner';
import * as reportPdfGenerator from '@/utils/reportPdfGenerator';

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  },
}));

const mockEmployeeUser: User = {
  id: 'emp_001',
  name: 'John Doe',
  email: 'john@company.com',
  role: 'EMPLOYEE',
  employeeId: 'E001',
  department: 'IT',
  position: 'Senior Systems Engineer',
  phone: '+1 (555) 010-0001',
  location: 'Headquarters',
  status: 'active',
};

const mockAllocatedAsset: Asset = {
  id: 'ast_001',
  assetId: 'A1001',
  name: 'Dell Latitude Laptop',
  model: 'Latitude 5440',
  category: 'Laptop',
  status: 'Allocated',
  location: 'Headquarters',
  assignedTo: {
    id: 'emp_001',
    name: 'John Doe',
    email: 'john@company.com',
    department: 'IT',
    assignedDate: '2023-09-10',
  },
  serialNumber: 'DL-5440-98214',
  purchaseDate: '2023-08-15',
  purchaseCost: 1299,
  warrantyExpiry: '2026-08-15',
  createdAt: '2023-08-15T00:00:00.000Z',
  updatedAt: '2023-09-10T00:00:00.000Z',
  specifications: {
    Processor: 'Intel Core i7-1365U',
    RAM: '16GB DDR5',
    Storage: '512GB SSD',
  },
  notes: 'Workstation laptop.',
};

describe('EmployeeProfilePage Unit & UI Layout Specification Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    useAuthStore.setState({
      user: mockEmployeeUser,
      isAuthenticated: true,
      isLoading: false,
      error: null,
    });

    useAssetStore.setState({
      assets: [mockAllocatedAsset],
      isLoading: false,
      error: null,
    });

    useEmployeeStore.setState({
      employees: [],
      isLoading: false,
      error: null,
    });

    useEmployeePortalStore.setState({
      requests: [],
      isRequestModalOpen: false,
      selectedAssetForRequest: null,
      requestWorkflowMode: 'NEW_ASSET',
    });
  });

  describe('Helper getEmployeeInitials', () => {
    it('correctly extracts 2-letter initials for different name combinations', () => {
      expect(getEmployeeInitials('John Doe')).toBe('JD');
      expect(getEmployeeInitials('Alice')).toBe('AL');
      expect(getEmployeeInitials('John Michael Doe')).toBe('JD');
      expect(getEmployeeInitials('  sarah   connor  ')).toBe('SC');
      expect(getEmployeeInitials('')).toBe('EP');
      expect(getEmployeeInitials(undefined)).toBe('EP');
    });
  });

  describe('1. Page Header Specification', () => {
    it('displays the page title and subtitle clearly at the top', () => {
      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      expect(screen.getByText(/My Profile & Hardware Custody/i)).toBeInTheDocument();
      expect(
        screen.getByText(
          /Review your employment parameters, hardware responsibility agreements, and communication alerts/i,
        ),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Export Summary/i })).toBeInTheDocument();
    });

    it('triggers toast feedback when clicking Export Summary button', () => {
      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      const exportBtn = screen.getByRole('button', { name: /Export Summary/i });
      fireEvent.click(exportBtn);

      expect(toast.success).toHaveBeenCalledWith(
        expect.stringContaining('Exporting employee custody summary statement'),
      );
    });

    it('generates custody statement PDF and triggers download when clicking Export Summary button', () => {
      const mockSave = vi.fn();
      const generatorSpy = vi
        .spyOn(reportPdfGenerator, 'generateCustodyStatementPdf')
        .mockReturnValue({ save: mockSave } as unknown as jsPDF);

      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      const exportBtn = screen.getByRole('button', { name: /Export Summary/i });
      fireEvent.click(exportBtn);

      expect(generatorSpy).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'emp_001', name: 'John Doe' }),
        expect.arrayContaining([expect.objectContaining({ id: 'ast_001' })]),
      );
      expect(mockSave).toHaveBeenCalled();
      generatorSpy.mockRestore();
    });
  });

  describe('2. Profile Summary Card Specification', () => {
    it('displays circular avatar showing the first 2 letters (initials) of employee name', () => {
      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      const avatarEl = screen.getByTestId('profile-avatar');
      expect(avatarEl).toBeInTheDocument();
      expect(avatarEl).toHaveTextContent('JD');
      expect(avatarEl).toHaveClass('rounded-full');
    });

    it('displays core basic information alongside the avatar (full name, role, department, employee ID)', () => {
      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      // Full Name
      expect(screen.getAllByText('John Doe').length).toBeGreaterThanOrEqual(1);
      // Role / Designation
      expect(screen.getAllByText('Senior Systems Engineer').length).toBeGreaterThanOrEqual(1);
      // Department
      expect(screen.getAllByText('IT').length).toBeGreaterThanOrEqual(1);
      // Employee ID
      expect(screen.getAllByText(/E001/i).length).toBeGreaterThanOrEqual(1);
      // Active Status
      expect(screen.getByText(/active employee/i)).toBeInTheDocument();
    });
  });

  describe('3. Two-Column Details Section: Left Side — Personal Information', () => {
    it('displays complete personal and employment details in full', () => {
      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      // Section Header
      expect(screen.getByText('Work & Employment Details')).toBeInTheDocument();

      // Fields
      expect(screen.getByText('Full Legal Name')).toBeInTheDocument();
      expect(screen.getByText('Employee ID')).toBeInTheDocument();
      expect(screen.getByText('Role / Designation')).toBeInTheDocument();
      expect(screen.getByText('Department')).toBeInTheDocument();
      expect(screen.getByText('Work Email')).toBeInTheDocument();
      expect(screen.getAllByText('john@company.com').length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('Direct Contact Phone')).toBeInTheDocument();
      expect(screen.getByText('+1 (555) 010-0001')).toBeInTheDocument();
      expect(screen.getByText('Primary Location')).toBeInTheDocument();
      expect(screen.getAllByText('Headquarters').length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('Employment Type')).toBeInTheDocument();
      expect(screen.getByText('Full-time (Permanent)')).toBeInTheDocument();
      expect(screen.getByText('Date of Joining')).toBeInTheDocument();
    });

    it('copies email and employee ID to clipboard with toast notifications', async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });

      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      const copyEmpIdBtn = screen.getByTitle('Copy Employee ID');
      fireEvent.click(copyEmpIdBtn);
      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledWith('E001');
        expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('Employee ID copied'));
      });

      const copyEmailBtn = screen.getByTitle('Copy Work Email');
      fireEvent.click(copyEmailBtn);
      await waitFor(() => {
        expect(writeTextMock).toHaveBeenCalledWith('john@company.com');
        expect(toast.success).toHaveBeenCalledWith(expect.stringContaining('Work Email copied'));
      });
    });
  });

  describe('4. Two-Column Details Section: Right Side — Assigned Assets', () => {
    it('displays assigned assets showing ONLY basic info (name, asset ID, category, status) rather than full specifications', () => {
      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      expect(screen.getByText('Assigned Assets')).toBeInTheDocument();

      // Basic Information PRESENT:
      expect(screen.getByText('Dell Latitude Laptop')).toBeInTheDocument();
      expect(screen.getByText('A1001')).toBeInTheDocument();
      expect(screen.getByText('Laptop')).toBeInTheDocument();
      expect(screen.getByText('In Use')).toBeInTheDocument();

      // Full Specifications MUST NOT be rendered:
      expect(screen.queryByText('Intel Core i7-1365U')).not.toBeInTheDocument();
      expect(screen.queryByText('16GB DDR5')).not.toBeInTheDocument();
      expect(screen.queryByText('512GB SSD')).not.toBeInTheDocument();
      expect(screen.queryByText('DL-5440-98214')).not.toBeInTheDocument();
      expect(screen.queryByText('1299')).not.toBeInTheDocument();
    });

    it('displays dynamic status "Unused" when assigned asset is in Maintenance', () => {
      useAssetStore.setState({
        assets: [
          {
            ...mockAllocatedAsset,
            status: 'Maintenance',
          },
        ],
      });

      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      expect(screen.getByText('Dell Latitude Laptop')).toBeInTheDocument();
      expect(screen.getByText('Unused')).toBeInTheDocument();
      expect(screen.queryByText('In Use')).not.toBeInTheDocument();
    });

    it('displays clean empty state when employee has no assets assigned', () => {
      useAssetStore.setState({
        assets: [],
      });

      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      expect(screen.getByText('No Assets Assigned')).toBeInTheDocument();
      expect(
        screen.getByText(
          /You do not currently have any company equipment or hardware assigned to your profile/i,
        ),
      ).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Request Hardware/i })).toBeInTheDocument();
    });

    it('opens request modal when clicking Request Hardware in empty state', () => {
      useAssetStore.setState({
        assets: [],
      });

      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      const requestBtn = screen.getByRole('button', { name: /Request Hardware/i });
      fireEvent.click(requestBtn);

      expect(useEmployeePortalStore.getState().isRequestModalOpen).toBe(true);
      expect(useEmployeePortalStore.getState().requestWorkflowMode).toBe('NEW_ASSET');
    });
  });

  describe('5. Profile Editing & Cross-Role Synchronization', () => {
    it('renders the Edit Profile trigger buttons in both the page header and card', () => {
      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      const headerEditBtn = screen.getByTestId('edit-profile-btn');
      expect(headerEditBtn).toBeInTheDocument();
      expect(headerEditBtn).toHaveTextContent(/Edit Profile/i);

      const cardEditBtn = screen.getByTestId('card-edit-btn');
      expect(cardEditBtn).toBeInTheDocument();
      expect(cardEditBtn).toHaveTextContent(/Edit/i);
    });

    it('enables all editable input fields across Personal Details and Work Details when clicking Edit', () => {
      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      // Trigger edit mode via Edit button
      const editBtn = screen.getByTestId('edit-profile-btn');
      fireEvent.click(editBtn);

      // Verify Personal Details editable fields are rendered as enabled inputs
      const nameInput = screen.getByLabelText('Full Legal Name');
      expect(nameInput).toBeInTheDocument();
      expect(nameInput).toBeEnabled();
      expect(nameInput).toHaveValue('John Doe');

      const emailInput = screen.getByLabelText('Work Email');
      expect(emailInput).toBeInTheDocument();
      expect(emailInput).toBeEnabled();
      expect(emailInput).toHaveValue('john@company.com');

      const phoneInput = screen.getByLabelText('Direct Contact Phone');
      expect(phoneInput).toBeInTheDocument();
      expect(phoneInput).toBeEnabled();
      expect(phoneInput).toHaveValue('+1 (555) 010-0001');

      const locationInput = screen.getByLabelText('Primary Location');
      expect(locationInput).toBeInTheDocument();
      expect(locationInput).toBeEnabled();
      expect(locationInput).toHaveValue('Headquarters');

      // Verify Work Details editable fields are rendered as enabled inputs
      const designationInput = screen.getByLabelText('Role / Designation');
      expect(designationInput).toBeInTheDocument();
      expect(designationInput).toBeEnabled();
      expect(designationInput).toHaveValue('Senior Systems Engineer');

      const deptInput = screen.getByLabelText('Department');
      expect(deptInput).toBeInTheDocument();
      expect(deptInput).toBeEnabled();
      expect(deptInput).toHaveValue('IT');

      const typeSelect = screen.getByLabelText('Employment Type');
      expect(typeSelect).toBeInTheDocument();
      expect(typeSelect).toBeEnabled();

      // Verify system-locked fields remain disabled
      const empIdInput = screen.getByLabelText('Employee ID');
      expect(empIdInput).toBeInTheDocument();
      expect(empIdInput).toBeDisabled();

      const joiningDateInput = screen.getByLabelText('Date of Joining');
      expect(joiningDateInput).toBeInTheDocument();
      expect(joiningDateInput).toBeDisabled();

      // Verify Save and Cancel buttons are visible
      expect(screen.getByTestId('header-save-btn')).toBeInTheDocument();
      expect(screen.getByTestId('header-cancel-btn')).toBeInTheDocument();
      expect(screen.getByTestId('footer-save-btn')).toBeInTheDocument();
      expect(screen.getByTestId('footer-cancel-btn')).toBeInTheDocument();
    });

    it('cancels inline editing state and discards modified input values', () => {
      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      // Start editing
      fireEvent.click(screen.getByTestId('edit-profile-btn'));

      // Modify the name input
      const nameInput = screen.getByLabelText('Full Legal Name');
      fireEvent.change(nameInput, { target: { value: 'Jane Unsaved' } });
      expect(nameInput).toHaveValue('Jane Unsaved');

      // Click Cancel
      const cancelBtn = screen.getByTestId('header-cancel-btn');
      fireEvent.click(cancelBtn);

      // Verify view mode restored with original values
      expect(screen.queryByLabelText('Full Legal Name')).not.toBeInTheDocument();
      expect(screen.getAllByText('John Doe').length).toBeGreaterThanOrEqual(1);
      expect(screen.queryByText('Jane Unsaved')).not.toBeInTheDocument();
    });

    it('modifies and saves details, updating profile summary and persisting to auth and employee stores', () => {
      // Seed an initial employee record in EmployeeStore to test updates
      useEmployeeStore.setState({
        employees: [
          {
            id: 'emp_001',
            employeeId: 'E001',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@company.com',
            phone: '+1 (555) 010-0001',
            department: 'IT',
            position: 'Senior Systems Engineer',
            status: 'active',
            type: 'full-time',
            location: 'Headquarters',
            assignedAssets: ['ast_001'],
            createdAt: '2023-01-10T09:00:00.000Z',
            updatedAt: '2023-01-10T09:00:00.000Z',
          },
        ],
      });

      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      // 1. Enter edit mode
      fireEvent.click(screen.getByTestId('edit-profile-btn'));

      // 2. Modify Personal Details
      fireEvent.change(screen.getByLabelText('Full Legal Name'), {
        target: { value: 'Sarah Connor' },
      });
      fireEvent.change(screen.getByLabelText('Work Email'), {
        target: { value: 'sarah.connor@company.com' },
      });
      fireEvent.change(screen.getByLabelText('Direct Contact Phone'), {
        target: { value: '+1 (555) 999-8888' },
      });
      fireEvent.change(screen.getByLabelText('Primary Location'), {
        target: { value: 'San Francisco' },
      });

      // 3. Modify Work Details
      fireEvent.change(screen.getByLabelText('Role / Designation'), {
        target: { value: 'Staff Security Engineer' },
      });
      fireEvent.change(screen.getByLabelText('Department'), {
        target: { value: 'Security' },
      });
      fireEvent.change(screen.getByLabelText('Employment Type'), {
        target: { value: 'Contractor' },
      });

      // 4. Click Save
      fireEvent.click(screen.getByTestId('footer-save-btn'));

      // 5. Toast notification should confirm success
      expect(toast.success).toHaveBeenCalledWith(
        expect.stringContaining('Profile details updated successfully'),
      );

      // 6. Inline editing mode closes
      expect(screen.queryByLabelText('Full Legal Name')).not.toBeInTheDocument();

      // 7. Profile summary card updates immediately (Initials "SC", new name, position, department)
      const avatarEl = screen.getByTestId('profile-avatar');
      expect(avatarEl).toHaveTextContent('SC');
      expect(screen.getAllByText('Sarah Connor').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Staff Security Engineer').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('Security').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('sarah.connor@company.com').length).toBeGreaterThanOrEqual(1);
      expect(screen.getAllByText('San Francisco').length).toBeGreaterThanOrEqual(1);

      // 8. AuthStore is synchronized
      const authUser = useAuthStore.getState().user;
      expect(authUser?.name).toBe('Sarah Connor');
      expect(authUser?.email).toBe('sarah.connor@company.com');
      expect(authUser?.phone).toBe('+1 (555) 999-8888');
      expect(authUser?.location).toBe('San Francisco');
      expect(authUser?.department).toBe('Security');
      expect(authUser?.position).toBe('Staff Security Engineer');

      // 9. EmployeeStore (Admin / Manager portal source of truth) is immediately synchronized
      const updatedEmp = useEmployeeStore.getState().employees.find((e) => e.employeeId === 'E001');
      expect(updatedEmp).toBeDefined();
      expect(updatedEmp?.firstName).toBe('Sarah');
      expect(updatedEmp?.lastName).toBe('Connor');
      expect(updatedEmp?.email).toBe('sarah.connor@company.com');
      expect(updatedEmp?.phone).toBe('+1 (555) 999-8888');
      expect(updatedEmp?.location).toBe('San Francisco');
      expect(updatedEmp?.department).toBe('Security');
      expect(updatedEmp?.position).toBe('Staff Security Engineer');
      expect(updatedEmp?.type).toBe('contractor');

      // 10. Asset allocations in useAssetStore are immediately synchronized
      const updatedAsset = useAssetStore.getState().assets.find((a) => a.id === 'ast_001');
      expect(updatedAsset?.assignedTo?.name).toBe('Sarah Connor');
      expect(updatedAsset?.assignedTo?.email).toBe('sarah.connor@company.com');
      expect(updatedAsset?.assignedTo?.department).toBe('Security');
    });

    it('rejects saving when required fields are empty or invalid', () => {
      render(
        <MemoryRouter>
          <EmployeeProfilePage />
        </MemoryRouter>,
      );

      fireEvent.click(screen.getByTestId('edit-profile-btn'));

      // Clear full legal name
      fireEvent.change(screen.getByLabelText('Full Legal Name'), {
        target: { value: '' },
      });

      fireEvent.click(screen.getByTestId('header-save-btn'));

      expect(toast.error).toHaveBeenCalledWith('Full legal name is required.');
      // Should remain in editing mode
      expect(screen.getByLabelText('Full Legal Name')).toBeInTheDocument();

      // Enter invalid email
      fireEvent.change(screen.getByLabelText('Full Legal Name'), {
        target: { value: 'Valid Name' },
      });
      fireEvent.change(screen.getByLabelText('Work Email'), {
        target: { value: 'invalid-email' },
      });

      fireEvent.click(screen.getByTestId('header-save-btn'));

      expect(toast.error).toHaveBeenCalledWith('Please enter a valid work email address.');
      expect(screen.getByLabelText('Work Email')).toBeInTheDocument();
    });
  });
});
