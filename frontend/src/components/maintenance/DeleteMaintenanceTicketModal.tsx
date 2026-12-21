import React from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS } from '@/components/maintenance/constants/DeleteMaintenanceTicketModal.constants';
import { getAccessToken } from '@/services/apiClient';
import { isMongoObjectId } from '@/services/assetService';
import { MaintenanceStatusBadge } from '@/components/maintenance/MaintenanceStatusBadge';
import { MaintenancePriorityBadge } from '@/components/maintenance/MaintenancePriorityBadge';
import { AssetDeviceIcon } from '@/components/assets/AssetDeviceIcon';

/**
 * @description: Standard confirmation dialog for deleting a maintenance ticket.
 * Built with the reusable ConfirmDialog component to ensure visual and behavioural consistency
 * across the entire application (AssetOps design system).
 * @returns {React.ReactElement | null} Delete ticket confirmation dialog JSX or null
 */
export const DeleteMaintenanceTicketModal: React.FC = () => {
  const { t: translateMaintenance } = useTranslation('maintenance');
  const isDeleteModalOpen = useMaintenanceStore((state) => state.isDeleteModalOpen);
  const ticketToDelete = useMaintenanceStore((state) => state.ticketToDelete);
  const closeDeleteModal = useMaintenanceStore((state) => state.closeDeleteModal);
  const deleteTicket = useMaintenanceStore((state) => state.deleteTicket);
  const deleteTicketAsync = useMaintenanceStore((state) => state.deleteTicketAsync);

  if (!ticketToDelete) return null;

  const isActiveTicket =
    ticketToDelete.status === DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.STATUSES.OPEN ||
    ticketToDelete.status === DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.STATUSES.IN_PROGRESS;

  /**
   * @description: Confirm deletion of selected maintenance ticket and display status toast
   * @returns {void}
   */
  const handleConfirm = async () => {
    const success =
      getAccessToken() && isMongoObjectId(ticketToDelete.id)
        ? await deleteTicketAsync(ticketToDelete.id)
        : deleteTicket(ticketToDelete.id);
    if (success) {
      toast.success(
        translateMaintenance('toasts.deleted', {
          ticketId: ticketToDelete.ticketId,
          defaultValue: DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.TOASTS.DELETED(
            ticketToDelete.ticketId,
          ),
        }),
      );
    } else {
      const errorMessage = useMaintenanceStore.getState().error;
      toast.error(
        errorMessage ||
          translateMaintenance('toasts.deleteError', {
            defaultValue: DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.TOASTS.DELETE_ERROR,
          }),
      );
    }
    closeDeleteModal();
  };

  return (
    <ConfirmDialog
      isOpen={isDeleteModalOpen}
      onClose={closeDeleteModal}
      onConfirm={handleConfirm}
      title={translateMaintenance('deleteModal.title', {
        defaultValue: DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.TITLE,
      })}
      description={translateMaintenance('deleteModal.description', {
        defaultValue: DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.DESCRIPTION,
      })}
      warningText={
        isActiveTicket
          ? translateMaintenance('deleteModal.activeWarning', {
              defaultValue: DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ACTIVE_WARNING,
            })
          : undefined
      }
      cancelLabel={translateMaintenance('deleteModal.cancelButton', {
        defaultValue: DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.CANCEL_BUTTON,
      })}
      confirmLabel={translateMaintenance('deleteModal.confirmButton', {
        defaultValue: DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.CONFIRM_BUTTON,
      })}
      confirmVariant={DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.CONFIRM_VARIANT}
      confirmIcon={Trash2}
      data-testid={DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.TEST_IDS.MODAL}
      cancelTestId={DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.TEST_IDS.CANCEL_BUTTON}
      confirmTestId={DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.TEST_IDS.CONFIRM_BUTTON}
    >
      {/* Target ticket summary card */}
      <div className="p-3.5 my-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 text-xs text-left space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono font-bold text-primary">{ticketToDelete.ticketId}</span>
          <div className="flex items-center gap-1.5">
            <MaintenanceStatusBadge status={ticketToDelete.status} />
            {ticketToDelete.priority && (
              <MaintenancePriorityBadge priority={ticketToDelete.priority} />
            )}
          </div>
        </div>

        <p className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
          {ticketToDelete.title}
        </p>

        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
          <AssetDeviceIcon
            category={
              ticketToDelete.assetCategory ||
              DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.FALLBACK_CATEGORY
            }
            name={ticketToDelete.assetName}
            className="size-4"
          />
          <span className="font-medium text-slate-700 dark:text-slate-300">
            {ticketToDelete.assetName}
          </span>
          {ticketToDelete.assetDisplayId && (
            <>
              <span>{DELETE_MAINTENANCE_TICKET_MODAL_CONSTANTS.BULLET_SEPARATOR}</span>
              <span className="font-mono">{ticketToDelete.assetDisplayId}</span>
            </>
          )}
        </div>
      </div>
    </ConfirmDialog>
  );
};

export default DeleteMaintenanceTicketModal;
