import { Request, Response } from 'express';
import { ApiResponse } from '../../utils/ApiResponse';
import { asyncHandler } from '../../utils/asyncHandler';
import * as reportService from './report.service';
import { DownloadReportQuery, GenerateReportInput } from './report.validation';

export const generateReport = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as GenerateReportInput;
  const result = await reportService.generateReport(input);

  res.status(200).json(new ApiResponse(200, result, 'Report generated successfully.'));
});

export const downloadReport = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as DownloadReportQuery;
  const { filename, csvContent } = await reportService.exportReportCsv({
    reportType: query.reportType,
    timeRange: query.timeRange,
    department: query.department,
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.status(200).send(csvContent);
});
