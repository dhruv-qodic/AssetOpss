import * as XLSX from 'xlsx';
import type { Employee, EmployeeStatus, EmployeeType, CreateEmployeeInput } from '@/types/employee';
import { EMPLOYEE_DEPARTMENTS, LOCATIONS } from '@/constant/employee.constants';
import { useDepartmentStore } from '@/store/useDepartmentStore';
import { useLocationStore } from '@/store/useLocationStore';
import {
  generateId,
  parseSingleFile,
  calculateValidationSummary,
  toCleanString,
  downloadSpreadsheet,
  type UploadedFileInfo,
  type RawFileRow,
  type ParsedRowError,
  type RowValidationStatus,
  type ValidationSummary,
} from './fileImport';

export {
  generateId,
  parseSingleFile,
  calculateValidationSummary,
  toCleanString,
  type UploadedFileInfo,
  type RawFileRow,
  type ParsedRowError,
  type RowValidationStatus,
  type ValidationSummary,
};

export interface ParsedEmployeeRecord {
  tempId: string;
  fileId: string;
  fileName: string;
  fileRowNumber: number;
  rawRow: Record<string, unknown>;
  parsedData: CreateEmployeeInput;
  status: RowValidationStatus;
  errors: ParsedRowError[];
  duplicateReasons: string[];
  isGeneratedId: boolean;
  appliedDefaults: string[];
}

export type NormalizedEmployeeKey =
  | 'employeeId'
  | 'firstName'
  | 'lastName'
  | 'name'
  | 'email'
  | 'department'
  | 'position'
  | 'status'
  | 'type'
  | 'location'
  | 'phone';

/**
 * Standard column aliases mapped to canonical keys
 */
const EMPLOYEE_HEADER_MAPPINGS: Partial<Record<string, NormalizedEmployeeKey>> = {
  // employeeId
  employeeid: 'employeeId',
  employee_id: 'employeeId',
  'employee id': 'employeeId',
  empid: 'employeeId',
  emp_id: 'employeeId',
  'emp id': 'employeeId',
  id: 'employeeId',
  staffid: 'employeeId',
  staff_id: 'employeeId',
  'staff id': 'employeeId',
  badgeid: 'employeeId',
  badge_id: 'employeeId',
  'badge id': 'employeeId',
  badgenumber: 'employeeId',
  'badge number': 'employeeId',

  // firstName
  firstname: 'firstName',
  first_name: 'firstName',
  'first name': 'firstName',
  fname: 'firstName',
  givenname: 'firstName',
  given_name: 'firstName',
  'given name': 'firstName',

  // lastName
  lastname: 'lastName',
  last_name: 'lastName',
  'last name': 'lastName',
  lname: 'lastName',
  surname: 'lastName',
  familyname: 'lastName',
  family_name: 'lastName',
  'family name': 'lastName',

  // name (full name)
  name: 'name',
  fullname: 'name',
  full_name: 'name',
  'full name': 'name',
  employeename: 'name',
  employee_name: 'name',
  'employee name': 'name',
  staffname: 'name',
  staff_name: 'name',
  'staff name': 'name',
  workername: 'name',
  worker_name: 'name',
  'worker name': 'name',

  // email
  email: 'email',
  emailaddress: 'email',
  email_address: 'email',
  'email address': 'email',
  mail: 'email',
  'e-mail': 'email',
  'e-mailaddress': 'email',
  'e-mail_address': 'email',
  'e-mail address': 'email',
  workemail: 'email',
  work_email: 'email',
  'work email': 'email',

  // department
  department: 'department',
  dept: 'department',
  'dept.': 'department',
  departmentname: 'department',
  department_name: 'department',
  'department name': 'department',
  division: 'department',
  team: 'department',
  businessunit: 'department',
  business_unit: 'department',
  'business unit': 'department',
  orgunit: 'department',
  org_unit: 'department',
  'org unit': 'department',
  unit: 'department',

  // position / role
  position: 'position',
  role: 'position',
  jobrole: 'position',
  job_role: 'position',
  'job role': 'position',
  jobtitle: 'position',
  job_title: 'position',
  'job title': 'position',
  title: 'position',
  designation: 'position',
  occupation: 'position',

  // status
  status: 'status',
  employeestatus: 'status',
  employee_status: 'status',
  'employee status': 'status',
  employmentstatus: 'status',
  employment_status: 'status',
  'employment status': 'status',
  state: 'status',
  activestatus: 'status',
  'active status': 'status',

  // type (employment type)
  type: 'type',
  employeetype: 'type',
  employee_type: 'type',
  'employee type': 'type',
  employmenttype: 'type',
  employment_type: 'type',
  'employment type': 'type',
  worktype: 'type',
  work_type: 'type',
  'work type': 'type',
  jobtype: 'type',
  job_type: 'type',
  'job type': 'type',
  contracttype: 'type',
  'contract type': 'type',

  // location
  location: 'location',
  employeelocation: 'location',
  employee_location: 'location',
  'employee location': 'location',
  office: 'location',
  officelocation: 'location',
  office_location: 'location',
  'office location': 'location',
  workplace: 'location',
  worklocation: 'location',
  work_location: 'location',
  'work location': 'location',
  site: 'location',
  branch: 'location',
  city: 'location',

  // phone
  phone: 'phone',
  phonenumber: 'phone',
  phone_number: 'phone',
  'phone number': 'phone',
  mobile: 'phone',
  mobilenumber: 'phone',
  mobile_number: 'phone',
  'mobile number': 'phone',
  contact: 'phone',
  contactnumber: 'phone',
  contact_number: 'phone',
  'contact number': 'phone',
  tel: 'phone',
  telephone: 'phone',
};

/**
 * @description: Normalize an arbitrary header string to a canonical employee key if recognized
 * @param {string} rawHeader - Raw header string
 * @returns {string} Normalized canonical key
 */
export function normalizeEmployeeHeader(rawHeader: string): string {
  const clean = rawHeader
    .toLowerCase()
    .trim()
    .replace(/^[*_#\s]+|[*_#\s]+$/g, '');

  const mappedClean = EMPLOYEE_HEADER_MAPPINGS[clean];
  if (mappedClean) {
    return mappedClean;
  }

  const alphanumeric = clean.replace(/[^a-z0-9]/g, '');
  const mappedAlphanumeric = EMPLOYEE_HEADER_MAPPINGS[alphanumeric];
  if (mappedAlphanumeric) {
    return mappedAlphanumeric;
  }

  return clean;
}

/**
 * @description: Case-insensitive match for employee status enum
 * @param {unknown} raw - Raw value
 * @returns {EmployeeStatus | null} Matched status or null
 */
export function matchEmployeeStatus(raw: unknown): EmployeeStatus | null {
  if (raw === null || raw === undefined || raw === '') {
    return 'active';
  }
  if (typeof raw !== 'string') return null;
  const lower = raw.trim().toLowerCase();
  if (lower === 'active') return 'active';
  if (lower === 'inactive') return 'inactive';
  if (lower === 'terminated') return 'terminated';
  return null;
}

/**
 * @description: Case-insensitive match for employee employment type enum
 * @param {unknown} raw - Raw value
 * @returns {EmployeeType | null} Matched type or null
 */
export function matchEmployeeType(raw: unknown): EmployeeType | null {
  if (raw === null || raw === undefined || raw === '') {
    return 'full-time';
  }
  if (typeof raw !== 'string') return null;
  const lower = raw
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, '');
  if (lower === 'fulltime' || lower === 'ft' || lower === 'permanent') return 'full-time';
  if (lower === 'contractor' || lower === 'contract' || lower === 'temporary' || lower === 'temp')
    return 'contractor';
  if (lower === 'intern' || lower === 'internship') return 'intern';
  return null;
}

/**
 * @description: Extract all available departments across AssetOps configuration and active employee roster
 * @param {Employee[]} [existingEmployees] - Currently loaded employees
 * @param {string[]} [extraDepartments] - Additional project departments if specified
 * @returns {string[]} Deduplicated list of available department names
 */
export function getAvailableDepartments(
  existingEmployees: Employee[] = [],
  extraDepartments: string[] = [],
): string[] {
  const result: string[] = [];
  const seen = new Set<string>();

  const add = (dept: unknown) => {
    if (typeof dept !== 'string') return;
    const trimmed = dept.trim();
    const lower = trimmed.toLowerCase();
    if (trimmed && !seen.has(lower)) {
      seen.add(lower);
      result.push(trimmed);
    }
  };

  for (const dept of EMPLOYEE_DEPARTMENTS) {
    add(dept);
  }
  try {
    const storeDepts = useDepartmentStore.getState().departments;
    for (const d of storeDepts) {
      add(d.name);
    }
  } catch {
    // ignore in environments where store is not initialized
  }
  for (const dept of extraDepartments) {
    add(dept);
  }
  for (const emp of existingEmployees) {
    if (emp.department) {
      add(emp.department);
    }
  }

  return result;
}

/**
 * @description: Extract all available locations across AssetOps configuration and active employee roster
 * @param {Employee[]} [existingEmployees] - Currently loaded employees
 * @param {string[]} [extraLocations] - Additional project locations if specified
 * @returns {string[]} Deduplicated list of available location names
 */
export function getAvailableLocations(
  existingEmployees: Employee[] = [],
  extraLocations: string[] = [],
): string[] {
  const result: string[] = [];
  const seen = new Set<string>();

  const add = (loc: unknown) => {
    if (typeof loc !== 'string') return;
    const trimmed = loc.trim();
    const lower = trimmed.toLowerCase();
    if (trimmed && !seen.has(lower)) {
      seen.add(lower);
      result.push(trimmed);
    }
  };

  for (const loc of LOCATIONS) {
    add(loc);
  }
  try {
    const storeLocs = useLocationStore.getState().locations;
    for (const l of storeLocs) {
      add(l.name);
    }
  } catch {
    // ignore in environments where store is not initialized
  }
  for (const loc of extraLocations) {
    add(loc);
  }
  for (const emp of existingEmployees) {
    if (emp.location) {
      add(emp.location);
    }
  }

  return result;
}

/**
 * @description: Case-insensitive match for department against available departments
 * @param {unknown} raw - Raw value
 * @param {string[]} availableDepartments - Allowed departments list
 * @returns {string | null} Canonical department name or null
 */
export function matchDepartment(raw: unknown, availableDepartments: string[]): string | null {
  if (typeof raw !== 'string') return null;
  const clean = raw.trim().toLowerCase();
  if (!clean) return null;
  const found = availableDepartments.find((dept) => dept.trim().toLowerCase() === clean);
  return found || null;
}

/**
 * @description: Case-insensitive match for location against available locations
 * @param {unknown} raw - Raw value
 * @param {string[]} availableLocations - Allowed locations list
 * @returns {string | null} Canonical location name or null
 */
export function matchLocation(raw: unknown, availableLocations: string[]): string | null {
  if (typeof raw !== 'string') return null;
  const clean = raw.trim().toLowerCase();
  if (!clean) return null;
  const found = availableLocations.find((loc) => loc.trim().toLowerCase() === clean);
  return found || null;
}

export interface EmployeeValidationOptions {
  availableDepartments?: string[];
  availableLocations?: string[];
  allowedStatuses?: EmployeeStatus[];
  allowedTypes?: EmployeeType[];
}

/**
 * @description: Email format regex validator
 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * @description: Validate a batch of raw employee rows from uploaded spreadsheets
 * @param {RawFileRow[]} allRawRows - All parsed raw rows
 * @param {Employee[]} existingEmployees - Existing employee roster from store
 * @param {EmployeeValidationOptions} [options] - Custom validation options or constraints
 * @returns {ParsedEmployeeRecord[]} Batch validation results
 */
export function validateEmployeeBatch(
  allRawRows: RawFileRow[],
  existingEmployees: Employee[],
  options?: EmployeeValidationOptions,
): ParsedEmployeeRecord[] {
  const availableDepartments =
    options?.availableDepartments ?? getAvailableDepartments(existingEmployees);
  const availableLocations =
    options?.availableLocations ?? getAvailableLocations(existingEmployees);
  // Pre-index existing employees for duplicate checks (case-insensitive)
  const existingEmailMap = new Map<string, Employee>();
  const existingIdMap = new Map<string, Employee>();

  for (const emp of existingEmployees) {
    if (emp.email) {
      existingEmailMap.set(emp.email.trim().toLowerCase(), emp);
    }
    if (emp.employeeId) {
      existingIdMap.set(emp.employeeId.trim().toLowerCase(), emp);
    }
    if (emp.id) {
      existingIdMap.set(emp.id.trim().toLowerCase(), emp);
    }
  }

  // Track batch-level emails and IDs to detect internal batch duplicates
  const batchEmailMap = new Map<string, { fileName: string; rowNumber: number }>();
  const batchIdMap = new Map<string, { fileName: string; rowNumber: number }>();

  return allRawRows.map((item, index) => {
    const { fileId, fileName, fileRowNumber, rawRow } = item;
    const errors: ParsedRowError[] = [];
    const duplicateReasons: string[] = [];
    const appliedDefaults: string[] = [];

    // Map row headers to normalized keys
    const normalizedRow: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(rawRow)) {
      const canonicalKey = normalizeEmployeeHeader(key);
      normalizedRow[canonicalKey] = val;
    }

    // 1. Name Resolution (Supports Name or First Name + Last Name)
    const rawFirstName = toCleanString(normalizedRow.firstName);
    const rawLastName = toCleanString(normalizedRow.lastName);
    const rawFullName = toCleanString(normalizedRow.name);

    let firstName = '';
    let lastName = '';
    let resolvedName = '';

    if (rawFirstName || rawLastName) {
      firstName = rawFirstName;
      lastName = rawLastName;
      resolvedName = `${rawFirstName} ${rawLastName}`.trim();
    } else if (rawFullName) {
      resolvedName = rawFullName;
      const spaceIdx = rawFullName.indexOf(' ');
      if (spaceIdx > 0) {
        firstName = rawFullName.slice(0, spaceIdx).trim();
        lastName = rawFullName.slice(spaceIdx + 1).trim();
      } else {
        firstName = rawFullName;
        lastName = '';
      }
    }

    if (!resolvedName) {
      errors.push({ field: 'name', message: 'Employee name is required' });
    } else if (resolvedName.length < 2) {
      errors.push({ field: 'name', message: 'Employee name must be at least 2 characters' });
    }

    // 2. Email Validation
    const email = toCleanString(normalizedRow.email);
    if (!email) {
      errors.push({ field: 'email', message: 'Email address is required' });
    } else if (!EMAIL_REGEX.test(email)) {
      errors.push({ field: 'email', message: 'Invalid email address format' });
    }

    // 3. Department Validation
    const rawDepartment = toCleanString(normalizedRow.department);
    let department = rawDepartment;
    if (!rawDepartment) {
      errors.push({ field: 'department', message: 'Department is required' });
    } else {
      const matchedDept = matchDepartment(rawDepartment, availableDepartments);
      if (!matchedDept) {
        errors.push({
          field: 'department',
          message: `Invalid department "${rawDepartment}". Department does not exist in AssetOps. Valid options: ${availableDepartments.join(', ')}`,
        });
      } else {
        department = matchedDept;
      }
    }

    // 4. Position / Role Validation
    const position = toCleanString(normalizedRow.position);
    if (!position) {
      errors.push({ field: 'position', message: 'Position / Role is required' });
    }

    // 5. Status Resolution & Default
    const rawStatus = toCleanString(normalizedRow.status);
    let matchedStatus: EmployeeStatus | null = null;
    if (rawStatus) {
      matchedStatus = matchEmployeeStatus(rawStatus);
      if (!matchedStatus) {
        errors.push({
          field: 'status',
          message: `Invalid status "${rawStatus}". Valid options: Active, Inactive, Terminated`,
        });
      }
    }
    const status: EmployeeStatus = matchedStatus || 'active';
    if (!rawStatus) {
      appliedDefaults.push('Status (Active)');
    }

    // 6. Employment Type Resolution & Default
    const rawType = toCleanString(normalizedRow.type);
    let matchedType: EmployeeType | null = null;
    if (rawType) {
      matchedType = matchEmployeeType(rawType);
      if (!matchedType) {
        errors.push({
          field: 'type',
          message: `Invalid employment type "${rawType}". Valid options: Full-time, Contractor, Intern`,
        });
      }
    }
    const type: EmployeeType = matchedType || 'full-time';
    if (!rawType) {
      appliedDefaults.push('Type (Full-time)');
    }

    // 7. Location Resolution & Default
    const rawLocation = toCleanString(normalizedRow.location);
    const defaultLocation =
      availableLocations.find((loc) => loc.trim().toLowerCase() === 'headquarters') ||
      availableLocations[0] ||
      'Headquarters';
    let location = defaultLocation;

    if (rawLocation) {
      const matchedLoc = matchLocation(rawLocation, availableLocations);
      if (!matchedLoc) {
        errors.push({
          field: 'location',
          message: `Invalid location "${rawLocation}". Location does not exist in AssetOps. Valid options: ${availableLocations.join(', ')}`,
        });
        location = rawLocation;
      } else {
        location = matchedLoc;
      }
    } else {
      appliedDefaults.push(`Location (${defaultLocation})`);
    }

    // 8. Employee ID Resolution & Safe Default Generation
    const rawEmployeeId = toCleanString(normalizedRow.employeeId).toUpperCase();
    let employeeId = rawEmployeeId;
    let isGeneratedId = false;

    if (!employeeId) {
      isGeneratedId = true;
      employeeId = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
      appliedDefaults.push('Employee ID (Generated)');
    } else if (!/^EMP-\d{4}$/.test(employeeId)) {
      errors.push({
        field: 'employeeId',
        message: 'Employee ID must follow the format EMP-XXXX (e.g., EMP-1234)',
      });
    }

    // 9. Phone (Optional)
    const phone = toCleanString(normalizedRow.phone);

    // --- Duplicate Checks ---
    // A. Email Duplicates
    if (email && EMAIL_REGEX.test(email)) {
      const emailKey = email.toLowerCase();
      const exist = existingEmailMap.get(emailKey);
      if (exist) {
        duplicateReasons.push(
          `Email "${email}" already exists in employee directory (${exist.firstName} ${exist.lastName})`,
        );
      }
      const prev = batchEmailMap.get(emailKey);
      if (prev) {
        duplicateReasons.push(
          `Duplicate email "${email}" also found in ${prev.fileName} (Row ${prev.rowNumber})`,
        );
      } else {
        batchEmailMap.set(emailKey, { fileName, rowNumber: fileRowNumber });
      }
    }

    // B. Employee ID Duplicates (Only check when provided in raw row)
    if (rawEmployeeId && /^EMP-\d{4}$/.test(rawEmployeeId)) {
      const idKey = rawEmployeeId.toLowerCase();
      const exist = existingIdMap.get(idKey);
      if (exist) {
        duplicateReasons.push(
          `Employee ID "${rawEmployeeId}" already exists in employee directory (${exist.firstName} ${exist.lastName})`,
        );
      }
      const prev = batchIdMap.get(idKey);
      if (prev) {
        duplicateReasons.push(
          `Duplicate Employee ID "${rawEmployeeId}" also found in ${prev.fileName} (Row ${prev.rowNumber})`,
        );
      } else {
        batchIdMap.set(idKey, { fileName, rowNumber: fileRowNumber });
      }
    }

    // Determine row status
    let rowStatus: RowValidationStatus = 'ready';
    if (errors.length > 0) {
      rowStatus = 'invalid';
    } else if (duplicateReasons.length > 0) {
      rowStatus = 'duplicate';
    }

    const parsedData: CreateEmployeeInput = {
      employeeId,
      firstName: firstName || 'Employee',
      lastName,
      name: resolvedName,
      email,
      department,
      position,
      status,
      type,
      location,
      phone,
    };

    return {
      tempId: generateId(`emp_import_${fileId}_${index}`),
      fileId,
      fileName,
      fileRowNumber,
      rawRow,
      parsedData,
      status: rowStatus,
      errors,
      duplicateReasons,
      isGeneratedId,
      appliedDefaults,
    };
  });
}

/**
 * @description: Sample template rows for employee bulk imports
 */
export const SAMPLE_EMPLOYEE_IMPORT_ROWS: Array<Record<string, string>> = [
  {
    'Employee ID': 'EMP-1001',
    Name: 'Sarah Jenkins',
    'Email Address': 'sarah.jenkins@company.com',
    Dept: 'IT',
    Role: 'Senior Cloud Architect',
    Status: 'Active',
    'Employment Type': 'Full-time',
    Location: 'Headquarters',
    Phone: '+1 (555) 234-5678',
  },
  {
    'Employee ID': 'EMP-1002',
    Name: 'Marcus Vance',
    'Email Address': 'marcus.vance@company.com',
    Dept: 'HR',
    Role: 'Talent Acquisition Lead',
    Status: 'Active',
    'Employment Type': 'Full-time',
    Location: 'New York Office',
    Phone: '+1 (555) 345-6789',
  },
  {
    'Employee ID': '',
    Name: 'Elena Rostova',
    'Email Address': 'elena.rostova@company.com',
    Dept: 'Finance',
    Role: 'Financial Analyst',
    Status: '',
    'Employment Type': '',
    Location: '',
    Phone: '+1 (555) 456-7890',
  },
  {
    'Employee ID': 'EMP-1004',
    Name: 'David Kim',
    'Email Address': 'david.kim@company.com',
    Dept: 'Marketing',
    Role: 'Product Marketing Manager',
    Status: 'Active',
    'Employment Type': 'Full-time',
    Location: 'San Francisco',
    Phone: '+1 (555) 567-8901',
  },
];

/**
 * @description: Trigger client-side download of a sample CSV or Excel employee template
 * @param {'csv' | 'xlsx'} format - Format to download
 * @returns {void}
 */
export function downloadEmployeeSampleTemplate(format: 'csv' | 'xlsx'): void {
  const ws = XLSX.utils.json_to_sheet(SAMPLE_EMPLOYEE_IMPORT_ROWS);

  // Set column widths
  ws['!cols'] = [
    { wch: 16 }, // Employee ID
    { wch: 22 }, // Name
    { wch: 30 }, // Email Address
    { wch: 16 }, // Dept
    { wch: 28 }, // Role
    { wch: 14 }, // Status
    { wch: 18 }, // Employment Type
    { wch: 20 }, // Location
    { wch: 20 }, // Phone
  ];

  downloadSpreadsheet(ws, 'Employee_Template', 'assetops_employee_template', format);
}
