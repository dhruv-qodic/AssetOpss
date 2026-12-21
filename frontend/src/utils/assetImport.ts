import * as XLSX from 'xlsx';
import type { Asset, AssetCategory, AssetStatus, CreateAssetInput } from '@/types/asset';
import { ASSET_CATEGORIES, ASSET_STATUSES } from '@/constant/asset.constants';
import { useCategoryStore } from '@/store/useCategoryStore';

import {
  generateId,
  readFileAsText,
  readFileAsArrayBuffer,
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
  readFileAsText,
  readFileAsArrayBuffer,
  parseSingleFile,
  calculateValidationSummary,
  type UploadedFileInfo,
  type RawFileRow,
  type ParsedRowError,
  type RowValidationStatus,
  type ValidationSummary,
};

export interface ParsedAssetRecord {
  tempId: string;
  fileId: string;
  fileName: string;
  fileRowNumber: number;
  rawRow: Record<string, unknown>;
  parsedData: Partial<CreateAssetInput>;
  status: RowValidationStatus;
  errors: ParsedRowError[];
  duplicateReasons: string[];
}

/**
 * @description: Standard column aliases mapped to canonical CreateAssetInput keys
 */
const HEADER_MAPPINGS: Partial<Record<string, keyof CreateAssetInput>> = {
  // assetId
  assetid: 'assetId',
  asset_id: 'assetId',
  'asset id': 'assetId',
  id: 'assetId',
  tag: 'assetId',
  assettag: 'assetId',
  'asset tag': 'assetId',
  barcode: 'assetId',

  // name
  name: 'name',
  assetname: 'name',
  asset_name: 'name',
  'asset name': 'name',
  title: 'name',
  devicename: 'name',
  'device name': 'name',
  hardwarename: 'name',
  'hardware name': 'name',
  itemname: 'name',
  'item name': 'name',

  // model
  model: 'model',
  modelname: 'model',
  model_name: 'model',
  'model name': 'model',
  variant: 'model',
  version: 'model',

  // category
  category: 'category',
  assetcategory: 'category',
  asset_category: 'category',
  'asset category': 'category',
  type: 'category',
  assettype: 'category',
  'asset type': 'category',
  classification: 'category',

  // status
  status: 'status',
  assetstatus: 'status',
  asset_status: 'status',
  'asset status': 'status',
  state: 'status',
  lifecyclestatus: 'status',
  'lifecycle status': 'status',

  // location
  location: 'location',
  assetlocation: 'location',
  asset_location: 'location',
  'asset location': 'location',
  office: 'location',
  site: 'location',
  branch: 'location',
  workplace: 'location',
  'office location': 'location',

  // serialNumber
  serialnumber: 'serialNumber',
  serial_number: 'serialNumber',
  'serial number': 'serialNumber',
  serial: 'serialNumber',
  serialno: 'serialNumber',
  serial_no: 'serialNumber',
  'serial no': 'serialNumber',
  sn: 'serialNumber',
  's/n': 'serialNumber',

  // purchaseDate
  purchasedate: 'purchaseDate',
  purchase_date: 'purchaseDate',
  'purchase date': 'purchaseDate',
  acquisitiondate: 'purchaseDate',
  'acquisition date': 'purchaseDate',
  datepurchased: 'purchaseDate',
  'date purchased': 'purchaseDate',

  // purchaseCost
  purchasecost: 'purchaseCost',
  purchase_cost: 'purchaseCost',
  'purchase cost': 'purchaseCost',
  cost: 'purchaseCost',
  price: 'purchaseCost',
  amount: 'purchaseCost',
  value: 'purchaseCost',
  'acquisition cost': 'purchaseCost',

  // warrantyExpiry
  warrantyexpiry: 'warrantyExpiry',
  warranty_expiry: 'warrantyExpiry',
  'warranty expiry': 'warrantyExpiry',
  warrantydate: 'warrantyExpiry',
  'warranty date': 'warrantyExpiry',
  warrantyexpiration: 'warrantyExpiry',
  'warranty expiration': 'warrantyExpiry',
  warrantyend: 'warrantyExpiry',
  'warranty end': 'warrantyExpiry',

  // notes
  notes: 'notes',
  note: 'notes',
  remarks: 'notes',
  remark: 'notes',
  comment: 'notes',
  comments: 'notes',
  description: 'notes',

  // specifications
  specifications: 'specifications',
  specs: 'specifications',
  specification: 'specifications',
  attributes: 'specifications',
  'technical specs': 'specifications',
  'technical specifications': 'specifications',
};

/**
 * @description: Normalize an arbitrary header string to a canonical key if recognized
 * @param {string} rawHeader - Raw header string
 * @returns {string} Normalized canonical header string
 */
export function normalizeHeader(rawHeader: string): string {
  const clean = rawHeader
    .toLowerCase()
    .trim()
    .replace(/^[*_#\s]+|[*_#\s]+$/g, '');
  const mappedClean = HEADER_MAPPINGS[clean];
  if (mappedClean) {
    return mappedClean;
  }
  const alphanumeric = clean.replace(/[^a-z0-9]/g, '');
  const mappedAlphanumeric = HEADER_MAPPINGS[alphanumeric];
  if (mappedAlphanumeric) {
    return mappedAlphanumeric;
  }
  return clean;
}

/**
 * @description: Parse date values from Excel serial numbers, Date objects, or string representations
 * @param {unknown} value - Value to parse
 * @returns {string | null} Parsed ISO date string or null
 */
export function parseDateValue(value: unknown): string | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (value instanceof Date && !isNaN(value.getTime())) {
    return value.toISOString().split('T')[0];
  }

  if (typeof value === 'number' && !isNaN(value)) {
    // Excel date serial number (e.g. 45350)
    // Excel base date starts at 1899-12-30 (due to 1900 leap year bug)
    if (value > 0 && value < 2958465) {
      const utcDays = Math.floor(value - 25569);
      const utcValue = utcDays * 86400 * 1000;
      const dateInfo = new Date(utcValue);
      if (!isNaN(dateInfo.getTime())) {
        return dateInfo.toISOString().split('T')[0];
      }
    }
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;

    // ISO format YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const parsedDate = new Date(trimmed);
      if (!isNaN(parsedDate.getTime())) return trimmed;
    }

    // YYYY/MM/DD
    if (/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(trimmed)) {
      const parts = trimmed.split('/');
      const formatted = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`;
      const parsedDate = new Date(formatted);
      if (!isNaN(parsedDate.getTime())) return formatted;
    }

    // MM/DD/YYYY or M/D/YYYY
    if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) {
      const parts = trimmed.split('/');
      const formatted = `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
      const parsedDate = new Date(formatted);
      if (!isNaN(parsedDate.getTime())) return formatted;
    }

    // DD-MM-YYYY
    if (/^\d{1,2}-\d{1,2}-\d{4}$/.test(trimmed)) {
      const parts = trimmed.split('-');
      const formatted = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
      const parsedDate = new Date(formatted);
      if (!isNaN(parsedDate.getTime())) return formatted;
    }

    const parsed = Date.parse(trimmed);
    if (!isNaN(parsed)) {
      const parsedDate = new Date(parsed);
      return parsedDate.toISOString().split('T')[0];
    }
  }

  return null;
}

/**
 * @description: Parse numeric purchase costs from numbers or formatted strings (e.g. "$1,299.00")
 * @param {unknown} value - Value to parse
 * @returns {{ cost?: number; error?: string }} Object with cost and optional error
 */
export function parseCostValue(value: unknown): { cost?: number; error?: string } {
  if (value === null || value === undefined || value === '') {
    return { cost: undefined };
  }

  if (typeof value === 'number') {
    if (isNaN(value) || value < 0) {
      return { error: 'Cost must be a positive number' };
    }
    return { cost: Math.round(value * 100) / 100 };
  }

  if (typeof value === 'string') {
    const cleanStr = value.replace(/[$€£₹,\s]/g, '').trim();
    if (!cleanStr) return { cost: undefined };

    const parsedNum = Number(cleanStr);
    if (isNaN(parsedNum) || parsedNum < 0) {
      return { error: 'Cost must be a valid non-negative number' };
    }
    return { cost: Math.round(parsedNum * 100) / 100 };
  }

  return { error: 'Invalid cost format' };
}

/**
 * @description: Parse specifications from JSON string or key-value format ("RAM: 16GB, Storage: 512GB")
 * @param {unknown} value - Value to parse
 * @returns {Record<string, string> | undefined} Parsed key-value specifications map or undefined
 */
export function parseSpecificationsValue(value: unknown): Record<string, string> | undefined {
  if (!value) return undefined;

  if (typeof value === 'object' && !Array.isArray(value)) {
    const res: Record<string, string> = {};
    for (const [k, v] of Object.entries(value)) {
      if (typeof v === 'string' || typeof v === 'number') {
        res[k.trim()] = String(v).trim();
      }
    }
    return Object.keys(res).length > 0 ? res : undefined;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return undefined;

    // Try parsing JSON
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
          const res: Record<string, string> = {};
          for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
            if (typeof v === 'string' || typeof v === 'number') {
              res[k.trim()] = String(v).trim();
            }
          }
          return Object.keys(res).length > 0 ? res : undefined;
        }
      } catch {
        // Not valid JSON, continue to key-value delimiter parser
      }
    }

    // Split by comma, semicolon, or newline
    const pairs = trimmed.split(/[,;\n]+/);
    const specs: Record<string, string> = {};
    for (const pair of pairs) {
      const separatorIndex = pair.search(/[:=]/);
      if (separatorIndex !== -1) {
        const specKey = pair.substring(0, separatorIndex).trim();
        const specValue = pair.substring(separatorIndex + 1).trim();
        if (specKey && specValue) {
          specs[specKey] = specValue;
        }
      }
    }
    return Object.keys(specs).length > 0 ? specs : undefined;
  }

  return undefined;
}

/**
 * @description: Case-insensitive match for category enum and user-created categories
 * @param {unknown} raw - Raw value to match
 * @param {string[]} [customCategories] - Optional list of valid category names
 * @returns {AssetCategory | null} Matched category or null
 */
export function matchCategory(raw: unknown, customCategories?: string[]): AssetCategory | null {
  if (typeof raw !== 'string') return null;
  const lower = raw.trim().toLowerCase();

  let pool = customCategories;
  if (!pool || pool.length === 0) {
    try {
      const storeCategories = useCategoryStore.getState().categories;
      if (storeCategories.length > 0) {
        pool = Array.from(
          new Set([...storeCategories.map((category) => category.name), ...ASSET_CATEGORIES]),
        );
      }
    } catch {
      pool = ASSET_CATEGORIES;
    }
  }

  const validCategories = pool && pool.length > 0 ? pool : ASSET_CATEGORIES;
  const found = validCategories.find((category) => category.toLowerCase() === lower);
  return (found as AssetCategory) || null;
}

/**
 * @description: Case-insensitive match for status enum
 * @param {unknown} raw - Raw value to match
 * @returns {AssetStatus | null} Matched status or null
 */
export function matchStatus(raw: unknown): AssetStatus | null {
  if (typeof raw !== 'string') return null;
  const lower = raw.trim().toLowerCase();
  const found = ASSET_STATUSES.find((status) => status.toLowerCase() === lower);
  return found || null;
}

/**
 * @description: Validate a batch of parsed rows from one or more files against AssetOps schemas and duplicate rules
 * @param {RawFileRow[]} allRawRows - Array of raw file rows
 * @param {Asset[]} existingAssets - Array of existing assets
 * @param {string[]} [customCategories] - Optional dynamic list of valid category names
 * @returns {ParsedAssetRecord[]} Parsed asset records with validation results
 */
export function validateAssetBatch(
  allRawRows: RawFileRow[],
  existingAssets: Asset[],
  customCategories?: string[],
): ParsedAssetRecord[] {
  // Pre-index existing asset store for duplicate checks
  const existingIdMap = new Map<string, Asset>();
  const existingSerialMap = new Map<string, Asset>();

  for (const asset of existingAssets) {
    if (asset.assetId) {
      existingIdMap.set(asset.assetId.trim().toLowerCase(), asset);
    }
    if (asset.serialNumber) {
      existingSerialMap.set(asset.serialNumber.trim().toLowerCase(), asset);
    }
  }

  // Pre-resolve category pool for entire batch
  let resolvedCategories = customCategories;
  if (!resolvedCategories || resolvedCategories.length === 0) {
    try {
      const storeCategories = useCategoryStore.getState().categories;
      if (storeCategories.length > 0) {
        resolvedCategories = Array.from(
          new Set([...storeCategories.map((category) => category.name), ...ASSET_CATEGORIES]),
        );
      }
    } catch {
      resolvedCategories = ASSET_CATEGORIES;
    }
  }
  const categoryPool =
    resolvedCategories && resolvedCategories.length > 0 ? resolvedCategories : ASSET_CATEGORIES;

  // Track batch-level IDs and serials to detect internal batch duplicates
  const batchIdMap = new Map<string, { fileName: string; rowNumber: number }>();
  const batchSerialMap = new Map<string, { fileName: string; rowNumber: number }>();

  return allRawRows.map((item, index) => {
    const { fileId, fileName, fileRowNumber, rawRow } = item;
    const errors: ParsedRowError[] = [];
    const duplicateReasons: string[] = [];

    // Map row headers to normalized keys
    const normalizedRow: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(rawRow)) {
      const canonicalKey = normalizeHeader(key);
      normalizedRow[canonicalKey] = val;
    }

    // 1. Asset ID
    const assetId = toCleanString(normalizedRow.assetId).toUpperCase();
    if (!assetId) {
      errors.push({ field: 'assetId', message: 'Asset ID is required' });
    } else if (!/^AST-\d{4}$/.test(assetId)) {
      errors.push({
        field: 'assetId',
        message: 'Asset ID must follow the format AST-XXXX (e.g., AST-1234)',
      });
    }

    // 2. Name
    const name = toCleanString(normalizedRow.name);
    if (!name) {
      errors.push({ field: 'name', message: 'Asset name is required' });
    } else if (name.length < 2) {
      errors.push({ field: 'name', message: 'Asset name must be at least 2 characters' });
    }

    // 3. Model
    const model = toCleanString(normalizedRow.model) || undefined;

    // 4. Category
    const rawCategory = normalizedRow.category;
    const category = matchCategory(rawCategory, categoryPool);
    if (!category) {
      errors.push({
        field: 'category',
        message: `Invalid category "${toCleanString(rawCategory)}". Valid options: ${categoryPool.join(', ')}`,
      });
    }

    // 5. Status
    const rawStatus = normalizedRow.status;
    const status = matchStatus(rawStatus) || 'Available';
    if (rawStatus && !matchStatus(rawStatus)) {
      errors.push({
        field: 'status',
        message: `Invalid status "${toCleanString(rawStatus)}". Valid options: ${ASSET_STATUSES.join(', ')}`,
      });
    }

    // 6. Location
    const location = toCleanString(normalizedRow.location);
    if (!location) {
      errors.push({ field: 'location', message: 'Location is required' });
    }

    // 7. Serial Number
    const serialNumber = toCleanString(normalizedRow.serialNumber);
    if (!serialNumber) {
      errors.push({ field: 'serialNumber', message: 'Serial number is required' });
    }

    // 8. Purchase Date
    const rawPurchaseDate = normalizedRow.purchaseDate;
    const purchaseDate = parseDateValue(rawPurchaseDate);
    if (!purchaseDate) {
      errors.push({
        field: 'purchaseDate',
        message: 'Purchase date is required and must be a valid date (YYYY-MM-DD)',
      });
    }

    // 9. Purchase Cost
    const costResult = parseCostValue(normalizedRow.purchaseCost);
    if (costResult.error) {
      errors.push({ field: 'purchaseCost', message: costResult.error });
    }
    const purchaseCost = costResult.cost;

    // 10. Warranty Expiry
    let warrantyExpiry: string | undefined = undefined;
    if (normalizedRow.warrantyExpiry) {
      const parsedWarranty = parseDateValue(normalizedRow.warrantyExpiry);
      if (!parsedWarranty) {
        errors.push({
          field: 'warrantyExpiry',
          message: 'Warranty expiry must be a valid date (YYYY-MM-DD)',
        });
      } else {
        warrantyExpiry = parsedWarranty;
      }
    }

    // 11. Notes
    const notes = toCleanString(normalizedRow.notes) || undefined;

    // 12. Specifications
    const specifications = parseSpecificationsValue(normalizedRow.specifications);

    // --- Duplicate Checks ---
    if (assetId) {
      const idKey = assetId.toLowerCase();
      // Check against existing store
      const exist = existingIdMap.get(idKey);
      if (exist) {
        duplicateReasons.push(
          `Asset ID "${assetId}" already exists in AssetOps store (${exist.name})`,
        );
      }
      // Check within uploaded batch
      const prev = batchIdMap.get(idKey);
      if (prev) {
        duplicateReasons.push(
          `Duplicate Asset ID "${assetId}" also found in ${prev.fileName} (Row ${prev.rowNumber})`,
        );
      } else {
        batchIdMap.set(idKey, { fileName, rowNumber: fileRowNumber });
      }
    }

    if (serialNumber) {
      const serialKey = serialNumber.toLowerCase();
      // Check against existing store
      const exist = existingSerialMap.get(serialKey);
      if (exist) {
        duplicateReasons.push(
          `Serial Number "${serialNumber}" already exists in AssetOps store (${exist.name} - ${exist.assetId})`,
        );
      }
      // Check within uploaded batch
      const prev = batchSerialMap.get(serialKey);
      if (prev) {
        duplicateReasons.push(
          `Duplicate Serial Number "${serialNumber}" also found in ${prev.fileName} (Row ${prev.rowNumber})`,
        );
      } else {
        batchSerialMap.set(serialKey, { fileName, rowNumber: fileRowNumber });
      }
    }

    // Determine final status
    let rowStatus: RowValidationStatus = 'ready';
    if (errors.length > 0) {
      rowStatus = 'invalid';
    } else if (duplicateReasons.length > 0) {
      rowStatus = 'duplicate';
    }

    const parsedData: Partial<CreateAssetInput> = {
      assetId,
      name,
      model,
      category: category || undefined,
      status,
      location,
      serialNumber,
      purchaseDate: purchaseDate || undefined,
      purchaseCost,
      warrantyExpiry,
      notes,
      specifications,
    };

    return {
      tempId: generateId(`import_${fileId}_${index}`),
      fileId,
      fileName,
      fileRowNumber,
      rawRow,
      parsedData,
      status: rowStatus,
      errors,
      duplicateReasons,
    };
  });
}

/**
 * @description: Sample template definition for asset imports
 */
export const SAMPLE_ASSET_IMPORT_ROWS: Array<Record<string, string | number>> = [
  {
    'Asset ID': 'AST-1021',
    'Asset Name': 'Apple MacBook Pro 16"',
    Category: 'Laptop',
    Status: 'Available',
    Location: 'Headquarters',
    'Serial Number': 'SN-APL-99201',
    'Purchase Date': '2024-01-15',
    'Purchase Cost': 2499.0,
    Model: 'M3 Max 36GB 1TB',
    'Warranty Expiry': '2027-01-15',
    Notes: 'Engineering design workstation',
    Specifications: 'RAM: 36GB, Storage: 1TB SSD, Processor: Apple M3 Max',
  },
  {
    'Asset ID': 'AST-1022',
    'Asset Name': 'Dell UltraSharp 27" 4K Monitor',
    Category: 'Monitor',
    Status: 'Available',
    Location: 'New York Office',
    'Serial Number': 'SN-DLL-44021',
    'Purchase Date': '2024-02-10',
    'Purchase Cost': 579.0,
    Model: 'U2723QE IPS Black',
    'Warranty Expiry': '2027-02-10',
    Notes: 'USB-C Hub Display with 90W Power Delivery',
    Specifications: 'Resolution: 3840x2160, Refresh Rate: 60Hz, Panel: IPS Black',
  },
  {
    'Asset ID': 'AST-1023',
    'Asset Name': 'iPhone 15 Pro Max',
    Category: 'Mobile',
    Status: 'Available',
    Location: 'San Francisco',
    'Serial Number': 'SN-IPH-77290',
    'Purchase Date': '2024-03-01',
    'Purchase Cost': 1199.0,
    Model: '256GB Natural Titanium',
    'Warranty Expiry': '2026-03-01',
    Notes: 'QA mobile testing device',
    Specifications: 'Storage: 256GB, Color: Natural Titanium, Chip: A17 Pro',
  },
  {
    'Asset ID': 'AST-1024',
    'Asset Name': 'Logitech MX Master 3S',
    Category: 'Accessories',
    Status: 'Available',
    Location: 'London Office',
    'Serial Number': 'SN-LOG-11842',
    'Purchase Date': '2024-03-12',
    'Purchase Cost': 99.0,
    Model: 'Graphite Wireless Mouse',
    'Warranty Expiry': '2026-03-12',
    Notes: 'Ergonomic performance mouse',
    Specifications: 'DPI: 8000, Connectivity: Bluetooth / Bolt Receiver',
  },
];

/**
 * @description: Trigger client-side download of a sample CSV or Excel template
 * @param {'csv' | 'xlsx'} format - Format of the template to download
 * @returns {void}
 */
export function downloadSampleTemplate(format: 'csv' | 'xlsx'): void {
  const ws = XLSX.utils.json_to_sheet(SAMPLE_ASSET_IMPORT_ROWS);

  // Set column widths for clean readability
  ws['!cols'] = [
    { wch: 12 }, // Asset ID
    { wch: 32 }, // Asset Name
    { wch: 16 }, // Category
    { wch: 14 }, // Status
    { wch: 18 }, // Location
    { wch: 18 }, // Serial Number
    { wch: 14 }, // Purchase Date
    { wch: 14 }, // Purchase Cost
    { wch: 24 }, // Model
    { wch: 16 }, // Warranty Expiry
    { wch: 35 }, // Notes
    { wch: 50 }, // Specifications
  ];

  downloadSpreadsheet(ws, 'Asset_Template', 'assetops_import_template', format);
}
