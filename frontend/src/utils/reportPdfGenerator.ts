import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Asset } from '@/types/asset';
import type { Employee } from '@/types/employee';
import type { User } from '@/types/auth';
import { getAssetDepartment } from '@/utils/assetDepartment';
import { formatDate, formatDateTime } from '@/utils/date';

export interface GeneratePdfOptions {
  projectName?: string;
  reportType: string;
  timeRange: string;
  department: string;
  assets: Asset[];
  employees: Employee[];
  currency?: string;
  convertCurrency?: (amount: number) => number;
}

/**
 * @description: Build a professionally styled, multi-page PDF document for AssetOps inventory reports
 * @param {GeneratePdfOptions} options - Options containing filters, assets, employees, and styling preferences
 * @returns {jsPDF} Configured jsPDF instance with generated report ready for saving or viewing
 */
export function buildAssetReportPdf({
  projectName = 'AssetOps',
  reportType,
  timeRange,
  department,
  assets,
  employees,
  currency = 'USD',
  convertCurrency = (amt: number) => amt,
}: GeneratePdfOptions): jsPDF {
  // Initialize landscape A4 document: width 297mm, height 210mm
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  });

  const generatedDateStr = formatDateTime(new Date());
  const totalRows = assets.length;

  // 1. Top Decorative Brand Accent Bar
  doc.setFillColor(37, 99, 235); // Tailwind primary blue-600
  doc.roundedRect(14, 14, 4, 17, 1, 1, 'F');

  // 2. Brand Title & Subtitle
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(projectName, 22, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text('Enterprise IT Asset Management & Operational Audit Report', 22, 28);

  // 3. Header Top Right Metadata (Generated Date & Time, Total Rows)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105); // slate-600
  doc.text('Generated Date & Time:', 283, 19, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text(generatedDateStr, 283, 24, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(37, 99, 235); // primary blue
  doc.text(`Total Rows: ${totalRows} Assets`, 283, 29.5, { align: 'right' });

  // 4. Horizontal Separator
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.setLineWidth(0.4);
  doc.line(14, 33, 283, 33);

  // 5. Parameter Summary Card Box (14 to 283 = 269mm wide)
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.roundedRect(14, 36, 269, 15, 2, 2, 'FD');

  // Column 1: Report Type
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('REPORT TYPE', 18, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(reportType, 18, 46.5);

  // Column 2: Selected Time Range
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('SELECTED TIME RANGE', 85, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(timeRange, 85, 46.5);

  // Column 3: Selected Department
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('SELECTED DEPARTMENT', 155, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(department, 155, 46.5);

  // Column 4: Project Name / System
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('PROJECT NAME / SYSTEM', 225, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(projectName, 225, 46.5);

  // 6. Build Table Data Rows
  const tableData = assets.map((asset) => {
    const department = getAssetDepartment(asset, employees);
    const assignedEmployee = asset.assignedTo?.id
      ? employees.find((employee) => employee.id === asset.assignedTo?.id)
      : null;
    const assignee = assignedEmployee
      ? `${assignedEmployee.firstName} ${assignedEmployee.lastName}`
      : asset.assignedTo?.name || 'Unassigned';

    const costValue =
      asset.purchaseCost != null
        ? convertCurrency(asset.purchaseCost).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })
        : '0.00';

    return [
      asset.assetId || asset.id,
      asset.name || 'Unnamed Asset',
      asset.category || 'Other',
      asset.status,
      asset.location || 'Headquarters',
      department || 'Unassigned',
      assignee,
      asset.purchaseDate ? formatDate(asset.purchaseDate) : '-',
      costValue,
    ];
  });

  const emptyBody = [
    [
      {
        content: 'No asset records found matching the specified report criteria.',
        colSpan: 9,
        styles: {
          halign: 'center' as const,
          textColor: [100, 116, 139] as [number, number, number],
          fontStyle: 'italic' as const,
          cellPadding: 8,
        },
      },
    ],
  ];

  // 7. Render Clean, Readable Multi-Page Table via autoTable
  autoTable(doc, {
    startY: 55,
    head: [
      [
        'Asset ID',
        'Asset Name',
        'Category',
        'Status',
        'Location',
        'Department',
        'Assigned To',
        'Purchase Date',
        `Cost (${currency})`,
      ],
    ],
    body: tableData.length > 0 ? tableData : emptyBody,
    theme: 'striped',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 2.5,
      overflow: 'linebreak',
      textColor: [30, 41, 59], // slate-800
      lineColor: [226, 232, 240], // slate-200
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: [37, 99, 235], // blue-600 #2563eb
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'left',
      cellPadding: 3,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252], // slate-50
    },
    columnStyles: {
      0: { cellWidth: 22, fontStyle: 'bold' }, // Asset ID
      1: { cellWidth: 46 }, // Name
      2: { cellWidth: 26 }, // Category
      3: { cellWidth: 26 }, // Status
      4: { cellWidth: 32 }, // Location
      5: { cellWidth: 32 }, // Department
      6: { cellWidth: 34 }, // Assigned To
      7: { cellWidth: 26 }, // Purchase Date
      8: { cellWidth: 25, halign: 'right' }, // Cost
    },
    didParseCell: (data) => {
      // Highlight status badge column
      if (data.section === 'body' && data.column.index === 3 && tableData.length > 0) {
        const rawStatus = typeof data.cell.raw === 'string' ? data.cell.raw.toLowerCase() : '';
        if (rawStatus === 'allocated') {
          data.cell.styles.textColor = [37, 99, 235]; // primary blue
          data.cell.styles.fontStyle = 'bold';
        } else if (rawStatus === 'available') {
          data.cell.styles.textColor = [16, 185, 129]; // emerald
          data.cell.styles.fontStyle = 'bold';
        } else if (rawStatus === 'maintenance') {
          data.cell.styles.textColor = [217, 119, 6]; // amber
          data.cell.styles.fontStyle = 'bold';
        }
      }
    },
    showHead: 'everyPage',
    margin: { top: 20, right: 14, bottom: 18, left: 14 },
  });

  // 8. Add Multi-Page Footers with Total Page Numbers
  const totalPages = doc.getNumberOfPages();
  for (let pageIndex = 1; pageIndex <= totalPages; pageIndex++) {
    doc.setPage(pageIndex);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text('AssetOps • Confidential Operational Audit Report', 14, 203);
    doc.text(`Page ${pageIndex} of ${totalPages}`, 283, 203, { align: 'right' });
  }

  return doc;
}

/**
 * Builds formatted CSV content with standard UTF-8 BOM encoding for Excel compatibility
 */
export function buildAssetReportCsv({
  assets,
  employees,
  currency = 'USD',
  convertCurrency = (amount: number) => amount,
}: {
  assets: Asset[];
  employees: Employee[];
  currency?: string;
  convertCurrency?: (amount: number) => number;
}): string {
  const headers = [
    'Asset ID',
    'Name',
    'Category',
    'Status',
    'Location',
    'Department',
    'Assigned To',
    'Purchase Date',
    `Cost (${currency})`,
  ];

  const rows = assets.map((asset) => {
    const department = getAssetDepartment(asset, employees);
    const assignedEmployee = asset.assignedTo?.id
      ? employees.find((employee) => employee.id === asset.assignedTo?.id)
      : null;
    const assignee = assignedEmployee
      ? `${assignedEmployee.firstName} ${assignedEmployee.lastName}`
      : asset.assignedTo?.name || 'Unassigned';

    const costValue =
      asset.purchaseCost != null ? convertCurrency(asset.purchaseCost).toFixed(2) : '0.00';

    return [
      asset.assetId || asset.id,
      escapeCsvField(asset.name || 'Unnamed Asset'),
      asset.category || 'Other',
      asset.status,
      escapeCsvField(asset.location || 'Headquarters'),
      escapeCsvField(department),
      escapeCsvField(assignee),
      asset.purchaseDate ? formatDate(asset.purchaseDate) : '',
      costValue,
    ].join(',');
  });

  return ['\uFEFF' + headers.join(','), ...rows].join('\n');
}

function escapeCsvField(fieldValue: string): string {
  return `"${fieldValue.replace(/"/g, '""')}"`;
}

export interface GenerateCustodyStatementOptions {
  projectName?: string;
  currency?: string;
  convertCurrency?: (amount: number) => number;
}

/**
 * @description: Build a professionally styled PDF custody statement / asset receipt for an employee's assigned assets
 * @param {Employee | User | null} employee - Employee or User record representing the hardware custodian
 * @param {Asset[]} assignedAssets - List of assets currently allocated/assigned to the employee
 * @param {GenerateCustodyStatementOptions} [options] - Additional formatting and branding options
 * @returns {jsPDF} Configured jsPDF instance with generated statement ready for saving or viewing
 */
export function generateCustodyStatementPdf(
  employee: Employee | User | null,
  assignedAssets: Asset[],
  options: GenerateCustodyStatementOptions = {},
): jsPDF {
  const { projectName = 'AssetOps' } = options;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const generatedDateStr = formatDateTime(new Date());

  // Derive employee attributes safely
  let employeeName = 'Unknown Employee';
  if (employee) {
    if ('firstName' in employee && employee.firstName) {
      employeeName = `${employee.firstName} ${employee.lastName || ''}`.trim();
    } else if ('name' in employee && employee.name) {
      employeeName = employee.name;
    }
  }

  const employeeId = employee?.employeeId || (employee as { id?: string } | null)?.id || 'N/A';
  const department = employee?.department || 'N/A';
  const position = employee?.position || 'N/A';
  const email = employee?.email || 'N/A';
  const location = employee?.location || 'Headquarters';

  // 1. Top Decorative Brand Accent Bar
  doc.setFillColor(37, 99, 235); // primary blue-600
  doc.roundedRect(14, 14, 4, 17, 1, 1, 'F');

  // 2. Brand Title & Subtitle
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42); // slate-900
  doc.text(projectName, 22, 21);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139); // slate-500
  doc.text('Employee Equipment Custody Statement & Responsibility Acknowledgment', 22, 27);

  // 3. Header Top Right Metadata (Statement Date & Asset Count)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  doc.text('STATEMENT ISSUED:', 196, 19, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(generatedDateStr, 196, 24, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(37, 99, 235);
  doc.text(
    `Equipment Count: ${assignedAssets.length} ${assignedAssets.length === 1 ? 'Item' : 'Items'}`,
    196,
    29,
    { align: 'right' },
  );

  // 4. Horizontal Separator
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.line(14, 33, 196, 33);

  // 5. Employee Information Box (14 to 196 = 182mm wide)
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.roundedRect(14, 36, 182, 24, 2, 2, 'FD');

  // Row 1
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('EMPLOYEE NAME', 18, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(employeeName, 18, 46);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('EMPLOYEE ID', 80, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(employeeId, 80, 46);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('DEPARTMENT', 142, 41);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text(department, 142, 46);

  // Row 2
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('DESIGNATION', 18, 51.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text(position, 18, 56.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('WORK EMAIL', 80, 51.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text(email, 80, 56.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text('LOCATION', 142, 51.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text(location, 142, 56.5);

  // 6. Section Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Allocated Equipment in Custody', 14, 66);

  // 7. Table Data
  const tableData = assignedAssets.map((asset) => [
    asset.assetId || asset.id,
    asset.name || 'Unnamed Asset',
    asset.category || 'Other',
    asset.model || asset.serialNumber || 'N/A',
    asset.status,
    asset.assignedTo?.assignedDate
      ? formatDate(asset.assignedTo.assignedDate)
      : asset.purchaseDate
        ? formatDate(asset.purchaseDate)
        : '-',
  ]);

  const emptyBody = [
    [
      {
        content: 'No company hardware assets currently assigned or held in custody.',
        colSpan: 6,
        styles: {
          halign: 'center' as const,
          textColor: [100, 116, 139] as [number, number, number],
          fontStyle: 'italic' as const,
          cellPadding: 8,
        },
      },
    ],
  ];

  autoTable(doc, {
    startY: 69,
    head: [
      ['Asset ID', 'Equipment Name', 'Category', 'Model / Serial', 'Status', 'Allocated Date'],
    ],
    body: tableData.length > 0 ? tableData : emptyBody,
    theme: 'striped',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 2.5,
      overflow: 'linebreak',
      textColor: [30, 41, 59],
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5,
      halign: 'left',
      cellPadding: 3,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    columnStyles: {
      0: { cellWidth: 26, fontStyle: 'bold' },
      1: { cellWidth: 46 },
      2: { cellWidth: 28 },
      3: { cellWidth: 36 },
      4: { cellWidth: 24 },
      5: { cellWidth: 22 },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 4 && tableData.length > 0) {
        data.cell.styles.textColor = [37, 99, 235];
        data.cell.styles.fontStyle = 'bold';
      }
    },
    showHead: 'everyPage',
    margin: { top: 20, right: 14, bottom: 25, left: 14 },
  });

  // 8. Custody Responsibility Notice & Signatures
  interface AutoTableDoc extends jsPDF {
    lastAutoTable?: {
      finalY?: number;
    };
  }
  const autoTableDoc = doc as AutoTableDoc;
  const lastY =
    typeof autoTableDoc.lastAutoTable?.finalY === 'number'
      ? autoTableDoc.lastAutoTable.finalY
      : 120;
  let currentY: number = lastY + 8;
  if (currentY + 65 > 275) {
    doc.addPage();
    currentY = 25;
  }

  // Custody Notice Box
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, 182, 22, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text('Custody Terms & Hardware Responsibility Agreement', 18, currentY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  const policyText =
    'By receiving and maintaining custody of the enterprise hardware listed above, the employee acknowledges responsibility under organizational IT policies. Equipment must be kept secure, handled with reasonable care, used in compliance with data security standards, and surrendered upon role reassignment or separation of employment.';
  const splitText = doc.splitTextToSize(policyText, 174) as unknown as string[];
  doc.text(splitText, 18, currentY + 10.5);

  // Signatures
  const sigY = currentY + 34;
  doc.setDrawColor(203, 213, 225); // slate-300
  doc.setLineWidth(0.3);

  // Employee Sign
  doc.line(14, sigY, 90, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('Employee Signature / Acceptance', 14, sigY + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Name: ${employeeName}`, 14, sigY + 9.5);
  doc.text(`Date: ${formatDate(new Date())}`, 14, sigY + 13.5);

  // IT Custody Sign
  doc.line(116, sigY, 196, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text('IT Operations / Asset Custodian Authorization', 116, sigY + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('Name: Authorized Representative', 116, sigY + 9.5);
  doc.text(`Date: ${formatDate(new Date())}`, 116, sigY + 13.5);

  // 9. Footers on every page
  const totalPages = doc.getNumberOfPages();
  for (let pageIndex = 1; pageIndex <= totalPages; pageIndex++) {
    doc.setPage(pageIndex);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184); // slate-400
    doc.text('AssetOps • Official Hardware Custody Statement', 14, 289);
    doc.text(`Page ${pageIndex} of ${totalPages}`, 196, 289, { align: 'right' });
  }

  return doc;
}
