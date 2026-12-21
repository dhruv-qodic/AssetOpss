import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  X,
  FileText,
  Download,
  CheckCircle2,
  Loader2,
  Calendar,
  Building2,
  Eye,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { useDepartmentStore } from '@/store/useDepartmentStore';
import { useAuthStore } from '@/store/useAuthStore';
import { getAssetDepartment } from '@/utils/assetDepartment';
import { toast } from 'sonner';
import { GENERATE_REPORT_MODAL_CONSTANTS } from '@/components/reports/constants/GenerateReportModal.constants';
import { useCurrency } from '@/hooks/useCurrency';
import { useFocusTrap } from '@/hooks/useFocusTrap';
import { buildAssetReportPdf, buildAssetReportCsv } from '@/utils/reportPdfGenerator';
import { extractApiErrorMessage } from '@/services/apiClient';
import {
  downloadReportCsvApi,
  generateReportApi,
  type GeneratedReportResult,
} from '@/services/reportService';

/**
 * Props interface for GenerateReportModal component
 * @property {boolean} isOpen - Whether the report generation modal dialog is visible
 * @property {() => void} onClose - Callback invoked when the modal dialog is requested to close
 * @property {string} reportType - Pre-selected report type identifier (e.g., 'Asset Overview')
 * @property {string} timeRange - Pre-selected timeframe filter string (e.g., 'Last 30 Days')
 * @property {string} department - Pre-selected department filter name (e.g., 'All')
 * @property {(filters: { reportType?: string; timeRange?: string; department?: string }) => void} [onFilterChange] - Optional callback when filter parameters are modified inside dialog
 */
export interface GenerateReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  reportType: string;
  timeRange: string;
  department: string;
  onFilterChange?: (filters: {
    reportType?: string;
    timeRange?: string;
    department?: string;
  }) => void;
}

/**
 * @description: Modal dialog facilitating on-demand generation and export of formatted asset reports in PDF and CSV formats
 * @param {GenerateReportModalProps} props - Component properties for configuring report generation
 * @returns {React.ReactElement | null} Report generator modal dialog JSX or null
 */
export const GenerateReportModal: React.FC<GenerateReportModalProps> = ({
  isOpen,
  onClose,
  reportType: initialReportType,
  timeRange: initialTimeRange,
  department: initialDepartment,
  onFilterChange,
}) => {
  const { t: translateReports } = useTranslation(
    GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.REPORT_NAMESPACE,
  );
  const { t: translateEmployees } = useTranslation(
    GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.EMPLOYEE_NAMESPACE,
  );

  const assets = useAssetStore((state) => state.assets);
  const employees = useEmployeeStore((state) => state.employees);
  const storeDepartments = useDepartmentStore((state) => state.departments);
  const accessToken = useAuthStore((state) => state.accessToken);
  const { currency, convert } = useCurrency();

  // Local state initialized to passed filter props, allowing full user override inside dialog
  const [selectedReportType, setSelectedReportType] = useState(initialReportType);
  const [selectedTimeRange, setSelectedTimeRange] = useState(initialTimeRange);
  const [selectedDepartment, setSelectedDepartment] = useState(initialDepartment);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<GeneratedReportResult | null>(null);
  const [format, setFormat] = useState<'csv' | 'pdf'>(GENERATE_REPORT_MODAL_CONSTANTS.FORMATS.PDF);

  // Synchronize local parameters whenever dialog opens or parent props update
  useEffect(() => {
    if (isOpen) {
      setSelectedReportType(initialReportType);
      setSelectedTimeRange(initialTimeRange);
      setSelectedDepartment(initialDepartment);
      setIsCompleted(false);
      setIsGenerating(false);
      setGeneratedReport(null);
    }
  }, [isOpen, initialReportType, initialTimeRange, initialDepartment]);

  /**
   * @description: Reset dialog progress state and trigger parent close handler
   * @returns {void}
   */
  const handleModalClose = useCallback(() => {
    setIsCompleted(false);
    setIsGenerating(false);
    setGeneratedReport(null);
    onClose();
  }, [onClose]);

  const { containerRef, handleKeyDown } = useFocusTrap({
    isActive: isOpen,
    onEscape: handleModalClose,
    closeOnEscape: true,
    restoreFocus: true,
  });

  // Report type dropdown options
  const reportTypeOptions = useMemo(
    () => [
      {
        label: translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.ASSET_OVERVIEW, {
          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.ASSET_OVERVIEW,
        }),
        value: GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.ASSET_OVERVIEW,
      },
      {
        label: translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.ALLOCATION_REPORT, {
          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.ALLOCATION_REPORT,
        }),
        value: GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.ALLOCATION_REPORT,
      },
      {
        label: translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.MAINTENANCE_REPORT, {
          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.MAINTENANCE_REPORT,
        }),
        value: GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.MAINTENANCE_REPORT,
      },
      {
        label: translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.DEPARTMENT_SUMMARY, {
          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.DEPARTMENT_SUMMARY,
        }),
        value: GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.DEPARTMENT_SUMMARY,
      },
      {
        label: translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.LIFECYCLE_REPORT, {
          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.LIFECYCLE_REPORT,
        }),
        value: GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.LIFECYCLE_REPORT,
      },
    ],
    [translateReports],
  );

  // Time range dropdown options
  const timeRangeOptions = useMemo(
    () => [
      {
        label: translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.LAST_30_DAYS, {
          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.TIME_RANGES.LAST_30_DAYS,
        }),
        value: GENERATE_REPORT_MODAL_CONSTANTS.TIME_RANGES.LAST_30_DAYS,
      },
      {
        label: translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.LAST_7_DAYS, {
          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.TIME_RANGES.LAST_7_DAYS,
        }),
        value: GENERATE_REPORT_MODAL_CONSTANTS.TIME_RANGES.LAST_7_DAYS,
      },
      {
        label: translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.LAST_90_DAYS, {
          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.TIME_RANGES.LAST_90_DAYS,
        }),
        value: GENERATE_REPORT_MODAL_CONSTANTS.TIME_RANGES.LAST_90_DAYS,
      },
      {
        label: translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.YEAR_TO_DATE, {
          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.TIME_RANGES.YEAR_TO_DATE,
        }),
        value: GENERATE_REPORT_MODAL_CONSTANTS.TIME_RANGES.YEAR_TO_DATE,
      },
      {
        label: translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.ALL_TIME, {
          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.TIME_RANGES.ALL_TIME,
        }),
        value: GENERATE_REPORT_MODAL_CONSTANTS.TIME_RANGES.ALL_TIME,
      },
    ],
    [translateReports],
  );

  // Department dropdown options dynamically resolved from department & employee stores
  const departmentOptions = useMemo(() => {
    const departmentSet = new Set<string>(storeDepartments.map((department) => department.name));
    employees.forEach((employee) => {
      if (employee.department) departmentSet.add(employee.department);
    });

    return [
      {
        label: translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.ALL_FILTER, {
          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.DEFAULT_DEPARTMENT,
        }),
        value: GENERATE_REPORT_MODAL_CONSTANTS.DEFAULT_DEPARTMENT,
      },
      ...Array.from(departmentSet)
        .sort()
        .map((department) => ({
          label: translateEmployees(`departments.${department}`, { defaultValue: department }),
          value: department,
        })),
    ];
  }, [storeDepartments, employees, translateReports, translateEmployees]);

  // Filtered asset records matching selected override parameters
  const filteredAssets = useMemo(() => {
    let result = [...assets];

    // 1. Department filter
    if (
      selectedDepartment &&
      selectedDepartment !== GENERATE_REPORT_MODAL_CONSTANTS.DEFAULT_DEPARTMENT &&
      selectedDepartment.toLowerCase() !==
        GENERATE_REPORT_MODAL_CONSTANTS.DEFAULT_DEPARTMENT.toLowerCase()
    ) {
      result = result.filter(
        (asset) =>
          getAssetDepartment(asset, employees).toLowerCase() === selectedDepartment.toLowerCase(),
      );
    }

    // 2. Report Type status filter
    if (selectedReportType === GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.ALLOCATION_REPORT) {
      result = result.filter(
        (asset) => asset.status === GENERATE_REPORT_MODAL_CONSTANTS.STATUSES.ALLOCATED,
      );
    } else if (
      selectedReportType === GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPES.MAINTENANCE_REPORT
    ) {
      result = result.filter(
        (asset) => asset.status === GENERATE_REPORT_MODAL_CONSTANTS.STATUSES.MAINTENANCE,
      );
    }

    return result;
  }, [assets, employees, selectedDepartment, selectedReportType]);

  const selectedDepartmentDisplay = useMemo(() => {
    if (selectedDepartment === GENERATE_REPORT_MODAL_CONSTANTS.DEFAULT_DEPARTMENT) {
      return translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.ALL_FILTER, {
        defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.DEFAULT_DEPARTMENT,
      });
    }
    return translateEmployees(`departments.${selectedDepartment}`, {
      defaultValue: selectedDepartment,
    });
  }, [selectedDepartment, translateReports, translateEmployees]);

  if (!isOpen) return null;

  /**
   * @description: Generates the report via the backend Reports API (with local fallback when unauthenticated in tests)
   * @returns {Promise<void>}
   */
  const handleGenerate = async () => {
    setIsGenerating(true);
    onFilterChange?.({
      reportType: selectedReportType,
      timeRange: selectedTimeRange,
      department: selectedDepartment,
    });

    if (!accessToken) {
      setTimeout(() => {
        setIsGenerating(false);
        setIsCompleted(true);
      }, 1000);
      return;
    }

    try {
      const result = await generateReportApi({
        reportType: selectedReportType,
        timeRange: selectedTimeRange,
        department: selectedDepartment,
      });
      setGeneratedReport(result);
      setIsGenerating(false);
      setIsCompleted(true);
    } catch (error) {
      setIsGenerating(false);
      toast.error(extractApiErrorMessage(error, 'Failed to generate report.'));
    }
  };

  /**
   * @description: Triggers download of the generated report in selected PDF or CSV format
   * @returns {Promise<void>}
   */
  const handleDownload = async () => {
    const reportAssets = generatedReport ? generatedReport.records : filteredAssets;
    const filename = `${selectedReportType.toLowerCase().replace(/\s+/g, '_')}_${Date.now()}.${format}`;

    if (format === GENERATE_REPORT_MODAL_CONSTANTS.FORMATS.PDF) {
      const doc = buildAssetReportPdf({
        projectName: GENERATE_REPORT_MODAL_CONSTANTS.PROJECT_NAME,
        reportType: selectedReportType,
        timeRange: selectedTimeRange,
        department: selectedDepartmentDisplay,
        assets: reportAssets,
        employees,
        currency,
        convertCurrency: convert,
      });

      doc.save(filename);
    } else if (accessToken) {
      try {
        const { blob, filename: serverFilename } = await downloadReportCsvApi({
          reportType: selectedReportType,
          timeRange: selectedTimeRange,
          department: selectedDepartment,
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute(GENERATE_REPORT_MODAL_CONSTANTS.DOWNLOAD_ATTRIBUTE, serverFilename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } catch (error) {
        toast.error(extractApiErrorMessage(error, 'Failed to download report.'));
        return;
      }
    } else {
      const csvContent = buildAssetReportCsv({
        assets: reportAssets,
        employees,
        currency,
        convertCurrency: convert,
      });

      const blob = new Blob([csvContent], {
        type: GENERATE_REPORT_MODAL_CONSTANTS.MIME_TYPES.CSV,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(GENERATE_REPORT_MODAL_CONSTANTS.DOWNLOAD_ATTRIBUTE, filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    toast.success(
      translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.DOWNLOAD_SUCCESS, {
        defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.DOWNLOAD_SUCCESS_MSG,
      }),
    );
    handleModalClose();
  };

  /**
   * @description: Opens a preview of the generated report in a new browser tab
   * @returns {void}
   */
  const handleView = () => {
    const reportAssets = generatedReport ? generatedReport.records : filteredAssets;

    if (format === GENERATE_REPORT_MODAL_CONSTANTS.FORMATS.PDF) {
      const doc = buildAssetReportPdf({
        projectName: GENERATE_REPORT_MODAL_CONSTANTS.PROJECT_NAME,
        reportType: selectedReportType,
        timeRange: selectedTimeRange,
        department: selectedDepartmentDisplay,
        assets: reportAssets,
        employees,
        currency,
        convertCurrency: convert,
      });

      const blob = doc.output('blob');
      const url = URL.createObjectURL(blob);
      window.open(url, GENERATE_REPORT_MODAL_CONSTANTS.TARGET_BLANK);
    } else {
      const csvContent = buildAssetReportCsv({
        assets: reportAssets,
        employees,
        currency,
        convertCurrency: convert,
      });

      const blob = new Blob([csvContent], {
        type: GENERATE_REPORT_MODAL_CONSTANTS.MIME_TYPES.CSV,
      });
      const url = URL.createObjectURL(blob);
      window.open(url, GENERATE_REPORT_MODAL_CONSTANTS.TARGET_BLANK);
    }

    toast.success(
      translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.VIEW_SUCCESS, {
        defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.VIEW_SUCCESS_MSG,
      }),
    );
  };

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={GENERATE_REPORT_MODAL_CONSTANTS.DOM_IDS.MODAL_TITLE}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200 focus:outline-hidden"
    >
      <div className="fixed inset-0" aria-hidden="true" onClick={handleModalClose} />
      <div className="relative z-10 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 max-w-lg w-full shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 text-left">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 text-primary">
              <Download className="size-5" />
            </div>
            <div>
              <h3
                id={GENERATE_REPORT_MODAL_CONSTANTS.DOM_IDS.MODAL_TITLE}
                className="font-bold text-base text-slate-900 dark:text-white"
              >
                {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.TITLE, {
                  defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.MODAL_TITLE,
                })}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.SUBTITLE, {
                  defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.MODAL_SUBTITLE,
                })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleModalClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            aria-label={GENERATE_REPORT_MODAL_CONSTANTS.CLOSE_MODAL_ARIA}
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Content */}
        {!isCompleted ? (
          <div className="py-2 space-y-4">
            {/* Override Filter Parameters Card */}
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-200/70 dark:border-slate-800 space-y-3.5 text-xs">
              {/* Report Type Selector */}
              <div className="space-y-1.5 text-left">
                <label
                  htmlFor={GENERATE_REPORT_MODAL_CONSTANTS.DOM_IDS.SELECT_REPORT_TYPE}
                  className="text-slate-600 dark:text-slate-400 flex items-center justify-between font-semibold"
                >
                  <span className="flex items-center gap-1.5">
                    <FileText className="size-3.5 text-primary" />
                    {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.REPORT_TYPE_LABEL, {
                      defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.REPORT_TYPE_LABEL,
                    })}
                  </span>
                </label>
                <Select
                  id={GENERATE_REPORT_MODAL_CONSTANTS.DOM_IDS.SELECT_REPORT_TYPE}
                  value={selectedReportType}
                  onValueChange={setSelectedReportType}
                  options={reportTypeOptions}
                />
              </div>

              {/* Time Range & Department Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5 text-left">
                  <label
                    htmlFor={GENERATE_REPORT_MODAL_CONSTANTS.DOM_IDS.SELECT_TIME_RANGE}
                    className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5 font-semibold"
                  >
                    <Calendar className="size-3.5 text-primary" />
                    {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.DATE_RANGE_LABEL, {
                      defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.TIME_RANGE_LABEL,
                    })}
                  </label>
                  <Select
                    id={GENERATE_REPORT_MODAL_CONSTANTS.DOM_IDS.SELECT_TIME_RANGE}
                    value={selectedTimeRange}
                    onValueChange={setSelectedTimeRange}
                    options={timeRangeOptions}
                  />
                </div>

                <div className="space-y-1.5 text-left">
                  <label
                    htmlFor={GENERATE_REPORT_MODAL_CONSTANTS.DOM_IDS.SELECT_DEPARTMENT}
                    className="text-slate-600 dark:text-slate-400 flex items-center gap-1.5 font-semibold"
                  >
                    <Building2 className="size-3.5 text-primary" />
                    {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.DEPARTMENT_LABEL, {
                      defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.DEPARTMENT_LABEL,
                    })}
                  </label>
                  <Select
                    id={GENERATE_REPORT_MODAL_CONSTANTS.DOM_IDS.SELECT_DEPARTMENT}
                    value={selectedDepartment}
                    onValueChange={setSelectedDepartment}
                    options={departmentOptions}
                  />
                </div>
              </div>

              {/* Matching assets count indicator */}
              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>{GENERATE_REPORT_MODAL_CONSTANTS.MATCHING_ASSETS_LABEL}:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700">
                  {filteredAssets.length} {GENERATE_REPORT_MODAL_CONSTANTS.MATCHING_ASSETS_SUFFIX}
                </span>
              </div>
            </div>

            {/* Export Format Selector */}
            <div className="space-y-2 text-left">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.FORMAT_LABEL, {
                  defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.EXPORT_FORMAT_LABEL,
                })}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormat(GENERATE_REPORT_MODAL_CONSTANTS.FORMATS.PDF)}
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    format === GENERATE_REPORT_MODAL_CONSTANTS.FORMATS.PDF
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <FileText className="size-4" />
                  <span>
                    {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.PDF_BUTTON_TEXT, {
                      defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.PDF_BUTTON_TEXT,
                    })}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormat(GENERATE_REPORT_MODAL_CONSTANTS.FORMATS.CSV)}
                  className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    format === GENERATE_REPORT_MODAL_CONSTANTS.FORMATS.CSV
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Download className="size-4" />
                  <span>
                    {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.CSV_BUTTON_TEXT, {
                      defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.CSV_BUTTON_TEXT,
                    })}
                  </span>
                </button>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                type="button"
                variant="outline"
                onClick={handleModalClose}
                disabled={isGenerating}
              >
                {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.CANCEL_BUTTON, {
                  defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.CANCEL_BUTTON_TEXT,
                })}
              </Button>
              <button
                type="button"
                onClick={handleGenerate}
                disabled={isGenerating}
                className="h-10 px-5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs sm:text-sm shadow-md shadow-primary/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    <span>
                      {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.GENERATING, {
                        defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.COMPILING_TEXT,
                      })}
                    </span>
                  </>
                ) : (
                  <>
                    <Download className="size-4" />
                    <span>
                      {translateReports(
                        GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.COMPILE_DOWNLOAD,
                        {
                          defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.COMPILE_DOWNLOAD_TEXT,
                        },
                      )}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="py-6 text-center space-y-4">
            <div className="flex size-14 mx-auto items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 animate-in zoom-in-90">
              <CheckCircle2 className="size-8" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.READY_TITLE, {
                  defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.READY_TITLE,
                })}
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                {GENERATE_REPORT_MODAL_CONSTANTS.COMPILED_SUMMARY(
                  selectedReportType,
                  selectedTimeRange,
                  selectedDepartmentDisplay,
                  filteredAssets.length,
                  format,
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Button type="button" variant="outline" onClick={handleModalClose}>
                {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.CLOSE_BUTTON, {
                  defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.CLOSE_BUTTON_TEXT,
                })}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={handleView}
                className="flex items-center gap-2 cursor-pointer"
              >
                <Eye className="size-4" />
                <span>
                  {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.VIEW_REPORT, {
                    defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.VIEW_REPORT_TEXT,
                  })}
                </span>
              </Button>

              <button
                type="button"
                onClick={handleDownload}
                className="h-10 px-5 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-medium text-xs sm:text-sm shadow-md shadow-primary/25 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
              >
                <Download className="size-4" />
                <span>
                  {translateReports(GENERATE_REPORT_MODAL_CONSTANTS.I18N_KEYS.DOWNLOAD_FILE, {
                    defaultValue: GENERATE_REPORT_MODAL_CONSTANTS.DOWNLOAD_FILE_TEXT,
                  })}
                </span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GenerateReportModal;
