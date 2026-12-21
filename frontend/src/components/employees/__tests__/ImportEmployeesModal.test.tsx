import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { ImportEmployeesModal } from '@/components/employees/ImportEmployeesModal';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import * as employeeImportUtils from '@/utils/employeeImport';

describe('ImportEmployeesModal Component', () => {
  beforeEach(() => {
    cleanup();
    useEmployeeStore.setState({
      isImportModalOpen: true,
      employees: [
        {
          id: 'emp_existing',
          employeeId: 'EMP-1000',
          firstName: 'Existing',
          lastName: 'Staff',
          email: 'existing.staff@company.com',
          phone: '+1-555-0199',
          department: 'IT',
          position: 'DevOps Lead',
          status: 'active',
          type: 'full-time',
          location: 'Headquarters',
          assignedAssets: [],
          createdAt: '2023-01-01T00:00:00Z',
          updatedAt: '2023-01-01T00:00:00Z',
        },
      ],
    });
  });

  afterEach(() => {
    cleanup();
    useEmployeeStore.setState({
      isImportModalOpen: false,
    });
  });

  it('should render the Import modal dialog with header, dropzone, and template download actions', () => {
    render(<ImportEmployeesModal />);

    expect(screen.getByRole('heading', { name: 'Import Employees' })).toBeInTheDocument();
    expect(
      screen.getByText(/Upload CSV or Excel spreadsheets to bulk import/i),
    ).toBeInTheDocument();
    expect(screen.getByText('Template (.csv)')).toBeInTheDocument();
    expect(screen.getByText('(.xlsx)')).toBeInTheDocument();
    expect(screen.getByText('Browse Files')).toBeInTheDocument();
    expect(screen.getByText(/Drag & drop your CSV or Excel/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /import employees/i })).toBeInTheDocument();
  });

  it('should trigger template downloads when clicking template buttons', () => {
    const downloadSpy = vi.spyOn(employeeImportUtils, 'downloadEmployeeSampleTemplate');
    render(<ImportEmployeesModal />);

    const csvBtn = screen.getByText('Template (.csv)');
    fireEvent.click(csvBtn);
    expect(downloadSpy).toHaveBeenCalledWith('csv');

    const xlsxBtn = screen.getByText('(.xlsx)');
    fireEvent.click(xlsxBtn);
    expect(downloadSpy).toHaveBeenCalledWith('xlsx');

    downloadSpy.mockRestore();
  });

  it('should process uploaded CSV file, display summary metrics, and preview rows', async () => {
    render(<ImportEmployeesModal />);

    const csvContent =
      'Employee ID,Name,Email Address,Dept,Role,Status,Employment Type,Location,Phone\n' +
      'EMP-2001,John Doe,john.doe@company.com,IT,Senior Developer,Active,Full-time,Headquarters,+1-555-0101\n' +
      'EMP-2002,Jane Smith,jane.smith@company.com,HR,HR Specialist,Active,Full-time,New York Office,+1-555-0102';

    const file = new File([csvContent], 'employees_batch.csv', { type: 'text/csv' });
    const fileInput = screen.getByTestId('employee-file-upload-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getAllByText('employees_batch.csv').length).toBeGreaterThan(0);
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      expect(screen.getByText('john.doe@company.com')).toBeInTheDocument();
      expect(screen.getByText('jane.smith@company.com')).toBeInTheDocument();
    });

    // Summary cards & footer summary
    expect(screen.getByText('Total Rows')).toBeInTheDocument();
    expect(screen.getByText(/employees ready for import/i)).toBeInTheDocument();
    expect(screen.getAllByText(/ready/i).length).toBeGreaterThan(0);
  });

  it('should detect invalid and duplicate rows and show accurate badges and issues', async () => {
    render(<ImportEmployeesModal />);

    const csvContent =
      'Employee ID,Name,Email Address,Dept,Role,Status,Employment Type,Location,Phone\n' +
      'EMP-3001,Valid Employee,valid@company.com,IT,Architect,Active,Full-time,Headquarters,+1-555-0103\n' +
      'EMP-1000,Duplicate Employee,existing.staff@company.com,IT,DevOps,Active,Full-time,Headquarters,+1-555-0104\n' + // Duplicate store email & ID
      ',,invalid-email,,,Active,Full-time,Headquarters,'; // Missing name, department, role, invalid email

    const file = new File([csvContent], 'mixed_employees.csv', { type: 'text/csv' });
    const fileInput = screen.getByTestId('employee-file-upload-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Valid Employee')).toBeInTheDocument();
      expect(screen.getByText('Duplicate Employee')).toBeInTheDocument();
      expect(screen.getAllByText(/already exists in employee directory/i).length).toBeGreaterThan(
        0,
      );
      expect(screen.getAllByText(/employee name is required/i).length).toBeGreaterThan(0);
    });

    // Metric counts: 3 Total, 1 Ready, 1 Invalid, 1 Duplicate
    expect(screen.getByText('3')).toBeInTheDocument();
  });

  it('should filter records using filter tabs', async () => {
    render(<ImportEmployeesModal />);

    const csvContent =
      'Employee ID,Name,Email Address,Dept,Role\n' +
      'EMP-4001,Ready Employee,ready@company.com,Finance,Analyst\n' +
      'EMP-1000,Duplicate Employee,existing.staff@company.com,IT,DevOps\n' +
      ',,bad-email,,';

    const file = new File([csvContent], 'filter_test.csv', { type: 'text/csv' });
    const fileInput = screen.getByTestId('employee-file-upload-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Ready Employee')).toBeInTheDocument();
    });

    // Click "Ready (1)" tab
    const readyTab = screen.getByRole('button', { name: /ready \(/i });
    fireEvent.click(readyTab);
    expect(screen.getByText('Ready Employee')).toBeInTheDocument();
    expect(screen.queryByText('Duplicate Employee')).not.toBeInTheDocument();

    // Click "Duplicates (1)" tab
    const duplicatesTab = screen.getByRole('button', { name: /duplicates \(/i });
    fireEvent.click(duplicatesTab);
    expect(screen.getByText('Duplicate Employee')).toBeInTheDocument();
    expect(screen.queryByText('Ready Employee')).not.toBeInTheDocument();

    // Click "Invalid (1)" tab
    const invalidTab = screen.getByRole('button', { name: /invalid \(/i });
    fireEvent.click(invalidTab);
    expect(screen.getByText(/bad-email/i)).toBeInTheDocument();
    expect(screen.queryByText('Ready Employee')).not.toBeInTheDocument();
  });

  it('should filter records using search input', async () => {
    render(<ImportEmployeesModal />);

    const csvContent =
      'Employee ID,Name,Email Address,Dept,Role\n' +
      'EMP-5001,Samantha Alpha,samantha@company.com,Marketing,Manager\n' +
      'EMP-5002,Timothy Beta,timothy@company.com,Engineering,Dev';

    const file = new File([csvContent], 'search_test.csv', { type: 'text/csv' });
    const fileInput = screen.getByTestId('employee-file-upload-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Samantha Alpha')).toBeInTheDocument();
      expect(screen.getByText('Timothy Beta')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search parsed employees...');
    fireEvent.change(searchInput, { target: { value: 'Samantha' } });

    expect(screen.getByText('Samantha Alpha')).toBeInTheDocument();
    expect(screen.queryByText('Timothy Beta')).not.toBeInTheDocument();

    // Clear search
    fireEvent.change(searchInput, { target: { value: '' } });
    expect(screen.getByText('Samantha Alpha')).toBeInTheDocument();
    expect(screen.getByText('Timothy Beta')).toBeInTheDocument();
  });

  it('should reset modal state when Reset or Clear all is clicked', async () => {
    render(<ImportEmployeesModal />);

    const csvContent =
      'Employee ID,Name,Email Address,Dept,Role\n' +
      'EMP-6001,Reset Target,reset@company.com,Legal,Counsel';

    const file = new File([csvContent], 'reset_test.csv', { type: 'text/csv' });
    const fileInput = screen.getByTestId('employee-file-upload-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Reset Target')).toBeInTheDocument();
    });

    const resetBtn = screen.getByRole('button', { name: 'Reset' });
    fireEvent.click(resetBtn);

    expect(screen.queryByText('Reset Target')).not.toBeInTheDocument();
    expect(screen.queryByText('reset_test.csv')).not.toBeInTheDocument();
  });

  it('should close modal and NOT create employees when Cancel is clicked', async () => {
    const initialEmployeesCount = useEmployeeStore.getState().employees.length;

    render(<ImportEmployeesModal />);

    const csvContent =
      'Employee ID,Name,Email Address,Dept,Role\n' +
      'EMP-7001,Cancel Target,cancel@company.com,Legal,Counsel';

    const file = new File([csvContent], 'cancel_test.csv', { type: 'text/csv' });
    const fileInput = screen.getByTestId('employee-file-upload-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Cancel Target')).toBeInTheDocument();
    });

    const cancelBtn = screen.getByRole('button', { name: 'Cancel' });
    fireEvent.click(cancelBtn);

    expect(useEmployeeStore.getState().isImportModalOpen).toBe(false);
    expect(useEmployeeStore.getState().employees.length).toBe(initialEmployeesCount);
    expect(
      useEmployeeStore.getState().employees.some((e) => e.email === 'cancel@company.com'),
    ).toBe(false);
  });

  it('should import only valid, non-duplicate records when Import button is clicked', async () => {
    const initialEmployeesCount = useEmployeeStore.getState().employees.length;

    render(<ImportEmployeesModal />);

    const csvContent =
      'Employee ID,Name,Email Address,Dept,Role\n' +
      'EMP-8001,Valid New Hire,newhire@company.com,Engineering,Security Analyst\n' +
      'EMP-1000,Duplicate Person,existing.staff@company.com,IT,DevOps'; // Duplicate

    const file = new File([csvContent], 'import_exec_test.csv', { type: 'text/csv' });
    const fileInput = screen.getByTestId('employee-file-upload-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Valid New Hire')).toBeInTheDocument();
    });

    const importBtn = screen.getByRole('button', { name: /import 1 employee/i });
    expect(importBtn).not.toBeDisabled();

    fireEvent.click(importBtn);

    // Modal should close
    expect(useEmployeeStore.getState().isImportModalOpen).toBe(false);

    // Only Valid New Hire should be added to employee store
    const employees = useEmployeeStore.getState().employees;
    expect(employees.length).toBe(initialEmployeesCount + 1);

    const imported = employees.find((e) => e.email === 'newhire@company.com');
    expect(imported).toBeDefined();
    expect(imported?.firstName).toBe('Valid');
    expect(imported?.lastName).toBe('New Hire');
    expect(imported?.department).toBe('Engineering');
    expect(imported?.position).toBe('Security Analyst');
    // Safe defaults should be applied
    expect(imported?.status).toBe('active');
    expect(imported?.type).toBe('full-time');
    expect(imported?.location).toBe('Headquarters');
  });

  it('should show field-specific error when imported Department does not exist in AssetOps and mark row invalid', async () => {
    render(<ImportEmployeesModal />);

    const csvContent =
      'Employee ID,Name,Email Address,Dept,Role\n' +
      'EMP-9001,Galactic Explorer,explorer@company.com,Deep Space Exploration,Astrophysicist';

    const file = new File([csvContent], 'invalid_dept.csv', { type: 'text/csv' });
    const fileInput = screen.getByTestId('employee-file-upload-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Galactic Explorer')).toBeInTheDocument();
      expect(screen.getByText(/Invalid department "Deep Space Exploration"/i)).toBeInTheDocument();
      expect(screen.getByText(/Department does not exist in AssetOps/i)).toBeInTheDocument();
    });

    // Import button should be disabled because 0 rows are ready
    const importBtn = screen.getByRole('button', { name: /import employees/i });
    expect(importBtn).toBeDisabled();
  });

  it('should show field-specific errors when Location, Status, or Employment Type contains unsupported values', async () => {
    render(<ImportEmployeesModal />);

    const csvContent =
      'Employee ID,Name,Email Address,Dept,Role,Location,Status,Employment Type\n' +
      'EMP-9002,Multi Error Person,multi@company.com,IT,Analyst,Mars Colony,Probationary,Volunteer';

    const file = new File([csvContent], 'unsupported_fields.csv', { type: 'text/csv' });
    const fileInput = screen.getByTestId('employee-file-upload-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Multi Error Person')).toBeInTheDocument();
      expect(screen.getByText(/Invalid location "Mars Colony"/i)).toBeInTheDocument();
      expect(screen.getByText(/Invalid status "Probationary"/i)).toBeInTheDocument();
      expect(screen.getByText(/Invalid employment type "Volunteer"/i)).toBeInTheDocument();
    });

    const importBtn = screen.getByRole('button', { name: /import employees/i });
    expect(importBtn).toBeDisabled();
  });

  it('should allow valid employee rows to be imported while blocking invalid employee rows in a mixed batch', async () => {
    const initialEmployeesCount = useEmployeeStore.getState().employees.length;

    render(<ImportEmployeesModal />);

    const csvContent =
      'Employee ID,Name,Email Address,Dept,Role,Location,Status,Employment Type\n' +
      'EMP-9101,Good Employee,good@company.com,IT,Senior Architect,Headquarters,Active,Full-time\n' +
      'EMP-9102,Bad Dept Employee,baddept@company.com,Unsupported Dept XYZ,Manager,Headquarters,Active,Full-time\n' +
      'EMP-9103,Bad Loc Employee,badloc@company.com,HR,Coordinator,Underwater City,Active,Full-time';

    const file = new File([csvContent], 'mixed_batch.csv', { type: 'text/csv' });
    const fileInput = screen.getByTestId('employee-file-upload-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Good Employee')).toBeInTheDocument();
      expect(screen.getByText('Bad Dept Employee')).toBeInTheDocument();
      expect(screen.getByText('Bad Loc Employee')).toBeInTheDocument();
    });

    // 1 ready, 2 invalid
    expect(screen.getByText(/of 3 employees ready for import/i)).toBeInTheDocument();

    const importBtn = screen.getByRole('button', { name: /import 1 employee/i });
    expect(importBtn).not.toBeDisabled();

    fireEvent.click(importBtn);

    // Modal closes
    expect(useEmployeeStore.getState().isImportModalOpen).toBe(false);

    // Only Good Employee was imported
    const employees = useEmployeeStore.getState().employees;
    expect(employees.length).toBe(initialEmployeesCount + 1);

    expect(employees.some((e) => e.email === 'good@company.com')).toBe(true);
    expect(employees.some((e) => e.email === 'baddept@company.com')).toBe(false);
    expect(employees.some((e) => e.email === 'badloc@company.com')).toBe(false);
  });

  it('should accept custom department from existing project employee roster and allow import', async () => {
    useEmployeeStore.setState({
      employees: [
        {
          id: 'emp_custom_dept',
          employeeId: 'EMP-777',
          firstName: 'Existing',
          lastName: 'Leader',
          email: 'custom.dept@company.com',
          phone: '',
          department: 'Robotics & Automation', // Custom project department
          position: 'Head of Robotics',
          status: 'active',
          type: 'full-time',
          location: 'Remote',
          assignedAssets: [],
          createdAt: '2025-01-01',
          updatedAt: '2025-01-01',
        },
      ],
    });

    render(<ImportEmployeesModal />);

    const csvContent =
      'Employee ID,Name,Email Address,Dept,Role\n' +
      'EMP-9201,Robotics Engineer,robotics@company.com,Robotics & Automation,Engineer';

    const file = new File([csvContent], 'custom_project_dept.csv', { type: 'text/csv' });
    const fileInput = screen.getByTestId('employee-file-upload-input');

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Robotics Engineer')).toBeInTheDocument();
    });

    // Should be ready to import because 'Robotics & Automation' is in the project roster
    const importBtn = screen.getByRole('button', { name: /import 1 employee/i });
    expect(importBtn).not.toBeDisabled();
  });
});
