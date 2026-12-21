import * as XLSX from 'xlsx';
import type { Asset } from '@/types/asset';

export interface ExportAssetOptions {
  filename?: string;
  sheetName?: string;
}

export interface ExportAssetResult {
  success: boolean;
  count: number;
  filename: string;
}

export interface AssetExportRow {
  'Asset ID': string;
  'Asset Name': string;
  Model: string;
  Category: string;
  Status: string;
  Location: string;
  Department: string;
  'Assigned Person': string;
  'Serial Number': string;
  'Purchase Date': string;
  'Purchase Cost': number | string;
  'Warranty Expiry': string;
  Notes: string;
}

/**
 * @description: Return dynamic default export filename with format AssetOps_Assets_YYYY-MM-DD.xlsx
 * @param {Date} [date=new Date()] - The date to use for the filename
 * @returns {string} The default export filename
 */
export function getAssetExportFilename(date: Date = new Date()): string {
  const dateStr = date.toISOString().split('T')[0];
  return `AssetOps_Assets_${dateStr}.xlsx`;
}

/**
 * @description: Safely format string or optional fields so they never export as 'undefined' or 'null' strings
 * @param {string | number | boolean | null | undefined} value - The value to format
 * @returns {string} The formatted string value
 */
function safeString(value: string | number | boolean | null | undefined): string {
  if (value === undefined || value === null) return '';
  const str = String(value).trim();
  if (str === 'undefined' || str === 'null') return '';
  return str;
}

/**
 * @description: Safely format purchase cost preserving number type when valid or blank string when missing
 * @param {number | string | null | undefined} value - The value to format
 * @returns {number | string} The formatted numerical value or empty string
 */
function safeCost(value: number | string | null | undefined): number | string {
  if (value === undefined || value === null || value === '') return '';
  const num = typeof value === 'number' ? value : parseFloat(value);
  return isNaN(num) ? '' : num;
}

/**
 * @description: Transform an array of Asset models into structured export rows matching the 13 required columns
 * @param {Asset[]} assets - The assets to export
 * @returns {AssetExportRow[]} Array of structured Excel export rows
 */
export function generateAssetExportRows(assets: Asset[]): AssetExportRow[] {
  return assets.map((asset) => ({
    'Asset ID': safeString(asset.assetId),
    'Asset Name': safeString(asset.name),
    Model: safeString(asset.model),
    Category: safeString(asset.category),
    Status: safeString(asset.status),
    Location: safeString(asset.location),
    Department: safeString(asset.assignedTo?.department),
    'Assigned Person': safeString(asset.assignedTo?.name),
    'Serial Number': safeString(asset.serialNumber),
    'Purchase Date': safeString(asset.purchaseDate),
    'Purchase Cost': safeCost(asset.purchaseCost),
    'Warranty Expiry': safeString(asset.warrantyExpiry),
    Notes: safeString(asset.notes),
  }));
}

/**
 * @description: Build an XLSX WorkBook populated with structured asset data and readable column widths
 * @param {Asset[]} assets - The assets to export
 * @param {string} [sheetName='Assets'] - The name of the sheet
 * @returns {XLSX.WorkBook} The populated XLSX workbook
 */
export function createAssetExportWorkbook(assets: Asset[], sheetName = 'Assets'): XLSX.WorkBook {
  const rows = generateAssetExportRows(assets);
  const ws = XLSX.utils.json_to_sheet(rows);

  // Set column widths for optimal readability
  ws['!cols'] = [
    { wch: 14 }, // Asset ID
    { wch: 28 }, // Asset Name
    { wch: 20 }, // Model
    { wch: 16 }, // Category
    { wch: 14 }, // Status
    { wch: 22 }, // Location
    { wch: 20 }, // Department
    { wch: 24 }, // Assigned Person
    { wch: 22 }, // Serial Number
    { wch: 16 }, // Purchase Date
    { wch: 16 }, // Purchase Cost
    { wch: 16 }, // Warranty Expiry
    { wch: 35 }, // Notes
  ];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  return wb;
}

/**
 * @description: Generate an Excel workbook from the provided filtered assets and trigger a browser file download
 * @param {Asset[]} assets - The assets to export
 * @param {ExportAssetOptions} [options={}] - Export options including filename and sheetName
 * @returns {ExportAssetResult} Result of the export operation
 */
export function exportAssetsToExcel(
  assets: Asset[],
  options: ExportAssetOptions = {},
): ExportAssetResult {
  if (assets.length === 0) {
    throw new Error('No assets available to export.');
  }

  const filename = options.filename || getAssetExportFilename();
  const sheetName = options.sheetName || 'Assets';

  const wb = createAssetExportWorkbook(assets, sheetName);

  // Write array buffer and trigger download in browser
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
    count: assets.length,
    filename,
  };
}
