import * as XLSX from 'xlsx';

export interface UploadedFileInfo {
  id: string;
  file: File;
  name: string;
  size: number;
  type: 'csv' | 'excel' | 'unknown';
  status: 'idle' | 'parsing' | 'success' | 'error';
  errorMessage?: string;
  rowCount: number;
}

export interface RawFileRow {
  fileId: string;
  fileName: string;
  fileRowNumber: number;
  rawRow: Record<string, unknown>;
}

export interface ParsedRowError {
  field: string;
  message: string;
}

export type RowValidationStatus = 'ready' | 'invalid' | 'duplicate';

export interface ValidationSummary {
  totalRows: number;
  readyRows: number;
  invalidRows: number;
  duplicateRows: number;
  fileCount: number;
}

/**
 * @description: Generate a safe unique identifier in all environments
 * @param {string} [prefix='id'] - Prefix to be added to the id
 * @returns {string} Unique identifier
 */
export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    try {
      return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 8)}`;
    } catch {
      // fallback
    }
  }
  return `${prefix}_${Math.random().toString(36).substring(2, 10)}`;
}

/**
 * @description: Read file as text with fallback support
 * @param {File} file - File to read
 * @returns {Promise<string>} Promise that resolves to the text content of the file
 */
export async function readFileAsText(file: File): Promise<string> {
  if (typeof file.text === 'function') {
    try {
      const fileContent = await file.text();
      return fileContent;
    } catch {
      // fallback to FileReader
    }
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(typeof reader.result === 'string' ? reader.result : '');
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to read file as text'));
    reader.readAsText(file);
  });
}

/**
 * @description: Read file as ArrayBuffer with fallback support
 * @param {File} file - File to read
 * @returns {Promise<ArrayBuffer>} Promise that resolves to the ArrayBuffer content of the file
 */
export async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  if (typeof file.arrayBuffer === 'function') {
    try {
      const buf = await file.arrayBuffer();
      if (buf.byteLength > 0) {
        return buf;
      }
    } catch {
      // fallback to FileReader
    }
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        const encoder = new TextEncoder();
        const str = typeof reader.result === 'string' ? reader.result : '';
        resolve(encoder.encode(str).buffer);
      }
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to read file buffer'));
    reader.readAsArrayBuffer(file);
  });
}

/**
 * @description: Parse an individual uploaded file (CSV or Excel) into raw row objects
 * @param {File} file - File to parse
 * @returns {Promise<{ rows: Record<string, unknown>[]; error?: string; format: 'csv' | 'excel' | 'unknown' }>} Promise that resolves to parsed file data
 */
export async function parseSingleFile(file: File): Promise<{
  rows: Record<string, unknown>[];
  error?: string;
  format: 'csv' | 'excel' | 'unknown';
}> {
  const fileName = file.name.toLowerCase();
  const isCsv = fileName.endsWith('.csv');
  const isExcel = fileName.endsWith('.xlsx') || fileName.endsWith('.xls');

  if (!isCsv && !isExcel) {
    return {
      rows: [],
      error: 'Unsupported file format. Please upload .csv, .xlsx, or .xls files.',
      format: 'unknown',
    };
  }

  const format = isCsv ? 'csv' : 'excel';

  try {
    let workbook: XLSX.WorkBook;

    if (isCsv) {
      const text = await readFileAsText(file);
      if (!text.trim()) {
        return {
          rows: [],
          error: 'File is empty (0 bytes).',
          format,
        };
      }
      workbook = XLSX.read(text, {
        type: 'string',
        cellDates: true,
        raw: false,
      });
    } else {
      const buffer = await readFileAsArrayBuffer(file);
      if (buffer.byteLength === 0) {
        return {
          rows: [],
          error: 'File contains no readable data.',
          format,
        };
      }
      workbook = XLSX.read(buffer, {
        type: 'array',
        cellDates: true,
        raw: false,
      });
    }

    if (workbook.SheetNames.length === 0) {
      return {
        rows: [],
        error: 'Workbook contains no sheets.',
        format,
      };
    }

    const firstSheetName = workbook.SheetNames[0];
    const sheetsMap = workbook.Sheets as Record<string, XLSX.WorkSheet | undefined>;
    const sheet = sheetsMap[firstSheetName];

    if (!sheet) {
      return {
        rows: [],
        error: 'Sheet is empty.',
        format,
      };
    }

    const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: '',
      blankrows: false,
    });

    // Filter out completely blank rows
    const nonBlankRows = rawRows.filter((row) =>
      Object.values(row).some((cellValue) => {
        if (cellValue === null || cellValue === undefined) return false;
        if (typeof cellValue === 'string') return cellValue.trim() !== '';
        return typeof cellValue === 'number' || typeof cellValue === 'boolean';
      }),
    );

    if (nonBlankRows.length === 0) {
      return {
        rows: [],
        error: 'No data rows found in sheet.',
        format,
      };
    }

    return {
      rows: nonBlankRows,
      format,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to parse file';
    return {
      rows: [],
      error: `File parsing error: ${msg}`,
      format,
    };
  }
}

/**
 * @description: Calculate a summary of the batch validation results
 * @param {Array<{ status: RowValidationStatus }>} records - Parsed records with status
 * @param {number} fileCount - Number of files uploaded
 * @returns {ValidationSummary} Validation summary object
 */
export function calculateValidationSummary(
  records: Array<{ status: RowValidationStatus }>,
  fileCount: number,
): ValidationSummary {
  let readyRows = 0;
  let invalidRows = 0;
  let duplicateRows = 0;

  for (const record of records) {
    if (record.status === 'ready') {
      readyRows++;
    } else if (record.status === 'duplicate') {
      duplicateRows++;
    } else {
      invalidRows++;
    }
  }

  return {
    totalRows: records.length,
    readyRows,
    invalidRows,
    duplicateRows,
    fileCount,
  };
}

/**
 * @description: Clean and trim string helper
 * @param {unknown} val - Value to clean
 * @returns {string} Trimmed string or empty string
 */
export function toCleanString(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return val.trim();
  if (typeof val === 'number' || typeof val === 'boolean') return String(val).trim();
  return '';
}

/**
 * @description: Trigger client-side download of a CSV or XLSX spreadsheet
 * @param {XLSX.WorkSheet} ws - Worksheet object
 * @param {string} sheetName - Name of the worksheet
 * @param {string} baseFileName - Base file name without extension
 * @param {'csv' | 'xlsx'} format - Target file format
 * @returns {void}
 */
export function downloadSpreadsheet(
  ws: XLSX.WorkSheet,
  sheetName: string,
  baseFileName: string,
  format: 'csv' | 'xlsx',
): void {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  const fileName = `${baseFileName}.${format}`;

  if (format === 'csv') {
    const csvContent = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } else {
    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer;
    const blob = new Blob([wbout], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
