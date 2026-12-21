import React from 'react';
import { Trash2, Laptop } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import type { EmployeeAssetRequest } from '@/types/employeePortal';
import {
  DELETE_REQUEST_MODAL_TITLES,
  DELETE_REQUEST_MODAL_BUTTONS,
  DELETE_REQUEST_MODAL_LABELS,
  DELETE_REQUEST_MODAL_WORKFLOW_MODES,
  DELETE_REQUEST_MODAL_REQUEST_TYPES,
  DELETE_REQUEST_MODAL_CONFIG,
} from '@/components/employee/constants/DeleteRequestConfirmModal.constants';

/**
 * Props for DeleteRequestConfirmModal component
 * @property {boolean} isOpen - Whether confirmation dialog is open
 * @property {() => void} onClose - Callback invoked to dismiss dialog
 * @property {() => void} onConfirm - Callback invoked to confirm deletion
 * @property {EmployeeAssetRequest | null} request - Request record targeted for deletion
 * @property {boolean} [isDeleting] - Whether deletion operation is currently pending
 */
export interface DeleteRequestConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  request: EmployeeAssetRequest | null;
  isDeleting?: boolean;
}

/**
 * @description: Standard confirmation dialog for employees to delete a submitted asset request or issue report.
 * Built with the reusable ConfirmDialog component to ensure visual and behavioural consistency
 * across the entire application (AssetOps design system).
 * @param {DeleteRequestConfirmModalProps} props - Component properties
 * @returns {JSX.Element | null} Confirmation dialog or null if request is unset
 */
export const DeleteRequestConfirmModal: React.FC<DeleteRequestConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  request,
  isDeleting = false,
}) => {
  if (!request) return null;

  const isIssueReport =
    request.workflowMode === DELETE_REQUEST_MODAL_WORKFLOW_MODES.REPORT_ISSUE ||
    request.type === DELETE_REQUEST_MODAL_REQUEST_TYPES.MAINTENANCE ||
    request.type === DELETE_REQUEST_MODAL_REQUEST_TYPES.DAMAGE_REPORT;

  const itemTypeName = isIssueReport
    ? DELETE_REQUEST_MODAL_LABELS.ISSUE_REPORT
    : DELETE_REQUEST_MODAL_LABELS.ASSET_REQUEST;

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title={DELETE_REQUEST_MODAL_TITLES.TITLE(itemTypeName)}
      description={DELETE_REQUEST_MODAL_TITLES.DESCRIPTION(request.requestId)}
      warningText={DELETE_REQUEST_MODAL_TITLES.WARNING_TEXT(itemTypeName.toLowerCase())}
      cancelLabel={DELETE_REQUEST_MODAL_BUTTONS.CANCEL}
      confirmLabel={
        isDeleting
          ? DELETE_REQUEST_MODAL_BUTTONS.DELETING
          : DELETE_REQUEST_MODAL_BUTTONS.CONFIRM(itemTypeName)
      }
      confirmVariant={DELETE_REQUEST_MODAL_CONFIG.CONFIRM_VARIANT}
      confirmIcon={Trash2}
      isConfirming={isDeleting}
      data-testid={DELETE_REQUEST_MODAL_CONFIG.DATA_TEST_ID}
      cancelTestId={DELETE_REQUEST_MODAL_CONFIG.CANCEL_TEST_ID}
      confirmTestId={DELETE_REQUEST_MODAL_CONFIG.CONFIRM_TEST_ID}
    >
      {/* Target item summary card */}
      <div className="p-3.5 my-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 text-xs text-left space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-mono font-bold text-xs border border-slate-200/80 dark:border-slate-700">
            {request.requestId}
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300">
            {itemTypeName}
          </span>
        </div>

        <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{request.title}</p>

        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
          {request.description}
        </p>

        {request.assetName && (
          <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Laptop className="size-3.5 text-slate-400 shrink-0" />
            <span className="truncate">
              {DELETE_REQUEST_MODAL_LABELS.HARDWARE_PREFIX}
              {request.assetName}
            </span>
          </div>
        )}
      </div>
    </ConfirmDialog>
  );
};

export default DeleteRequestConfirmModal;
