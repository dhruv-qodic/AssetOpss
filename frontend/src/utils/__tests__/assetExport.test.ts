import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as XLSX from 'xlsx';
import {
  generateAssetExportRows,
  createAssetExportWorkbook,
  getAssetExportFilename,
  exportAssetsToExcel,
} from '@/utils/assetExport';
import type { Asset } from '@/types/asset';

describe('Asset Export Utilities (assetExport.ts)', () => {
  const mockAssets: Asset[] = [
    {
      id: 'ast_001',
      assetId: 'A1001',
      name: 'Dell Laptop',
      model: 'Latitude 5440',
      category: 'Laptop',
      status: 'Allocated',
      location: 'Headquarters',
      assignedTo: {
        id: 'emp_001',
        name: 'John Doe',
        email: 'john.doe@company.com',
        department: 'Engineering',
        assignedDate: '2023-09-10',
      },
      serialNumber: 'DL-5440-98214',
      purchaseDate: '2023-08-15',
      purchaseCost: 1299,
      warrantyExpiry: '2026-08-15',
      notes: 'Primary workstation laptop.',
      createdAt: '2023-08-15T10:00:00.000Z',
      updatedAt: '2023-09-10T10:00:00.000Z',
    },
    {
      id: 'ast_002',
      assetId: 'A1002',
      name: 'Dell UltraSharp Monitor',
      model: 'U2723QE',
      category: 'Monitor',
      status: 'Available',
      location: 'New York Office',
      assignedTo: null,
      serialNumber: 'DL-US-44332',
      purchaseDate: '2023-05-20',
      purchaseCost: 650,
      warrantyExpiry: '2026-05-20',
      notes: '27-inch 4K USB-C Hub Monitor.',
      createdAt: '2023-05-20T10:00:00.000Z',
      updatedAt: '2023-05-20T10:00:00.000Z',
    },
    {
      id: 'ast_003',
      assetId: 'A1003',
      name: 'Wireless Mouse',
      category: 'Accessories',
      status: 'Available',
      location: 'London Office',
      assignedTo: null,
      serialNumber: 'MS-99881',
      purchaseDate: '2024-01-10',
      createdAt: '2024-01-10T10:00:00.000Z',
      updatedAt: '2024-01-10T10:00:00.000Z',
    },
  ];

  describe('generateAssetExportRows', () => {
    it('should generate rows with all 13 columns in the exact specified order', () => {
      const rows = generateAssetExportRows(mockAssets);
      expect(rows.length).toBe(3);

      const expectedHeaders = [
        'Asset ID',
        'Asset Name',
        'Model',
        'Category',
        'Status',
        'Location',
        'Department',
        'Assigned Person',
        'Serial Number',
        'Purchase Date',
        'Purchase Cost',
        'Warranty Expiry',
        'Notes',
      ];

      expect(Object.keys(rows[0])).toEqual(expectedHeaders);
      expect(Object.keys(rows[1])).toEqual(expectedHeaders);
      expect(Object.keys(rows[2])).toEqual(expectedHeaders);
    });

    it('should correctly map values from asset data model', () => {
      const rows = generateAssetExportRows([mockAssets[0]]);
      const row = rows[0];

      expect(row['Asset ID']).toBe('A1001');
      expect(row['Asset Name']).toBe('Dell Laptop');
      expect(row['Model']).toBe('Latitude 5440');
      expect(row['Category']).toBe('Laptop');
      expect(row['Status']).toBe('Allocated');
      expect(row['Location']).toBe('Headquarters');
      expect(row['Department']).toBe('Engineering');
      expect(row['Assigned Person']).toBe('John Doe');
      expect(row['Serial Number']).toBe('DL-5440-98214');
      expect(row['Purchase Date']).toBe('2023-08-15');
      expect(row['Purchase Cost']).toBe(1299);
      expect(row['Warranty Expiry']).toBe('2026-08-15');
      expect(row['Notes']).toBe('Primary workstation laptop.');
    });

    it('should leave Department and Assigned Person blank when asset is unassigned', () => {
      const rows = generateAssetExportRows([mockAssets[1]]);
      const row = rows[0];

      expect(row['Department']).toBe('');
      expect(row['Assigned Person']).toBe('');
    });

    it('should never export "undefined", "null", or placeholder strings for missing values', () => {
      const minimalAsset: Asset = {
        id: 'ast_min',
        assetId: 'A9999',
        name: 'Basic Headset',
        category: 'Audio',
        status: 'Available',
        location: 'Remote',
        serialNumber: 'SN-00000',
        purchaseDate: '2024-02-01',
        createdAt: '2024-02-01T00:00:00Z',
        updatedAt: '2024-02-01T00:00:00Z',
      };

      const rows = generateAssetExportRows([minimalAsset]);
      const row = rows[0];

      expect(row['Model']).toBe('');
      expect(row['Department']).toBe('');
      expect(row['Assigned Person']).toBe('');
      expect(row['Purchase Cost']).toBe('');
      expect(row['Warranty Expiry']).toBe('');
      expect(row['Notes']).toBe('');

      // Verify no field contains literal 'undefined' or 'null'
      for (const value of Object.values(row)) {
        expect(value).not.toBe('undefined');
        expect(value).not.toBe('null');
        expect(value).not.toBeNull();
        expect(value).not.toBeUndefined();
      }
    });

    it('should preserve numeric purchase cost and handle invalid cost safely', () => {
      const assetWithZeroCost: Asset = {
        ...mockAssets[0],
        purchaseCost: 0,
      };
      const rows = generateAssetExportRows([assetWithZeroCost]);
      expect(rows[0]['Purchase Cost']).toBe(0);

      const assetWithUndefinedCost: Asset = {
        ...mockAssets[0],
        purchaseCost: undefined,
      };
      const rowsUndefined = generateAssetExportRows([assetWithUndefinedCost]);
      expect(rowsUndefined[0]['Purchase Cost']).toBe('');
    });
  });

  describe('createAssetExportWorkbook', () => {
    it('should build a valid XLSX workbook with worksheet named "Assets"', () => {
      const wb = createAssetExportWorkbook(mockAssets);

      expect(wb.SheetNames).toContain('Assets');
      const ws = wb.Sheets['Assets'];
      expect(ws).toBeDefined();

      const parsedJson = XLSX.utils.sheet_to_json(ws);
      expect(parsedJson.length).toBe(3);
      expect((parsedJson[0] as Record<string, unknown>)['Asset ID']).toBe('A1001');
      expect((parsedJson[1] as Record<string, unknown>)['Asset ID']).toBe('A1002');
      expect((parsedJson[2] as Record<string, unknown>)['Asset ID']).toBe('A1003');
    });

    it('should configure column widths for all 13 columns', () => {
      const wb = createAssetExportWorkbook(mockAssets);
      const ws = wb.Sheets['Assets'];

      expect(ws['!cols']).toBeDefined();
      expect(ws['!cols']?.length).toBe(13);
      ws['!cols']?.forEach((col) => {
        expect(col.wch).toBeGreaterThan(0);
      });
    });

    it('should allow custom sheet name', () => {
      const wb = createAssetExportWorkbook(mockAssets, 'HardwareInventory');
      expect(wb.SheetNames).toEqual(['HardwareInventory']);
    });
  });

  describe('getAssetExportFilename', () => {
    it('should format filename with specified date as AssetOps_Assets_YYYY-MM-DD.xlsx', () => {
      const fixedDate = new Date('2026-10-26T12:00:00.000Z');
      expect(getAssetExportFilename(fixedDate)).toBe('AssetOps_Assets_2026-10-26.xlsx');
    });

    it('should format filename with current date when no argument provided', () => {
      const today = new Date().toISOString().split('T')[0];
      expect(getAssetExportFilename()).toBe(`AssetOps_Assets_${today}.xlsx`);
    });
  });

  describe('exportAssetsToExcel', () => {
    beforeEach(() => {
      vi.spyOn(window.URL, 'createObjectURL').mockReturnValue('blob:mock-asset-url');
      vi.spyOn(window.URL, 'revokeObjectURL').mockReturnValue();
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should throw an error when attempting to export an empty array of assets', () => {
      expect(() => exportAssetsToExcel([])).toThrow('No assets available to export.');
    });

    it('should trigger browser download with correct filename and return export result', () => {
      const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
      const appendChildSpy = vi.spyOn(document.body, 'appendChild');
      const removeChildSpy = vi.spyOn(document.body, 'removeChild');
      const revokeSpy = vi.spyOn(window.URL, 'revokeObjectURL');

      const result = exportAssetsToExcel(mockAssets, {
        filename: 'Custom_Assets_Export.xlsx',
      });

      expect(result.success).toBe(true);
      expect(result.count).toBe(3);
      expect(result.filename).toBe('Custom_Assets_Export.xlsx');

      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(appendChildSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
      expect(revokeSpy).toHaveBeenCalledWith('blob:mock-asset-url');
    });

    it('should default to dynamic filename containing current export date', () => {
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

      const result = exportAssetsToExcel(mockAssets);
      const today = new Date().toISOString().split('T')[0];
      expect(result.filename).toBe(`AssetOps_Assets_${today}.xlsx`);
    });
  });
});
