import React, { useState, useRef, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { useEmployeeStore } from '@/store/useEmployeeStore';
import { validateSessionForAction } from '@/utils/session';
import {
  UploadCloud,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Trash2,
  Plus,
  Download,
  Search,
  X,
  FileText,
  RefreshCw,
  Info,
  Check,
  Users,
  Sparkles,
} from 'lucide-react';
import type { CreateEmployeeInput } from '@/types/employee';
import {
  parseSingleFile,
  validateEmployeeBatch,
  calculateValidationSummary,
  downloadEmployeeSampleTemplate,
  generateId,
  type UploadedFileInfo,
  type ParsedEmployeeRecord,
  type RawFileRow,
} from '@/utils/employeeImport';
import { cn } from '@/lib/utils';
import {
  IMPORT_EMPLOYEES_TITLES,
  IMPORT_EMPLOYEES_BUTTONS,
  IMPORT_EMPLOYEES_PLACEHOLDERS,
  IMPORT_EMPLOYEES_TABLE_COLUMNS,
  IMPORT_EMPLOYEES_LABELS,
  IMPORT_EMPLOYEES_MESSAGES,
  IMPORT_EMPLOYEES_CONFIG,
  IMPORT_EMPLOYEES_ACTIONS,
} from '@/components/employees/constants/ImportEmployeesModal.constants';

/**
 * @description: Dialog modal for bulk importing employee records from CSV or Excel files.
 * @returns {JSX.Element} Import employees modal component JSX.
 */
export const ImportEmployeesModal: React.FC = () => {
  const { t: translateEmployees } = useTranslation('employee');
  const isImportModalOpen = useEmployeeStore((state) => state.isImportModalOpen);
  const closeModals = useEmployeeStore((state) => state.closeModals);
  const bulkAddEmployeesAsync = useEmployeeStore((state) => state.bulkAddEmployeesAsync);
  const existingEmployees = useEmployeeStore((state) => state.employees);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Uploaded files state
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFileInfo[]>([]);
  const [rawFileRows, setRawFileRows] = useState<RawFileRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  // Preview filtering state
  const [activeTab, setActiveTab] = useState<'all' | 'ready' | 'invalid' | 'duplicate'>('all');
  const [previewSearch, setPreviewSearch] = useState('');

  /**
   * @description: Validate batch whenever raw rows or existing store employees change
   * @returns {ParsedEmployeeRecord[]} Validated employee records
   */
  const parsedRecords: ParsedEmployeeRecord[] = useMemo(() => {
    return validateEmployeeBatch(rawFileRows, existingEmployees);
  }, [rawFileRows, existingEmployees]);

  /**
   * @description: Compute summary statistics for parsed records
   * @returns {object} Validation summary statistics
   */
  const summary = useMemo(() => {
    return calculateValidationSummary(parsedRecords, uploadedFiles.length);
  }, [parsedRecords, uploadedFiles.length]);

  /**
   * @description: Filter preview records based on active tab and search query
   * @returns {ParsedEmployeeRecord[]} Filtered preview records
   */
  const filteredRecords = useMemo(() => {
    return parsedRecords.filter((record) => {
      // Tab filter
      if (activeTab === 'ready' && record.status !== 'ready') return false;
      if (activeTab === 'invalid' && record.status !== 'invalid') return false;
      if (activeTab === 'duplicate' && record.status !== 'duplicate') return false;

      // Search filter
      if (previewSearch.trim()) {
        const query = previewSearch.toLowerCase().trim();
        const matchesId = record.parsedData.employeeId?.toLowerCase().includes(query) || false;
        const matchesName =
          record.parsedData.name?.toLowerCase().includes(query) ||
          `${record.parsedData.firstName} ${record.parsedData.lastName}`
            .toLowerCase()
            .includes(query);
        const matchesEmail = record.parsedData.email.toLowerCase().includes(query);
        const matchesDept = record.parsedData.department.toLowerCase().includes(query);
        const matchesPosition = record.parsedData.position.toLowerCase().includes(query);
        const matchesLocation = record.parsedData.location.toLowerCase().includes(query);
        const matchesFile = record.fileName.toLowerCase().includes(query);
        const matchesStatus = record.parsedData.status.toLowerCase().includes(query);
        const matchesType = record.parsedData.type.toLowerCase().includes(query);
        const matchesError = record.errors.some((errorItem) =>
          errorItem.message.toLowerCase().includes(query),
        );
        const matchesDuplicate = record.duplicateReasons.some((duplicateReason) =>
          duplicateReason.toLowerCase().includes(query),
        );

        return (
          matchesId ||
          matchesName ||
          matchesEmail ||
          matchesDept ||
          matchesPosition ||
          matchesLocation ||
          matchesFile ||
          matchesStatus ||
          matchesType ||
          matchesError ||
          matchesDuplicate
        );
      }

      return true;
    });
  }, [parsedRecords, activeTab, previewSearch]);

  /**
   * @description: Resets the modal state, clearing files, rows, and inputs
   * @returns {void}
   */
  const handleReset = useCallback(() => {
    setUploadedFiles([]);
    setRawFileRows([]);
    setIsProcessing(false);
    setIsImporting(false);
    setPreviewSearch('');
    setActiveTab('all');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  /**
   * @description: Closes the import modal dialog without making changes
   * @returns {void}
   */
  const handleClose = useCallback(() => {
    handleReset();
    closeModals();
  }, [handleReset, closeModals]);

  /**
   * @description: Process selected files and extract raw record rows
   * @param {File[]} files - Files to process
   * @returns {Promise<void>}
   */
  const processFiles = async (files: File[]) => {
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const newFilesInfo: UploadedFileInfo[] = [];
      const newRows: RawFileRow[] = [];

      for (const file of files) {
        const fileId = generateId(IMPORT_EMPLOYEES_CONFIG.FILE_ID_PREFIX);
        const result = await parseSingleFile(file);

        const fileInfo: UploadedFileInfo = {
          id: fileId,
          file,
          name: file.name,
          size: file.size,
          type: result.format,
          status: result.error ? 'error' : 'success',
          errorMessage: result.error,
          rowCount: result.rows.length,
        };
        newFilesInfo.push(fileInfo);

        if (!result.error && result.rows.length > 0) {
          result.rows.forEach((row, rowIndex) => {
            newRows.push({
              fileId,
              fileName: file.name,
              fileRowNumber: rowIndex + 2, // Excel 1-based index (header is row 1)
              rawRow: row,
            });
          });
        }
      }

      setUploadedFiles((previousFiles) => [...previousFiles, ...newFilesInfo]);
      setRawFileRows((previousRows) => [...previousRows, ...newRows]);

      const successfulRowsCount = newRows.length;
      if (successfulRowsCount > 0) {
        toast.success(
          IMPORT_EMPLOYEES_MESSAGES.FILES_LOADED(newFilesInfo.length, successfulRowsCount),
        );
      } else if (newFilesInfo.some((fileInfo) => fileInfo.status === 'error')) {
        const errorMsg =
          newFilesInfo.find((fileInfo) => fileInfo.errorMessage)?.errorMessage ||
          IMPORT_EMPLOYEES_MESSAGES.FAILED_TO_READ_FILE;
        toast.error(errorMsg);
      }
    } catch (error) {
      console.error('[processFiles employee error]:', error);
      toast.error(IMPORT_EMPLOYEES_MESSAGES.UNEXPECTED_READ_ERROR);
    } finally {
      setIsProcessing(false);
    }
  };

  /**
   * @description: Handles change event when files are selected via native file input
   * @param {React.ChangeEvent<HTMLInputElement>} event - File input change event
   * @returns {void}
   */
  const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files ? Array.from(event.target.files) : [];
    if (files.length > 0) {
      void processFiles(files);
    }
  };

  /**
   * @description: Handles drag over event for the drag-and-drop file upload zone
   * @param {React.DragEvent} event - Drag event
   * @returns {void}
   */
  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(true);
  };

  /**
   * @description: Handles drag leave event for the file upload zone
   * @param {React.DragEvent} event - Drag event
   * @returns {void}
   */
  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);
  };

  /**
   * @description: Handles file drop event on the file upload zone
   * @param {React.DragEvent} event - Drag event containing dropped files
   * @returns {void}
   */
  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragOver(false);

    const droppedFiles = Array.from(event.dataTransfer.files);
    if (droppedFiles.length > 0) {
      void processFiles(droppedFiles);
    }
  };

  /**
   * @description: Removes an uploaded file and its corresponding parsed raw rows
   * @param {string} fileId - Identifier of the file to remove
   * @returns {void}
   */
  const handleRemoveFile = (fileId: string) => {
    setUploadedFiles((previousFiles) => previousFiles.filter((file) => file.id !== fileId));
    setRawFileRows((previousRows) => previousRows.filter((row) => row.fileId !== fileId));
  };

  /**
   * @description: Formats file size in bytes into human-readable unit string (KB, MB)
   * @param {number} bytes - Number of bytes
   * @returns {string} Formatted file size string
   */
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return IMPORT_EMPLOYEES_CONFIG.FILE_SIZE_ZERO;
    const kiloBytes = IMPORT_EMPLOYEES_CONFIG.KILOBYTES;
    const sizes = IMPORT_EMPLOYEES_CONFIG.FILE_SIZE_UNITS;
    const unitIndex = Math.floor(Math.log(bytes) / Math.log(kiloBytes));
    return `${parseFloat((bytes / Math.pow(kiloBytes, unitIndex)).toFixed(1))} ${sizes[unitIndex]}`;
  };

  /**
   * @description: Execute import of valid, non-duplicate records via Employee API
   * @returns {Promise<void>}
   */
  const handleExecuteImport = async () => {
    const readyRecords = parsedRecords.filter((record) => record.status === 'ready');
    if (readyRecords.length === 0) {
      toast.error(IMPORT_EMPLOYEES_MESSAGES.NO_VALID_RECORDS);
      return;
    }

    if (!validateSessionForAction(IMPORT_EMPLOYEES_ACTIONS.BULK_ADD)) {
      return;
    }

    setIsImporting(true);

    const itemsToImport: CreateEmployeeInput[] = readyRecords.map((readyRecord) => ({
      employeeId: readyRecord.parsedData.employeeId,
      firstName: readyRecord.parsedData.firstName,
      lastName: readyRecord.parsedData.lastName,
      name: readyRecord.parsedData.name,
      email: readyRecord.parsedData.email,
      department: readyRecord.parsedData.department,
      position: readyRecord.parsedData.position,
      status: readyRecord.parsedData.status,
      type: readyRecord.parsedData.type,
      location: readyRecord.parsedData.location,
      phone: readyRecord.parsedData.phone,
    }));

    try {
      const result = await bulkAddEmployeesAsync(itemsToImport);
      const addedCount = result.createdCount;
      const skippedCount = parsedRecords.length - readyRecords.length + result.skippedCount;

      setIsImporting(false);
      if (addedCount > 0) {
        toast.success(IMPORT_EMPLOYEES_MESSAGES.IMPORT_SUCCESS(addedCount));
      }

      if (skippedCount > 0 && addedCount > 0) {
        toast.info(IMPORT_EMPLOYEES_MESSAGES.SKIPPED_RECORDS(skippedCount));
      }

      handleClose();
    } catch {
      setIsImporting(false);
      toast.error('Failed to import employees.');
    }
  };

  /**
   * @description: Downloads sample CSV employee template
   * @returns {void}
   */
  const handleDownloadCsv = () => {
    downloadEmployeeSampleTemplate(IMPORT_EMPLOYEES_CONFIG.FORMAT_CSV);
  };

  /**
   * @description: Downloads sample Excel employee template
   * @returns {void}
   */
  const handleDownloadXlsx = () => {
    downloadEmployeeSampleTemplate(IMPORT_EMPLOYEES_CONFIG.FORMAT_XLSX);
  };

  const hasFiles = uploadedFiles.length > 0;

  return (
    <Dialog open={isImportModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent
        onClose={handleClose}
        className="max-w-5xl lg:max-w-6xl w-full max-h-[92vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl rounded-2xl"
      >
        {/* Header */}
        <div className="p-5 sm:p-6 pb-4 border-b border-slate-100 dark:border-slate-800">
          <DialogHeader className="mb-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Users className="size-5" />
                </div>
                <div className="space-y-0.5 text-left">
                  <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white">
                    {translateEmployees('importModal.title', {
                      defaultValue: IMPORT_EMPLOYEES_TITLES.MODAL_TITLE,
                    })}
                  </DialogTitle>
                  <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                    {translateEmployees('importModal.subtitle', {
                      defaultValue: IMPORT_EMPLOYEES_TITLES.MODAL_DESCRIPTION,
                    })}
                  </DialogDescription>
                </div>
              </div>

              {/* Sample Template Download */}
              <div className="relative">
                <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-0.5">
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-primary-foreground hover:bg-primary dark:hover:bg-primary rounded-md transition-all cursor-pointer"
                    title={IMPORT_EMPLOYEES_TITLES.DOWNLOAD_CSV_TITLE}
                  >
                    <Download className="size-3.5" />
                    <span>
                      {translateEmployees('importModal.templateCsv', {
                        defaultValue: IMPORT_EMPLOYEES_BUTTONS.TEMPLATE_CSV,
                      })}
                    </span>
                  </button>
                  <div className="w-[1px] h-4 bg-slate-200 dark:bg-slate-700 mx-0.5" />
                  <button
                    type="button"
                    onClick={handleDownloadXlsx}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-primary-foreground hover:bg-primary dark:hover:bg-primary rounded-md transition-all cursor-pointer"
                    title={IMPORT_EMPLOYEES_TITLES.DOWNLOAD_XLSX_TITLE}
                  >
                    <FileSpreadsheet className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      {translateEmployees('importModal.templateXlsx', {
                        defaultValue: IMPORT_EMPLOYEES_BUTTONS.TEMPLATE_XLSX,
                      })}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </DialogHeader>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-left">
          {/* Hidden native input */}
          <input
            ref={fileInputRef}
            type="file"
            multiple
            data-testid="employee-file-upload-input"
            accept={IMPORT_EMPLOYEES_CONFIG.ACCEPTED_FILE_TYPES}
            className="hidden"
            onChange={handleFileInputChange}
          />

          {/* File Upload Dropzone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center transition-all cursor-pointer select-none',
              hasFiles ? 'p-4 sm:p-5' : 'p-6 sm:p-8',
              isDragOver
                ? 'border-primary bg-primary/5 dark:bg-primary/10 scale-[0.99]'
                : 'border-slate-200 dark:border-slate-800 hover:border-primary/60 hover:bg-slate-50/70 dark:hover:bg-slate-800/40',
            )}
          >
            <div
              className={cn(
                'flex items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-2xs',
                hasFiles ? 'size-9 mb-2' : 'size-12 mb-3',
              )}
            >
              <UploadCloud className={hasFiles ? 'size-5' : 'size-6'} />
            </div>

            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {hasFiles
                ? translateEmployees('importModal.dragDropMore', {
                    defaultValue: IMPORT_EMPLOYEES_TITLES.DRAG_DROP_MORE,
                  })
                : translateEmployees('importModal.dragDropPrompt', {
                    defaultValue: IMPORT_EMPLOYEES_TITLES.DRAG_DROP_PROMPT,
                  })}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {translateEmployees('importModal.supportsMultiFiles', {
                defaultValue: IMPORT_EMPLOYEES_TITLES.SUPPORTS_MULTI_FILES,
              })}
            </p>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(event) => {
                event.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="mt-3 h-8 text-xs font-semibold border-slate-300 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-800 cursor-pointer"
            >
              {translateEmployees('importModal.browseFiles', {
                defaultValue: IMPORT_EMPLOYEES_BUTTONS.BROWSE_FILES,
              })}
            </Button>
          </div>

          {/* Selected Files List */}
          {hasFiles && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  {IMPORT_EMPLOYEES_TITLES.UPLOADED_FILES} ({uploadedFiles.length})
                </h4>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs text-primary hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="size-3.5" />
                    <span>{IMPORT_EMPLOYEES_BUTTONS.ADD_MORE_FILES}</span>
                  </button>
                  <span className="text-slate-300 dark:text-slate-700">|</span>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-medium cursor-pointer"
                  >
                    {IMPORT_EMPLOYEES_BUTTONS.CLEAR_ALL}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {uploadedFiles.map((fileInfo) => (
                  <div
                    key={fileInfo.id}
                    className={cn(
                      'flex items-center justify-between p-3 rounded-xl border transition-all text-left text-xs',
                      fileInfo.status === 'error'
                        ? 'bg-rose-50/50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/60 text-rose-900 dark:text-rose-200'
                        : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200',
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1 mr-2">
                      <div
                        className={cn(
                          'p-1.5 rounded-lg shrink-0',
                          fileInfo.type === IMPORT_EMPLOYEES_CONFIG.FORMAT_CSV
                            ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                            : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
                        )}
                      >
                        {fileInfo.type === IMPORT_EMPLOYEES_CONFIG.FORMAT_CSV ? (
                          <FileText className="size-4" />
                        ) : (
                          <FileSpreadsheet className="size-4" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold truncate text-xs">{fileInfo.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {formatFileSize(fileInfo.size)}
                          {fileInfo.status === 'success' && ` • ${fileInfo.rowCount} rows`}
                        </p>
                        {fileInfo.errorMessage && (
                          <p className="text-[11px] text-rose-600 dark:text-rose-400 truncate mt-0.5">
                            {fileInfo.errorMessage}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveFile(fileInfo.id)}
                      className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors shrink-0 cursor-pointer"
                      title={IMPORT_EMPLOYEES_TITLES.REMOVE_FILE_TITLE}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Validation Metrics & Summary Cards */}
          {hasFiles && parsedRecords.length > 0 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Total */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 text-left">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    {IMPORT_EMPLOYEES_TITLES.TOTAL_ROWS}
                  </p>
                  <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {summary.totalRows}
                  </p>
                </div>

                {/* Ready */}
                <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/60 text-left">
                  <div className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="size-3.5" />
                    <p className="text-[11px] font-semibold uppercase tracking-wider">
                      {IMPORT_EMPLOYEES_TITLES.READY_TO_IMPORT}
                    </p>
                  </div>
                  <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-0.5">
                    {summary.readyRows}
                  </p>
                </div>

                {/* Invalid */}
                <div className="p-3.5 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/60 text-left">
                  <div className="flex items-center gap-1 text-rose-700 dark:text-rose-400">
                    <AlertTriangle className="size-3.5" />
                    <p className="text-[11px] font-semibold uppercase tracking-wider">
                      {IMPORT_EMPLOYEES_TITLES.INVALID_ROWS}
                    </p>
                  </div>
                  <p className="text-xl font-extrabold text-rose-700 dark:text-rose-400 mt-0.5">
                    {summary.invalidRows}
                  </p>
                </div>

                {/* Duplicates */}
                <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/60 text-left">
                  <div className="flex items-center gap-1 text-amber-700 dark:text-amber-400">
                    <Copy className="size-3.5" />
                    <p className="text-[11px] font-semibold uppercase tracking-wider">
                      {IMPORT_EMPLOYEES_TITLES.DUPLICATES}
                    </p>
                  </div>
                  <p className="text-xl font-extrabold text-amber-700 dark:text-amber-400 mt-0.5">
                    {summary.duplicateRows}
                  </p>
                </div>
              </div>

              {/* Data Preview Section */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  {/* Filter Tabs */}
                  <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setActiveTab('all')}
                      className={cn(
                        'px-3 py-1 rounded-md transition-all cursor-pointer',
                        activeTab === 'all'
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white',
                      )}
                    >
                      All ({summary.totalRows})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('ready')}
                      className={cn(
                        'px-3 py-1 rounded-md transition-all cursor-pointer',
                        activeTab === 'ready'
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-emerald-700 dark:text-emerald-400 hover:text-emerald-900',
                      )}
                    >
                      Ready ({summary.readyRows})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('invalid')}
                      className={cn(
                        'px-3 py-1 rounded-md transition-all cursor-pointer',
                        activeTab === 'invalid'
                          ? 'bg-rose-600 text-white shadow-xs'
                          : 'text-rose-700 dark:text-rose-400 hover:text-rose-900',
                      )}
                    >
                      Invalid ({summary.invalidRows})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('duplicate')}
                      className={cn(
                        'px-3 py-1 rounded-md transition-all cursor-pointer',
                        activeTab === 'duplicate'
                          ? 'bg-amber-600 text-white shadow-xs'
                          : 'text-amber-700 dark:text-amber-400 hover:text-amber-900',
                      )}
                    >
                      Duplicates ({summary.duplicateRows})
                    </button>
                  </div>

                  {/* Preview Search */}
                  <div className="relative flex-1 sm:max-w-xs">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
                    <Input
                      value={previewSearch}
                      onChange={(event) => setPreviewSearch(event.target.value)}
                      placeholder={IMPORT_EMPLOYEES_PLACEHOLDERS.SEARCH_PARSED}
                      className="pl-8 h-8 text-xs bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700"
                    />
                    {previewSearch && (
                      <button
                        type="button"
                        onClick={() => setPreviewSearch('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="size-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Table with horizontal & vertical scroll */}
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto overflow-y-auto shadow-2xs max-h-[360px]">
                  <table className="w-full min-w-[1050px] text-xs text-left border-collapse">
                    <thead className="bg-slate-50/95 dark:bg-slate-800/95 backdrop-blur-xs sticky top-0 z-10 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                      <tr>
                        <th className="py-2.5 px-3 w-[105px] min-w-[105px]">
                          {IMPORT_EMPLOYEES_TABLE_COLUMNS.STATUS}
                        </th>
                        <th className="py-2.5 px-3 w-[125px] min-w-[125px]">
                          {IMPORT_EMPLOYEES_TABLE_COLUMNS.SOURCE}
                        </th>
                        <th className="py-2.5 px-3 w-[130px] min-w-[130px]">
                          {IMPORT_EMPLOYEES_TABLE_COLUMNS.EMPLOYEE_ID}
                        </th>
                        <th className="py-2.5 px-3 w-[160px] min-w-[160px]">
                          {IMPORT_EMPLOYEES_TABLE_COLUMNS.NAME}
                        </th>
                        <th className="py-2.5 px-3 w-[180px] min-w-[180px]">
                          {IMPORT_EMPLOYEES_TABLE_COLUMNS.EMAIL}
                        </th>
                        <th className="py-2.5 px-3 w-[110px] min-w-[110px]">
                          {IMPORT_EMPLOYEES_TABLE_COLUMNS.DEPARTMENT}
                        </th>
                        <th className="py-2.5 px-3 w-[150px] min-w-[150px]">
                          {IMPORT_EMPLOYEES_TABLE_COLUMNS.ROLE}
                        </th>
                        <th className="py-2.5 px-3 w-[130px] min-w-[130px]">
                          {IMPORT_EMPLOYEES_TABLE_COLUMNS.LOCATION}
                        </th>
                        <th className="py-2.5 px-3 w-[95px] min-w-[95px]">
                          {IMPORT_EMPLOYEES_TABLE_COLUMNS.EMPLOYEE_STATUS}
                        </th>
                        <th className="py-2.5 px-3 w-[100px] min-w-[100px]">
                          {IMPORT_EMPLOYEES_TABLE_COLUMNS.TYPE}
                        </th>
                        <th className="py-2.5 px-3 min-w-[240px]">
                          {IMPORT_EMPLOYEES_TABLE_COLUMNS.ISSUES_ERRORS}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900">
                      {filteredRecords.length === 0 ? (
                        <tr>
                          <td colSpan={11} className="py-8 text-center text-slate-400">
                            {IMPORT_EMPLOYEES_LABELS.NO_RECORDS_MATCH}
                          </td>
                        </tr>
                      ) : (
                        filteredRecords.map((record) => {
                          const hasNameError = record.errors.some(
                            (errorItem) => errorItem.field === 'name',
                          );
                          const hasEmailError = record.errors.some(
                            (errorItem) => errorItem.field === 'email',
                          );
                          const hasDeptError = record.errors.some(
                            (errorItem) => errorItem.field === 'department',
                          );
                          const hasPositionError = record.errors.some(
                            (errorItem) => errorItem.field === 'position',
                          );
                          const hasLocationError = record.errors.some(
                            (errorItem) => errorItem.field === 'location',
                          );
                          const hasStatusError = record.errors.some(
                            (errorItem) => errorItem.field === 'status',
                          );
                          const hasTypeError = record.errors.some(
                            (errorItem) => errorItem.field === 'type',
                          );
                          const hasIdError = record.errors.some(
                            (errorItem) => errorItem.field === 'employeeId',
                          );

                          return (
                            <tr
                              key={record.tempId}
                              className={cn(
                                'hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors',
                                record.status === 'invalid' && 'bg-rose-50/20 dark:bg-rose-950/10',
                                record.status === 'duplicate' &&
                                  'bg-amber-50/20 dark:bg-amber-950/10',
                              )}
                            >
                              {/* Status */}
                              <td className="py-2.5 px-3 whitespace-nowrap">
                                {record.status === 'ready' && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-900/60">
                                    <Check className="size-3" />
                                    {IMPORT_EMPLOYEES_LABELS.READY}
                                  </span>
                                )}
                                {record.status === 'invalid' && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-400 border border-rose-200/80 dark:border-rose-900/60">
                                    <AlertTriangle className="size-3" />
                                    {IMPORT_EMPLOYEES_LABELS.INVALID}
                                  </span>
                                )}
                                {record.status === 'duplicate' && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200/80 dark:border-amber-900/60">
                                    <Copy className="size-3" />
                                    {IMPORT_EMPLOYEES_LABELS.DUPLICATE}
                                  </span>
                                )}
                              </td>

                              {/* Source */}
                              <td className="py-2.5 px-3 whitespace-nowrap text-slate-500 dark:text-slate-400">
                                <span
                                  className="truncate max-w-[100px] inline-block align-bottom"
                                  title={record.fileName}
                                >
                                  {record.fileName}
                                </span>{' '}
                                : R{record.fileRowNumber}
                              </td>

                              {/* Employee ID */}
                              <td
                                className={cn(
                                  'py-2.5 px-3 whitespace-nowrap',
                                  hasIdError
                                    ? 'font-bold text-rose-600 dark:text-rose-400'
                                    : 'font-semibold text-slate-900 dark:text-white',
                                )}
                              >
                                <div className="flex items-center gap-1.5">
                                  <span>{record.parsedData.employeeId}</span>
                                  {record.isGeneratedId && (
                                    <span
                                      className="px-1.5 py-0.2 rounded text-[10px] font-normal bg-indigo-50 dark:bg-indigo-950/50 text-primary border border-indigo-200/60 dark:border-indigo-800"
                                      title={IMPORT_EMPLOYEES_TITLES.GENERATED_ID_TITLE}
                                    >
                                      {IMPORT_EMPLOYEES_LABELS.GENERATED}
                                    </span>
                                  )}
                                </div>
                              </td>

                              {/* Name */}
                              <td
                                className={cn(
                                  'py-2.5 px-3 font-medium',
                                  hasNameError
                                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                    : 'text-slate-900 dark:text-slate-100',
                                )}
                              >
                                {record.parsedData.name ||
                                (record.parsedData.firstName && record.parsedData.lastName) ? (
                                  `${record.parsedData.firstName} ${record.parsedData.lastName}`.trim()
                                ) : (
                                  <span className="text-rose-500 font-normal italic">
                                    {IMPORT_EMPLOYEES_LABELS.MISSING}
                                  </span>
                                )}
                              </td>

                              {/* Email */}
                              <td
                                className={cn(
                                  'py-2.5 px-3',
                                  hasEmailError
                                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                    : 'text-slate-700 dark:text-slate-300',
                                )}
                              >
                                {record.parsedData.email || (
                                  <span className="text-rose-500 italic">
                                    {IMPORT_EMPLOYEES_LABELS.MISSING}
                                  </span>
                                )}
                              </td>

                              {/* Department */}
                              <td
                                className={cn(
                                  'py-2.5 px-3 whitespace-nowrap',
                                  hasDeptError
                                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                    : 'text-slate-700 dark:text-slate-300',
                                )}
                              >
                                {record.parsedData.department || (
                                  <span className="text-rose-500 italic">
                                    {IMPORT_EMPLOYEES_LABELS.MISSING}
                                  </span>
                                )}
                              </td>

                              {/* Role / Position */}
                              <td
                                className={cn(
                                  'py-2.5 px-3',
                                  hasPositionError
                                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                    : 'text-slate-700 dark:text-slate-300',
                                )}
                              >
                                {record.parsedData.position || (
                                  <span className="text-rose-500 italic">
                                    {IMPORT_EMPLOYEES_LABELS.MISSING}
                                  </span>
                                )}
                              </td>

                              {/* Location */}
                              <td
                                className={cn(
                                  'py-2.5 px-3 whitespace-nowrap',
                                  hasLocationError
                                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                    : 'text-slate-600 dark:text-slate-400',
                                )}
                              >
                                {record.parsedData.location}
                              </td>

                              {/* Employee Status */}
                              <td
                                className={cn(
                                  'py-2.5 px-3 whitespace-nowrap capitalize',
                                  hasStatusError
                                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                    : 'text-slate-600 dark:text-slate-400',
                                )}
                              >
                                {record.parsedData.status}
                              </td>

                              {/* Type */}
                              <td
                                className={cn(
                                  'py-2.5 px-3 whitespace-nowrap capitalize',
                                  hasTypeError
                                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                    : 'text-slate-600 dark:text-slate-400',
                                )}
                              >
                                {record.parsedData.type}
                              </td>

                              {/* Issues / Explanations */}
                              <td className="py-2.5 px-3">
                                {record.status === 'ready' && (
                                  <div className="space-y-0.5">
                                    <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium text-[11px]">
                                      <Check className="size-3" />
                                      {IMPORT_EMPLOYEES_LABELS.READY_TO_IMPORT_CELL}
                                    </span>
                                    {record.appliedDefaults.length > 0 && (
                                      <p className="text-[10px] text-slate-400 dark:text-slate-500">
                                        {IMPORT_EMPLOYEES_LABELS.DEFAULTS_APPLIED_PREFIX}
                                        {record.appliedDefaults.join(', ')}
                                      </p>
                                    )}
                                  </div>
                                )}

                                {record.errors.length > 0 && (
                                  <ul className="space-y-0.5 list-disc list-inside text-rose-600 dark:text-rose-400 text-[11px]">
                                    {record.errors.map((errorItem, errorIndex) => (
                                      <li key={errorIndex}>{errorItem.message}</li>
                                    ))}
                                  </ul>
                                )}

                                {record.duplicateReasons.length > 0 && (
                                  <ul className="space-y-0.5 list-disc list-inside text-amber-600 dark:text-amber-400 text-[11px] mt-0.5">
                                    {record.duplicateReasons.map(
                                      (duplicateReason, duplicateIndex) => (
                                        <li key={duplicateIndex}>{duplicateReason}</li>
                                      ),
                                    )}
                                  </ul>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Import Guidelines */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
            <Info className="size-4 text-primary shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                {IMPORT_EMPLOYEES_TITLES.GUIDELINES_TITLE}
              </p>
              <p className="text-slate-600 dark:text-slate-400">
                {IMPORT_EMPLOYEES_TITLES.GUIDELINES_COLUMNS}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-0.5 flex items-center gap-1">
                <Sparkles className="size-3 text-amber-500" />
                <span>{IMPORT_EMPLOYEES_TITLES.GUIDELINES_SAFE_DEFAULTS}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {hasFiles && parsedRecords.length > 0 ? (
              <span>
                <strong className="text-slate-900 dark:text-white font-semibold">
                  {summary.readyRows}
                </strong>{' '}
                of {summary.totalRows}
                {IMPORT_EMPLOYEES_LABELS.READY_FOR_IMPORT_SUFFIX}
                {summary.invalidRows + summary.duplicateRows > 0 && (
                  <span className="text-amber-600 dark:text-amber-400 ml-1.5">
                    {IMPORT_EMPLOYEES_LABELS.SKIPPED_PREFIX}
                    {summary.invalidRows + summary.duplicateRows}
                    {IMPORT_EMPLOYEES_LABELS.SKIPPED_SUFFIX}
                  </span>
                )}
              </span>
            ) : (
              <span>
                {translateEmployees('importModal.beginPrompt', {
                  defaultValue: IMPORT_EMPLOYEES_TITLES.BEGIN_PROMPT,
                })}
              </span>
            )}
          </div>

          <DialogFooter className="mt-0 space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="h-9 text-xs font-semibold"
            >
              {translateEmployees('importModal.cancelButton', {
                defaultValue: IMPORT_EMPLOYEES_BUTTONS.CANCEL,
              })}
            </Button>
            {hasFiles && (
              <Button
                type="button"
                variant="ghost"
                onClick={handleReset}
                className="h-9 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                {IMPORT_EMPLOYEES_BUTTONS.RESET}
              </Button>
            )}
            <Button
              type="button"
              onClick={handleExecuteImport}
              disabled={isImporting || isProcessing || summary.readyRows === 0}
              className="h-9 px-5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-bold rounded-lg shadow-sm shadow-primary/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isImporting ? (
                <>
                  <RefreshCw className="size-3.5 animate-spin" />
                  <span>{IMPORT_EMPLOYEES_BUTTONS.IMPORTING}</span>
                </>
              ) : (
                <>
                  <UploadCloud className="size-3.5" />
                  <span>
                    {summary.readyRows > 0
                      ? IMPORT_EMPLOYEES_BUTTONS.IMPORT_COUNT(summary.readyRows)
                      : translateEmployees('importModal.importEmployees', {
                          defaultValue: IMPORT_EMPLOYEES_BUTTONS.IMPORT_EMPLOYEES,
                        })}
                  </span>
                </>
              )}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ImportEmployeesModal;
