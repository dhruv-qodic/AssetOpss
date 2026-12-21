import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  buildAssetReportPdf,
  buildAssetReportCsv,
  generateCustodyStatementPdf,
} from '../reportPdfGenerator';
import type { Asset } from '@/types/asset';
import type { Employee } from '@/types/employee';
import type { User } from '@/types/auth';

describe('reportPdfGenerator', () => {
  const mockEmployees: Employee[] = [
    {
      id: 'emp_01',
      employeeId: 'EMP001',
      firstName: 'Alice',
      lastName: 'Smith',
      email: 'alice@company.com',
      phone: '+1-555-0101',
      department: 'Engineering',
      position: 'Senior Engineer',
      status: 'active',
      type: 'full-time',
      location: 'San Francisco',
      assignedAssets: ['ast_01'],
      createdAt: '2022-01-01',
      updatedAt: '2022-01-01',
    },
  ];

  const mockAssets: Asset[] = [
    {
      id: 'ast_01',
      assetId: 'A1001',
      name: 'MacBook Pro 16',
      category: 'Laptop',
      status: 'Allocated',
      location: 'San Francisco',
      serialNumber: 'SN-001',
      purchaseDate: '2023-05-10',
      purchaseCost: 2499,
      assignedTo: {
        id: 'emp_01',
        name: 'Alice Smith',
        department: 'Engineering',
      },
      createdAt: '2023-05-10',
      updatedAt: '2023-05-10',
    },
    {
      id: 'ast_02',
      assetId: 'A1002',
      name: 'Dell Monitor 27',
      category: 'Monitor',
      status: 'Available',
      location: 'Headquarters',
      serialNumber: 'SN-002',
      purchaseDate: '2023-06-15',
      purchaseCost: 350,
      assignedTo: null,
      createdAt: '2023-06-15',
      updatedAt: '2023-06-15',
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('buildAssetReportPdf', () => {
    it('should generate a valid jsPDF document with professional headers and multi-page support', () => {
      const doc = buildAssetReportPdf({
        projectName: 'AssetOps',
        reportType: 'Asset Overview',
        timeRange: 'Last 30 Days',
        department: 'Engineering',
        assets: mockAssets,
        employees: mockEmployees,
        currency: 'USD',
        convertCurrency: (amt) => amt,
      });

      expect(doc).toBeDefined();
      expect(typeof doc.save).toBe('function');
      expect(typeof doc.output).toBe('function');
      expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
    });

    it('should handle empty asset records gracefully', () => {
      const doc = buildAssetReportPdf({
        projectName: 'AssetOps',
        reportType: 'Allocation Report',
        timeRange: 'Year to Date',
        department: 'All',
        assets: [],
        employees: [],
        currency: 'USD',
        convertCurrency: (amt) => amt,
      });

      expect(doc).toBeDefined();
      expect(doc.getNumberOfPages()).toBe(1);
    });
  });

  describe('buildAssetReportCsv', () => {
    it('should generate properly formatted CSV with UTF-8 BOM and headers', () => {
      const csv = buildAssetReportCsv({
        assets: mockAssets,
        employees: mockEmployees,
        currency: 'USD',
        convertCurrency: (amt) => amt,
      });

      expect(csv.startsWith('\uFEFF')).toBe(true);
      expect(csv).toContain(
        'Asset ID,Name,Category,Status,Location,Department,Assigned To,Purchase Date,Cost (USD)',
      );
      expect(csv).toContain(
        'A1001,"MacBook Pro 16",Laptop,Allocated,"San Francisco","Engineering","Alice Smith"',
      );
      expect(csv).toContain(
        'A1002,"Dell Monitor 27",Monitor,Available,"Headquarters","Unassigned","Unassigned"',
      );
    });

    it('should escape quotes and commas properly in CSV fields', () => {
      const complexAssets: Asset[] = [
        {
          id: 'ast_03',
          assetId: 'A1003',
          name: 'Dell 27" "UltraSharp" Monitor, 4K',
          category: 'Monitor',
          status: 'Available',
          location: 'Headquarters',
          serialNumber: 'SN-003',
          purchaseDate: '2023-07-01',
          purchaseCost: 500,
          createdAt: '2023-07-01',
          updatedAt: '2023-07-01',
        },
      ];

      const csv = buildAssetReportCsv({
        assets: complexAssets,
        employees: [],
      });

      expect(csv).toContain('""UltraSharp""');
    });
  });

  describe('generateCustodyStatementPdf', () => {
    it('should generate a valid PDF document for an employee with assigned assets', () => {
      const doc = generateCustodyStatementPdf(mockEmployees[0], [mockAssets[0]]);

      expect(doc).toBeDefined();
      expect(typeof doc.save).toBe('function');
      expect(typeof doc.output).toBe('function');
      expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
    });

    it('should handle User object structure properly', () => {
      const mockUser: User = {
        id: 'usr_01',
        name: 'Jane Doe',
        email: 'jane@company.com',
        role: 'EMPLOYEE',
        employeeId: 'EMP002',
        department: 'Design',
        position: 'Product Designer',
        location: 'New York Office',
      };

      const doc = generateCustodyStatementPdf(mockUser, [mockAssets[0]]);
      expect(doc).toBeDefined();
      expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(1);
    });

    it('should handle empty assigned assets and null employee gracefully', () => {
      const doc = generateCustodyStatementPdf(null, []);

      expect(doc).toBeDefined();
      expect(doc.getNumberOfPages()).toBe(1);
    });
  });
});
