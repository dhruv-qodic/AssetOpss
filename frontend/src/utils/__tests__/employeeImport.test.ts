import { describe, it, expect, vi } from 'vitest';
import {
  normalizeEmployeeHeader,
  matchEmployeeStatus,
  matchEmployeeType,
  matchDepartment,
  matchLocation,
  getAvailableDepartments,
  getAvailableLocations,
  validateEmployeeBatch,
  calculateValidationSummary,
  downloadEmployeeSampleTemplate,
  SAMPLE_EMPLOYEE_IMPORT_ROWS,
  type RawFileRow,
} from '@/utils/employeeImport';
import type { Employee } from '@/types/employee';

describe('Employee Import Utilities & Parser', () => {
  describe('normalizeEmployeeHeader', () => {
    it('should map various header variations to canonical keys', () => {
      // Email
      expect(normalizeEmployeeHeader('Email Address')).toBe('email');
      expect(normalizeEmployeeHeader('email_address')).toBe('email');
      expect(normalizeEmployeeHeader('EMAIL')).toBe('email');
      expect(normalizeEmployeeHeader('Work Email')).toBe('email');
      expect(normalizeEmployeeHeader('E-mail')).toBe('email');

      // Department
      expect(normalizeEmployeeHeader('Dept')).toBe('department');
      expect(normalizeEmployeeHeader('dept.')).toBe('department');
      expect(normalizeEmployeeHeader('Department')).toBe('department');
      expect(normalizeEmployeeHeader('Division')).toBe('department');
      expect(normalizeEmployeeHeader('Team')).toBe('department');

      // Role / Position
      expect(normalizeEmployeeHeader('Role')).toBe('position');
      expect(normalizeEmployeeHeader('position')).toBe('position');
      expect(normalizeEmployeeHeader('Job Title')).toBe('position');
      expect(normalizeEmployeeHeader('Designation')).toBe('position');

      // Name
      expect(normalizeEmployeeHeader('Name')).toBe('name');
      expect(normalizeEmployeeHeader('Full Name')).toBe('name');
      expect(normalizeEmployeeHeader('Employee Name')).toBe('name');
      expect(normalizeEmployeeHeader('First Name')).toBe('firstName');
      expect(normalizeEmployeeHeader('Last Name')).toBe('lastName');

      // Employee ID
      expect(normalizeEmployeeHeader('Employee ID')).toBe('employeeId');
      expect(normalizeEmployeeHeader('Emp ID')).toBe('employeeId');
      expect(normalizeEmployeeHeader('Staff ID')).toBe('employeeId');
      expect(normalizeEmployeeHeader('Badge ID')).toBe('employeeId');

      // Status & Type & Location & Phone
      expect(normalizeEmployeeHeader('Status')).toBe('status');
      expect(normalizeEmployeeHeader('Employment Type')).toBe('type');
      expect(normalizeEmployeeHeader('Location')).toBe('location');
      expect(normalizeEmployeeHeader('Phone Number')).toBe('phone');
    });

    it('should trim leading/trailing whitespace and symbols', () => {
      expect(normalizeEmployeeHeader(' * Email Address * ')).toBe('email');
      expect(normalizeEmployeeHeader('## Dept ##')).toBe('department');
      expect(normalizeEmployeeHeader(' _Role_ ')).toBe('position');
    });
  });

  describe('matchEmployeeStatus', () => {
    it('should match valid status strings case-insensitively', () => {
      expect(matchEmployeeStatus('Active')).toBe('active');
      expect(matchEmployeeStatus('active')).toBe('active');
      expect(matchEmployeeStatus('ACTIVE')).toBe('active');
      expect(matchEmployeeStatus('Inactive')).toBe('inactive');
      expect(matchEmployeeStatus('Terminated')).toBe('terminated');
    });

    it('should default to active when value is empty, null, or undefined', () => {
      expect(matchEmployeeStatus('')).toBe('active');
      expect(matchEmployeeStatus(null)).toBe('active');
      expect(matchEmployeeStatus(undefined)).toBe('active');
    });

    it('should return null for unrecognized status string', () => {
      expect(matchEmployeeStatus('On Leave')).toBeNull();
      expect(matchEmployeeStatus('Unknown')).toBeNull();
    });
  });

  describe('matchEmployeeType', () => {
    it('should match valid employment types and common aliases', () => {
      expect(matchEmployeeType('Full-time')).toBe('full-time');
      expect(matchEmployeeType('full time')).toBe('full-time');
      expect(matchEmployeeType('Permanent')).toBe('full-time');
      expect(matchEmployeeType('FT')).toBe('full-time');
      expect(matchEmployeeType('Contractor')).toBe('contractor');
      expect(matchEmployeeType('Contract')).toBe('contractor');
      expect(matchEmployeeType('Temporary')).toBe('contractor');
      expect(matchEmployeeType('Temp')).toBe('contractor');
      expect(matchEmployeeType('Intern')).toBe('intern');
      expect(matchEmployeeType('Internship')).toBe('intern');
    });

    it('should default to full-time when value is empty, null, or undefined', () => {
      expect(matchEmployeeType('')).toBe('full-time');
      expect(matchEmployeeType(null)).toBe('full-time');
      expect(matchEmployeeType(undefined)).toBe('full-time');
    });

    it('should return null for unrecognized type string', () => {
      expect(matchEmployeeType('Consultant')).toBeNull();
      expect(matchEmployeeType('Part-Time Nonstandard')).toBeNull();
    });
  });

  describe('matchDepartment', () => {
    const departments = ['IT', 'HR', 'Finance', 'Engineering', 'Operations'];

    it('should match valid departments case-insensitively and return canonical name', () => {
      expect(matchDepartment('it', departments)).toBe('IT');
      expect(matchDepartment('IT', departments)).toBe('IT');
      expect(matchDepartment('engineering', departments)).toBe('Engineering');
      expect(matchDepartment('OPERATIONS', departments)).toBe('Operations');
      expect(matchDepartment('  finance  ', departments)).toBe('Finance');
    });

    it('should return null for unrecognized departments or empty values', () => {
      expect(matchDepartment('Astronomy', departments)).toBeNull();
      expect(matchDepartment('', departments)).toBeNull();
      expect(matchDepartment(null, departments)).toBeNull();
      expect(matchDepartment(undefined, departments)).toBeNull();
    });
  });

  describe('matchLocation', () => {
    const locations = [
      'Headquarters',
      'New York Office',
      'San Francisco',
      'London Office',
      'Remote',
    ];

    it('should match valid locations case-insensitively and return canonical name', () => {
      expect(matchLocation('headquarters', locations)).toBe('Headquarters');
      expect(matchLocation('NEW YORK OFFICE', locations)).toBe('New York Office');
      expect(matchLocation('san francisco', locations)).toBe('San Francisco');
      expect(matchLocation('remote', locations)).toBe('Remote');
    });

    it('should return null for unrecognized locations or empty values', () => {
      expect(matchLocation('Mars Outpost', locations)).toBeNull();
      expect(matchLocation('Tokyo Office', locations)).toBeNull();
      expect(matchLocation('', locations)).toBeNull();
      expect(matchLocation(null, locations)).toBeNull();
      expect(matchLocation(undefined, locations)).toBeNull();
    });
  });

  describe('getAvailableDepartments & getAvailableLocations', () => {
    it('should combine standard departments with existing employees departments without duplicates', () => {
      const roster: Employee[] = [
        {
          id: 'e1',
          employeeId: 'EMP-1',
          firstName: 'A',
          lastName: 'B',
          email: 'a@b.com',
          phone: '',
          department: 'Custom Lab',
          position: 'Specialist',
          status: 'active',
          type: 'full-time',
          location: 'Berlin Hub',
          assignedAssets: [],
          createdAt: '',
          updatedAt: '',
        },
      ];

      const depts = getAvailableDepartments(roster);
      expect(depts).toContain('IT');
      expect(depts).toContain('Engineering');
      expect(depts).toContain('Custom Lab');

      const locs = getAvailableLocations(roster);
      expect(locs).toContain('Headquarters');
      expect(locs).toContain('Berlin Hub');
    });
  });

  describe('validateEmployeeBatch', () => {
    const existingEmployees: Employee[] = [
      {
        id: 'emp_001',
        employeeId: 'EMP-001',
        firstName: 'Alice',
        lastName: 'Cooper',
        email: 'alice.cooper@company.com',
        phone: '1234567890',
        department: 'IT',
        position: 'DevOps Engineer',
        status: 'active',
        type: 'full-time',
        location: 'Headquarters',
        assignedAssets: [],
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      },
    ];

    it('should validate valid employee rows and mark them as ready', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            'Employee ID': 'EMP-2001',
            Name: 'Bob Dylan',
            'Email Address': 'bob.dylan@company.com',
            Dept: 'Engineering',
            Role: 'Lead Architect',
            Status: 'Active',
            'Employment Type': 'Full-time',
            Location: 'New York Office',
            Phone: '+1-555-0100',
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records).toHaveLength(1);
      expect(records[0].status).toBe('ready');
      expect(records[0].errors).toHaveLength(0);
      expect(records[0].duplicateReasons).toHaveLength(0);
      expect(records[0].parsedData.employeeId).toBe('EMP-2001');
      expect(records[0].parsedData.firstName).toBe('Bob');
      expect(records[0].parsedData.lastName).toBe('Dylan');
      expect(records[0].parsedData.email).toBe('bob.dylan@company.com');
      expect(records[0].parsedData.department).toBe('Engineering');
      expect(records[0].parsedData.position).toBe('Lead Architect');
    });

    it('should apply safe defaults for missing optional fields: Active, Full-time, Headquarters, and generated ID', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: 'Grace Hopper',
            'Email Address': 'grace.hopper@company.com',
            Dept: 'Engineering',
            Role: 'Senior Scientist',
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('ready');
      expect(records[0].parsedData.status).toBe('active');
      expect(records[0].parsedData.type).toBe('full-time');
      expect(records[0].parsedData.location).toBe('Headquarters');
      expect(records[0].parsedData.employeeId).toMatch(/^EMP-/);
      expect(records[0].isGeneratedId).toBe(true);
      expect(records[0].appliedDefaults).toContain('Status (Active)');
      expect(records[0].appliedDefaults).toContain('Type (Full-time)');
      expect(records[0].appliedDefaults).toContain('Location (Headquarters)');
      expect(records[0].appliedDefaults).toContain('Employee ID (Generated)');
    });

    it('should support First Name and Last Name columns', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            'First Name': 'Alan',
            'Last Name': 'Turing',
            Email: 'alan.turing@company.com',
            Department: 'IT',
            Position: 'Fellow',
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('ready');
      expect(records[0].parsedData.firstName).toBe('Alan');
      expect(records[0].parsedData.lastName).toBe('Turing');
      expect(records[0].parsedData.name).toBe('Alan Turing');
    });

    it('should detect missing required fields and mark row as invalid', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'bad_staff.csv',
          fileRowNumber: 2,
          rawRow: {
            // Missing name, email, department, position
            Location: 'London Office',
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('invalid');
      const errorFields = records[0].errors.map((e) => e.field);
      expect(errorFields).toContain('name');
      expect(errorFields).toContain('email');
      expect(errorFields).toContain('department');
      expect(errorFields).toContain('position');
    });

    it('should validate email format and mark invalid emails as invalid', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'bad_email.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: 'John Test',
            Email: 'not-an-email',
            Dept: 'Sales',
            Role: 'Account Executive',
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('invalid');
      expect(records[0].errors.some((e) => e.field === 'email')).toBe(true);
    });

    it('should detect duplicate email against existing directory', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'dup_email.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: 'Alice Cooper Clone',
            Email: 'alice.cooper@company.com', // Duplicate in store
            Dept: 'IT',
            Role: 'Engineer',
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('duplicate');
      expect(records[0].duplicateReasons.length).toBeGreaterThan(0);
      expect(records[0].duplicateReasons[0]).toMatch(/already exists in employee directory/i);
    });

    it('should detect duplicate employeeId against existing directory', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'dup_id.csv',
          fileRowNumber: 2,
          rawRow: {
            'Employee ID': 'EMP-001', // Duplicate in store
            Name: 'Different Name',
            Email: 'different.email@company.com',
            Dept: 'HR',
            Role: 'Recruiter',
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('duplicate');
      expect(records[0].duplicateReasons.length).toBeGreaterThan(0);
      expect(records[0].duplicateReasons[0]).toMatch(/already exists in employee directory/i);
    });

    it('should detect internal batch duplicates for email and employeeId', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'batch.csv',
          fileRowNumber: 2,
          rawRow: {
            'Employee ID': 'EMP-999',
            Name: 'First Person',
            Email: 'shared@company.com',
            Dept: 'Sales',
            Role: 'Rep',
          },
        },
        {
          fileId: 'f1',
          fileName: 'batch.csv',
          fileRowNumber: 3,
          rawRow: {
            'Employee ID': 'EMP-999', // Duplicate within batch
            Name: 'Second Person',
            Email: 'shared@company.com', // Duplicate within batch
            Dept: 'Marketing',
            Role: 'Content Creator',
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('ready');
      expect(records[1].status).toBe('duplicate');
      expect(records[1].duplicateReasons).toHaveLength(2);
      expect(records[1].duplicateReasons[0]).toMatch(/also found in batch\.csv \(Row 2\)/);
      expect(records[1].duplicateReasons[1]).toMatch(/also found in batch\.csv \(Row 2\)/);
    });

    it('should mark row as invalid when department does not exist in AssetOps', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: 'Carlos Vega',
            Email: 'carlos@company.com',
            Dept: 'Astronomy & Astrophysics', // Not a supported department
            Role: 'Stargazer',
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('invalid');
      expect(records[0].errors).toHaveLength(1);
      expect(records[0].errors[0].field).toBe('department');
      expect(records[0].errors[0].message).toMatch(/Invalid department "Astronomy & Astrophysics"/);
      expect(records[0].errors[0].message).toMatch(/Department does not exist in AssetOps/);
    });

    it('should mark row as invalid when location is unsupported', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: 'Kira Nerys',
            Email: 'kira@company.com',
            Dept: 'IT',
            Role: 'Officer',
            Location: 'Deep Space Station', // Unsupported location
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('invalid');
      expect(records[0].errors.some((e) => e.field === 'location')).toBe(true);
      const locError = records[0].errors.find((e) => e.field === 'location');
      expect(locError?.message).toMatch(/Invalid location "Deep Space Station"/);
    });

    it('should mark row as invalid when status is unsupported', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: 'Lando Calrissian',
            Email: 'lando@company.com',
            Dept: 'Sales',
            Role: 'Baron Administrator',
            Status: 'Suspended Indefinitely', // Unsupported status
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('invalid');
      expect(records[0].errors.some((e) => e.field === 'status')).toBe(true);
      const statusError = records[0].errors.find((e) => e.field === 'status');
      expect(statusError?.message).toMatch(/Invalid status "Suspended Indefinitely"/);
    });

    it('should mark row as invalid when employment type is unsupported', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: 'Chewbacca',
            Email: 'chewie@company.com',
            Dept: 'Engineering',
            Role: 'First Mate',
            'Employment Type': 'Freelance Smuggler', // Unsupported type
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('invalid');
      expect(records[0].errors.some((e) => e.field === 'type')).toBe(true);
      const typeError = records[0].errors.find((e) => e.field === 'type');
      expect(typeError?.message).toMatch(/Invalid employment type "Freelance Smuggler"/);
    });

    it('should normalize case-insensitive valid department and location values to canonical casing', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: 'Luke Skywalker',
            Email: 'luke@company.com',
            Dept: 'engineering', // lowercase
            Role: 'Pilot',
            Location: 'new york office', // lowercase
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('ready');
      expect(records[0].parsedData.department).toBe('Engineering');
      expect(records[0].parsedData.location).toBe('New York Office');
    });

    it('should accept department present in existing project employee roster', () => {
      const customRoster: Employee[] = [
        ...existingEmployees,
        {
          id: 'emp_custom',
          employeeId: 'EMP-999',
          firstName: 'Legacy',
          lastName: 'Leader',
          email: 'legacy@company.com',
          phone: '',
          department: 'Special Operations',
          position: 'Director',
          status: 'active',
          type: 'full-time',
          location: 'Remote',
          assignedAssets: [],
          createdAt: '',
          updatedAt: '',
        },
      ];

      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: 'Special Agent',
            Email: 'agent@company.com',
            Dept: 'Special Operations', // Exists in project roster
            Role: 'Operative',
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, customRoster);
      expect(records[0].status).toBe('ready');
      expect(records[0].parsedData.department).toBe('Special Operations');
    });

    it('should respect custom options.availableDepartments', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: 'Strict Dept Test',
            Email: 'strict@company.com',
            Dept: 'IT',
            Role: 'Developer',
          },
        },
      ];

      // Custom options with only HR allowed
      const records = validateEmployeeBatch(rawRows, existingEmployees, {
        availableDepartments: ['HR'],
      });
      expect(records[0].status).toBe('invalid');
      expect(records[0].errors[0].field).toBe('department');
    });

    it('should capture multiple validation errors on a single row', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: '', // Missing
            Email: 'invalid-email', // Bad format
            Dept: 'Nonexistent Dept', // Unsupported department
            Role: '', // Missing
            Status: 'Unknown Status', // Unsupported status
            Type: 'Unknown Type', // Unsupported type
            Location: 'Outer Space', // Unsupported location
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records[0].status).toBe('invalid');
      const fields = records[0].errors.map((e) => e.field);
      expect(fields).toContain('name');
      expect(fields).toContain('email');
      expect(fields).toContain('department');
      expect(fields).toContain('position');
      expect(fields).toContain('status');
      expect(fields).toContain('type');
      expect(fields).toContain('location');
    });

    it('should keep valid rows ready when other rows in the same batch have validation errors', () => {
      const rawRows: RawFileRow[] = [
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 2,
          rawRow: {
            Name: 'Valid Worker',
            Email: 'valid.worker@company.com',
            Dept: 'IT',
            Role: 'DevOps Engineer',
            Location: 'Headquarters',
          },
        },
        {
          fileId: 'f1',
          fileName: 'staff.csv',
          fileRowNumber: 3,
          rawRow: {
            Name: 'Invalid Worker',
            Email: 'invalid.worker@company.com',
            Dept: 'Unsupported Department XYZ',
            Role: 'Specialist',
          },
        },
      ];

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records).toHaveLength(2);
      expect(records[0].status).toBe('ready');
      expect(records[0].errors).toHaveLength(0);
      expect(records[1].status).toBe('invalid');
      expect(records[1].errors.some((e) => e.field === 'department')).toBe(true);

      // Verify valid rows can be filtered for import
      const readyToImport = records.filter((r) => r.status === 'ready');
      expect(readyToImport).toHaveLength(1);
      expect(readyToImport[0].parsedData.name).toBe('Valid Worker');
    });

    it('should correctly validate all rows from SAMPLE_EMPLOYEE_IMPORT_ROWS without modifications', () => {
      const rawRows: RawFileRow[] = SAMPLE_EMPLOYEE_IMPORT_ROWS.map((row, idx) => ({
        fileId: 'template',
        fileName: 'sample_template.xlsx',
        fileRowNumber: idx + 2,
        rawRow: row,
      }));

      const records = validateEmployeeBatch(rawRows, existingEmployees);
      expect(records).toHaveLength(SAMPLE_EMPLOYEE_IMPORT_ROWS.length);
      // All template rows should be completely ready
      records.forEach((record) => {
        expect(record.status).toBe('ready');
        expect(record.errors).toHaveLength(0);
      });
    });
  });

  describe('calculateValidationSummary', () => {
    it('should accurately calculate ready, invalid, duplicate, and total counts', () => {
      const records = [
        { status: 'ready' as const },
        { status: 'ready' as const },
        { status: 'invalid' as const },
        { status: 'duplicate' as const },
      ];

      const summary = calculateValidationSummary(records, 2);
      expect(summary.totalRows).toBe(4);
      expect(summary.readyRows).toBe(2);
      expect(summary.invalidRows).toBe(1);
      expect(summary.duplicateRows).toBe(1);
      expect(summary.fileCount).toBe(2);
    });
  });

  describe('downloadEmployeeSampleTemplate', () => {
    it('should trigger spreadsheet download for csv and xlsx formats', () => {
      const createElementSpy = vi.spyOn(document, 'createElement');
      const appendChildSpy = vi.spyOn(document.body, 'appendChild');
      const removeChildSpy = vi.spyOn(document.body, 'removeChild');

      downloadEmployeeSampleTemplate('csv');
      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();

      downloadEmployeeSampleTemplate('xlsx');
      expect(createElementSpy).toHaveBeenCalledWith('a');

      createElementSpy.mockRestore();
      appendChildSpy.mockRestore();
      removeChildSpy.mockRestore();
    });
  });
});
