import type { Asset } from '@/types/asset';
import { apiClient } from './apiClient';
import { mapApiAssetToFrontendAsset, type ApiAssetDetail } from './assetService';
import type { ApiResponsePayload } from './authService';

export interface GenerateReportParams {
  reportType: string;
  timeRange: string;
  department: string;
}

export interface ReportSummary {
  totalAssets: number;
  allocatedAssets: number;
  availableAssets: number;
  maintenanceAssets: number;
  retiredAssets: number;
  totalValue: number;
}

export interface ApiGeneratedReportPayload {
  filters: GenerateReportParams;
  generatedAt: string;
  summary: ReportSummary;
  records: (ApiAssetDetail & { resolvedDepartment?: string })[];
}

export interface GeneratedReportResult {
  filters: GenerateReportParams;
  generatedAt: string;
  summary: ReportSummary;
  records: Asset[];
}

export async function generateReportApi(
  params: GenerateReportParams,
): Promise<GeneratedReportResult> {
  const { data } = await apiClient.post<ApiResponsePayload<ApiGeneratedReportPayload>>(
    '/reports/generate',
    params,
  );

  const payload = data.data;
  const records = Array.isArray(payload.records)
    ? payload.records.map((record) => mapApiAssetToFrontendAsset(record))
    : [];

  return {
    filters: payload.filters,
    generatedAt: payload.generatedAt,
    summary: payload.summary,
    records,
  };
}

function parseFilenameFromContentDisposition(
  headerValue: string | undefined,
  fallback: string,
): string {
  if (!headerValue) return fallback;
  const match = /filename="?([^"]+)"?/i.exec(headerValue);
  return match?.[1] || fallback;
}

export async function downloadReportCsvApi(
  params: GenerateReportParams,
): Promise<{ blob: Blob; filename: string }> {
  const response = await apiClient.get<Blob>('/reports/download', {
    params: {
      ...params,
      format: 'csv',
    },
    responseType: 'blob',
  });

  const fallbackFilename = `${params.reportType.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.csv`;
  const contentDisposition = response.headers['content-disposition'] as string | undefined;
  const filename = parseFilenameFromContentDisposition(contentDisposition, fallbackFilename);

  return {
    blob: response.data,
    filename,
  };
}
