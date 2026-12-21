import React from 'react';
import { useTranslation } from 'react-i18next';
import { createPortal } from 'react-dom';
import { MoreHorizontal, Eye, RefreshCw, CheckCircle2, Clock, Trash2, Ban } from 'lucide-react';
import type { MaintenanceTicket } from '@/types/maintenance';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { useDropdownPosition } from '@/hooks/useDropdownPosition';
import { toast } from 'sonner';
import { MAINTENANCE_ROW_ACTIONS_CONSTANTS } from '@/components/maintenance/constants/MaintenanceRowActions.constants';
import { getAccessToken } from '@/services/apiClient';
import { isMongoObjectId } from '@/services/assetService';
import { cn } from '@/lib/utils';

/**
 * Props interface for MaintenanceRowActions component
 * @property {MaintenanceTicket} ticket - Maintenance ticket record associated with table row
 */
export interface MaintenanceRowActionsProps {
  ticket: MaintenanceTicket;
}

/**
 * @description: Action dropdown menu for maintenance tickets supporting status changes, cancellations, and deletions
 * @param {MaintenanceRowActionsProps} props - Component properties with ticket object
 * @returns {React.ReactElement} Maintenance row actions dropdown menu JSX
 */
export const MaintenanceRowActions: React.FC<MaintenanceRowActionsProps> = ({ ticket }) => {
  const { t: translateMaintenance } = useTranslation('maintenance');
  const {
    ref: triggerRef,
    menuRef,
    isOpen,
    positionStyle,
    toggleDropdown,
    closeDropdown,
    handleMenuKeyDown,
  } = useDropdownPosition({
    dropdownHeight: MAINTENANCE_ROW_ACTIONS_CONSTANTS.CONFIG.DROPDOWN_HEIGHT,
    portal: true,
  });

  const openDetailsModal = useMaintenanceStore((state) => state.openDetailsModal);
  const openDeleteModal = useMaintenanceStore((state) => state.openDeleteModal);
  const updateTicket = useMaintenanceStore((state) => state.updateTicket);
  const cancelTicket = useMaintenanceStore((state) => state.cancelTicket);
  const updateTicketAsync = useMaintenanceStore((state) => state.updateTicketAsync);
  const cancelTicketAsync = useMaintenanceStore((state) => state.cancelTicketAsync);

  /**
   * @description: Open details modal for current ticket
   * @returns {void}
   */
  const handleView = () => {
    closeDropdown();
    openDetailsModal(ticket);
  };

  /**
   * @description: Transition maintenance ticket status (In Progress, Completed, Open)
   * @param {MaintenanceTicket['status']} status - Target maintenance ticket status
   * @returns {void}
   */
  const handleUpdateStatus = async (status: MaintenanceTicket['status']) => {
    closeDropdown();
    const success =
      getAccessToken() && isMongoObjectId(ticket.id)
        ? await updateTicketAsync(ticket.id, { status })
        : updateTicket(ticket.id, { status });
    if (success) {
      if (status === MAINTENANCE_ROW_ACTIONS_CONSTANTS.STATUSES.OPEN) {
        toast.success(
          translateMaintenance('toasts.reopened', {
            ticketId: ticket.ticketId,
            defaultValue: MAINTENANCE_ROW_ACTIONS_CONSTANTS.TOASTS.REOPENED(ticket.ticketId),
          }),
        );
      } else {
        const translatedStatus = translateMaintenance(
          `statuses.${status === 'In Progress' ? 'IN_PROGRESS' : status.toUpperCase()}`,
          { defaultValue: status },
        );
        toast.success(
          translateMaintenance('toasts.statusUpdated', {
            ticketId: ticket.ticketId,
            status: translatedStatus,
            defaultValue: MAINTENANCE_ROW_ACTIONS_CONSTANTS.TOASTS.STATUS_UPDATED(
              ticket.ticketId,
              status,
            ),
          }),
        );
      }
    } else {
      const errorMessage = useMaintenanceStore.getState().error;
      toast.error(
        errorMessage ||
          translateMaintenance('toasts.updateError', {
            defaultValue: MAINTENANCE_ROW_ACTIONS_CONSTANTS.TOASTS.UPDATE_ERROR,
          }),
      );
    }
  };

  /**
   * @description: Cancel active maintenance ticket and restore asset status
   * @returns {void}
   */
  const handleCancel = async () => {
    closeDropdown();
    const success =
      getAccessToken() && isMongoObjectId(ticket.id)
        ? await cancelTicketAsync(ticket.id)
        : cancelTicket(ticket.id);
    if (success) {
      toast.success(
        translateMaintenance('toasts.cancelled', {
          ticketId: ticket.ticketId,
          defaultValue: MAINTENANCE_ROW_ACTIONS_CONSTANTS.TOASTS.CANCELLED(ticket.ticketId),
        }),
      );
    } else {
      const errorMessage = useMaintenanceStore.getState().error;
      toast.error(
        errorMessage ||
          translateMaintenance('toasts.updateError', {
            defaultValue: MAINTENANCE_ROW_ACTIONS_CONSTANTS.TOASTS.UPDATE_ERROR,
          }),
      );
    }
  };

  /**
   * @description: Open deletion modal for current maintenance ticket
   * @returns {void}
   */
  const handleDelete = () => {
    closeDropdown();
    openDeleteModal(ticket);
  };

  const menuId = `${MAINTENANCE_ROW_ACTIONS_CONSTANTS.MENU_ID_PREFIX}${ticket.id}`;
  const { STATUSES, ACTIONS } = MAINTENANCE_ROW_ACTIONS_CONSTANTS;

  return (
    <div className="relative inline-block text-right" ref={triggerRef}>
      <button
        type="button"
        onClick={toggleDropdown}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        aria-label={MAINTENANCE_ROW_ACTIONS_CONSTANTS.ARIA.BUTTON(ticket.ticketId)}
        className={cn(
          'p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
          isOpen && 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200',
        )}
      >
        <MoreHorizontal className="size-4" />
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-label={MAINTENANCE_ROW_ACTIONS_CONSTANTS.ARIA.MENU(ticket.ticketId)}
            onKeyDown={handleMenuKeyDown}
            style={positionStyle}
            className="fixed w-48 max-h-[calc(100vh-24px)] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl py-1 z-50 animate-in fade-in zoom-in-95 duration-150 text-left"
          >
            {/* 1. View Details */}
            <button
              type="button"
              role="menuitem"
              onClick={handleView}
              className="w-full px-3 py-2 text-xs flex items-center gap-2.5 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Eye className="size-3.5 text-slate-400 shrink-0" />
              <span>
                {translateMaintenance('actions.viewDetails', {
                  defaultValue: ACTIONS.VIEW_DETAILS,
                })}
              </span>
            </button>

            <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />

            {/* 2. Status Transitions */}
            {ticket.status !== STATUSES.IN_PROGRESS &&
              ticket.status !== STATUSES.COMPLETED &&
              ticket.status !== STATUSES.CANCELLED && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleUpdateStatus(STATUSES.IN_PROGRESS)}
                  className="w-full px-3 py-2 text-xs flex items-center gap-2.5 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 transition-colors cursor-pointer"
                >
                  <RefreshCw className="size-3.5 shrink-0" />
                  <span>
                    {translateMaintenance('actions.markInProgress', {
                      defaultValue: ACTIONS.MARK_IN_PROGRESS,
                    })}
                  </span>
                </button>
              )}

            {ticket.status !== STATUSES.COMPLETED && ticket.status !== STATUSES.CANCELLED && (
              <button
                type="button"
                role="menuitem"
                onClick={() => handleUpdateStatus(STATUSES.COMPLETED)}
                className="w-full px-3 py-2 text-xs flex items-center gap-2.5 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span>
                  {translateMaintenance('actions.markCompleted', {
                    defaultValue: ACTIONS.MARK_COMPLETED,
                  })}
                </span>
              </button>
            )}

            {ticket.status !== STATUSES.CANCELLED && ticket.status !== STATUSES.COMPLETED && (
              <button
                type="button"
                role="menuitem"
                onClick={handleCancel}
                className="w-full px-3 py-2 text-xs flex items-center gap-2.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Ban className="size-3.5 shrink-0 text-slate-500 dark:text-slate-400" />
                <span>
                  {translateMaintenance('actions.cancelTicket', {
                    defaultValue: ACTIONS.CANCEL_TICKET,
                  })}
                </span>
              </button>
            )}

            {(ticket.status === STATUSES.COMPLETED || ticket.status === STATUSES.CANCELLED) && (
              <button
                type="button"
                role="menuitem"
                onClick={() => handleUpdateStatus(STATUSES.OPEN)}
                className="w-full px-3 py-2 text-xs flex items-center gap-2.5 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors cursor-pointer"
              >
                <Clock className="size-3.5 shrink-0" />
                <span>
                  {translateMaintenance('actions.reopenTicket', {
                    defaultValue: ACTIONS.REOPEN_TICKET,
                  })}
                </span>
              </button>
            )}

            <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />

            {/* 3. Delete */}
            <button
              type="button"
              role="menuitem"
              onClick={handleDelete}
              className="w-full px-3 py-2 text-xs flex items-center gap-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="size-3.5 shrink-0" />
              <span>
                {translateMaintenance('actions.deleteTicket', {
                  defaultValue: ACTIONS.DELETE_TICKET,
                })}
              </span>
            </button>
          </div>,
          document.body,
        )}
    </div>
  );
};

export default MaintenanceRowActions;
