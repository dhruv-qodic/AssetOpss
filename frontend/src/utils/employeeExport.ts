import * as XLSX from 'xlsx';
import type { Employee } from '@/types/employee';

export interface ExportEmployeeOptions {
  filename?: string;
  sheetName?: string;
}

export interface ExportEmployeeResult {
  success: boolean;
  count: number;
  filename: string;
}

export interface EmployeeExportRow {
  'Employee ID': string;
  'Full Name': string;
  Email: string;
  Department: string;
  Position: string;
  Status: string;
  'Employment Type': string;
  Location: string;
  Phone: string;
}

export function getEmployeeExportFilename(date: Date = new Date()): string {
  const dateStr = date.toISOString().split('T')[0];
  return `AssetOps_Employees_${dateStr}.xlsx`;
}

function safeString(value: string | number | boolean | null | undefined): string {
  if (value === undefined || value === null) return '';
  const str = String(value).trim();
  if (str === 'undefined' || str === 'null') return '';
  return str;
}

export function generateEmployeeExportRows(employees: Employee[]): EmployeeExportRow[] {
  return employees.map((emp) => ({
    'Employee ID': safeString(emp.employeeId),
    'Full Name': safeString(`${emp.firstName} ${emp.lastName}`.trim()),
    Email: safeString(emp.email),
    Department: safeString(emp.department),
    Position: safeString(emp.position),
    Status: safeString(emp.status),
    'Employment Type': safeString(emp.type),
    Location: safeString(emp.location),
    Phone: safeString(emp.phone),
  }));
}

export function exportEmployeesToExcel(
  employees: Employee[],
  options: ExportEmployeeOptions = {},
): ExportEmployeeResult {
  if (employees.length === 0) {
    throw new Error('No employees available to export.');
  }

  const filename = options.filename || getEmployeeExportFilename();
  const sheetName = options.sheetName || 'Employees';
  const rows = generateEmployeeExportRows(employees);
  const ws = XLSX.utils.json_to_sheet(rows);

  ws['!cols'] = [
    { wch: 14 },
    { wch: 24 },
    { wch: 28 },
    { wch: 18 },
    { wch: 24 },
    { wch: 12 },
    { wch: 16 },
    { wch: 20 },
    { wch: 18 },
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
  const blob = new Blob([wbout], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return {
    success: true,
    count: employees.length,
    filename,
  };
}
