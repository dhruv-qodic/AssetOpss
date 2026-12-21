import React from 'react';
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
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useCurrency } from '@/hooks/useCurrency';
import { useSafeNavigate } from '@/hooks/useSafeNavigate';
import { formatDate } from '@/utils/date';
import { AssetDeviceIcon } from '@/components/assets/AssetDeviceIcon';
import { MaintenanceStatusBadge } from '@/components/maintenance/MaintenanceStatusBadge';
import { MaintenancePriorityBadge } from '@/components/maintenance/MaintenancePriorityBadge';
import { toast } from 'sonner';
import { MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS } from '@/components/maintenance/constants/MaintenanceTicketDetailsModal.constants';
import { getAccessToken } from '@/services/apiClient';
import { isMongoObjectId } from '@/services/assetService';
import {
  Wrench,
  Calendar,
  DollarSign,
  User,
  Clock,
  CheckCircle2,
  RefreshCw,
  Trash2,
  MapPin,
  AlertTriangle,
  Ban,
  Copy,
} from 'lucide-react';

/**
 * @description: Inspection dialog modal displaying comprehensive maintenance ticket diagnostics, linked hardware asset, and repair lifecycle
 * @returns {React.ReactElement | null} Maintenance ticket details modal JSX or null
 */
export const MaintenanceTicketDetailsModal: React.FC = () => {
  const { t: translateMaintenance } = useTranslation('maintenance');
  const isOpen = useMaintenanceStore((state) => state.isDetailsModalOpen);
  const ticket = useMaintenanceStore((state) => state.selectedTicket);
  const closeDetailsModal = useMaintenanceStore((state) => state.closeDetailsModal);
  const openDeleteModal = useMaintenanceStore((state) => state.openDeleteModal);
  const updateTicket = useMaintenanceStore((state) => state.updateTicket);
  const cancelTicket = useMaintenanceStore((state) => state.cancelTicket);
  const updateTicketAsync = useMaintenanceStore((state) => state.updateTicketAsync);
  const cancelTicketAsync = useMaintenanceStore((state) => state.cancelTicketAsync);
  const getDisplayAssetId = useMaintenanceStore((state) => state.getDisplayAssetId);
  const assets = useAssetStore((state) => state.assets);
  const { format } = useCurrency();
  const navigate = useSafeNavigate();

  /**
   * @description: Copy maintenance ticket ID to user clipboard and display feedback toast
   * @param {string} ticketId - Maintenance ticket identifier
   * @returns {Promise<void>}
   */
  const handleCopyTicketId = async (ticketId: string) => {
    try {
      await navigator.clipboard.writeText(ticketId);
      toast.success(
        translateMaintenance('toasts.copied', {
          label: translateMaintenance('detailsModal.ticketIdLabel', {
            defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.COPY.LABEL,
          }),
          defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.COPY.SUCCESS_TOAST(
            MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.COPY.LABEL,
          ),
        }),
      );
    } catch {
      toast.error(
        translateMaintenance('toasts.copyError', {
          defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.COPY.ERROR_TOAST,
        }),
      );
    }
  };

  if (!ticket) return null;

  const matchedAsset = assets.find(
    (asset) => asset.id === ticket.assetId || asset.assetId === ticket.assetId,
  );
  const displayAssetId =
    matchedAsset?.assetId || ticket.assetDisplayId || getDisplayAssetId(ticket);

  const { STATUSES, ROUTES, BULLET_SEPARATOR } = MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS;

  const isOverdue =
    (ticket.status as string) === STATUSES.OVERDUE ||
    (ticket.status !== STATUSES.COMPLETED &&
      ticket.status !== STATUSES.CANCELLED &&
      new Date(ticket.dueDate).getTime() < Date.now());

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeDetailsModal()}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        {/* Modal Header */}
        <DialogHeader className="p-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary">
                <Wrench className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-primary">
                    {ticket.ticketId}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      void handleCopyTicketId(ticket.ticketId);
                    }}
                    title={translateMaintenance('detailsModal.copyButtonTitle', {
                      defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.COPY.BUTTON_TITLE,
                    })}
                    aria-label={translateMaintenance('detailsModal.copyAriaLabel', {
                      defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.COPY.ARIA_LABEL,
                    })}
                    className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <Copy className="size-3" />
                  </button>
                  <MaintenanceStatusBadge status={isOverdue ? STATUSES.OVERDUE : ticket.status} />
                  {ticket.priority && <MaintenancePriorityBadge priority={ticket.priority} />}
                </div>
                <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                  {ticket.title}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {translateMaintenance('detailsModal.description', {
                    defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.MODAL.DESCRIPTION,
                  })}
                </DialogDescription>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Modal Content */}
        <div className="p-6 space-y-5 text-left">
          {/* Linked Asset Card */}
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AssetDeviceIcon
                category={
                  ticket.assetCategory ||
                  MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.LINKED_ASSET.FALLBACK_CATEGORY
                }
                name={ticket.assetName}
              />
              <div>
                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">
                  {translateMaintenance('detailsModal.linkedAsset', {
                    defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.LINKED_ASSET.LABEL,
                  })}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const targetId =
                      displayAssetId || matchedAsset?.assetId || matchedAsset?.id || ticket.assetId;
                    if (targetId) {
                      closeDetailsModal();
                      void navigate(ROUTES.ASSET_DETAILS(targetId));
                    }
                  }}
                  className="text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-primary transition-colors text-left cursor-pointer block"
                >
                  {ticket.assetName}
                </button>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      const targetId =
                        displayAssetId ||
                        matchedAsset?.assetId ||
                        matchedAsset?.id ||
                        ticket.assetId;
                      if (targetId) {
                        closeDetailsModal();
                        void navigate(ROUTES.ASSET_DETAILS(targetId));
                      }
                    }}
                    className="font-mono text-primary hover:underline hover:text-primary/80 transition-colors cursor-pointer"
                  >
                    {displayAssetId}
                  </button>
                  <span>{BULLET_SEPARATOR}</span>
                  <span>{ticket.assetCategory}</span>
                </div>
              </div>
            </div>

            {ticket.assetLocation && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200/60 dark:border-slate-700/60">
                <MapPin className="size-3 text-slate-400" />
                {ticket.assetLocation}
              </span>
            )}
          </div>

          {/* Description */}
          {ticket.description && (
            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                {translateMaintenance('detailsModal.issueDescription', {
                  defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.DESCRIPTION.TITLE,
                })}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50/50 dark:bg-slate-800/30 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800">
                {ticket.description}
              </p>
            </div>
          )}

          {/* Metrics Grid (Due Date, Cost, Technician) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Due Date */}
            <div className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-1">
                <Calendar className="size-3" />
                {translateMaintenance('detailsModal.targetDueDate', {
                  defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.METRICS.DUE_DATE_LABEL,
                })}
              </span>
              <span
                className={`text-sm font-bold block ${
                  isOverdue
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {formatDate(ticket.dueDate)}
              </span>
              {isOverdue && ticket.status !== STATUSES.COMPLETED && (
                <span className="text-[10px] font-semibold text-rose-500 flex items-center gap-1 mt-0.5">
                  <AlertTriangle className="size-3" />
                  {translateMaintenance('detailsModal.pastTargetDate', {
                    defaultValue:
                      MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.METRICS.PAST_TARGET_DATE,
                  })}
                </span>
              )}
            </div>

            {/* Cost */}
            <div className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-1">
                <DollarSign className="size-3" />
                {translateMaintenance('detailsModal.repairCost', {
                  defaultValue:
                    MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.METRICS.REPAIR_COST_LABEL,
                })}
              </span>
              <span className="text-sm font-bold font-mono text-slate-900 dark:text-slate-100 block">
                {ticket.cost != null && ticket.cost > 0
                  ? format(ticket.cost)
                  : translateMaintenance('detailsModal.noCostLogged', {
                      defaultValue:
                        MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.METRICS.NO_COST_LOGGED,
                    })}
              </span>
            </div>

            {/* Technician */}
            <div className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1 mb-1">
                <User className="size-3" />
                {translateMaintenance('detailsModal.assignedDepot', {
                  defaultValue:
                    MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.METRICS.ASSIGNED_DEPOT_LABEL,
                })}
              </span>
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block truncate">
                {ticket.assignedTechnician ||
                  translateMaintenance('detailsModal.unassigned', {
                    defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.METRICS.UNASSIGNED,
                  })}
              </span>
            </div>
          </div>

          {/* Timestamps */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>
              {translateMaintenance('detailsModal.createdPrefix', {
                defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.TIMESTAMPS.CREATED_PREFIX,
              })}
              {formatDate(ticket.createdAt)}
            </span>
            <span>
              {translateMaintenance('detailsModal.updatedPrefix', {
                defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.TIMESTAMPS.UPDATED_PREFIX,
              })}
              {formatDate(ticket.updatedAt)}
            </span>
          </div>
        </div>

        {/* Modal Footer with Actions */}
        <DialogFooter className="p-4 sm:p-5 bg-slate-50/60 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Delete Action Button */}
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              closeDetailsModal();
              openDeleteModal(ticket);
            }}
            className="text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer self-start sm:self-auto gap-1.5 h-9 px-3"
          >
            <Trash2 className="size-3.5" />
            <span>
              {translateMaintenance('detailsModal.deleteButton', {
                defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.ACTIONS.DELETE_BUTTON,
              })}
            </span>
          </Button>

          {/* Status Transitions & Close */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => closeDetailsModal()}
              className="text-xs border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer h-9 px-3.5"
            >
              {translateMaintenance('detailsModal.closeButton', {
                defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.ACTIONS.CLOSE_BUTTON,
              })}
            </Button>

            {ticket.status !== STATUSES.CANCELLED && ticket.status !== STATUSES.COMPLETED && (
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  const success =
                    getAccessToken() && isMongoObjectId(ticket.id)
                      ? await cancelTicketAsync(ticket.id)
                      : cancelTicket(ticket.id);
                  if (success) {
                    toast.success(
                      translateMaintenance('toasts.cancelled', {
                        ticketId: ticket.ticketId,
                        defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.TOASTS.CANCELLED(
                          ticket.ticketId,
                        ),
                      }),
                    );
                  } else {
                    const errorMessage = useMaintenanceStore.getState().error;
                    toast.error(
                      errorMessage ||
                        translateMaintenance('toasts.updateError', {
                          defaultValue:
                            MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.TOASTS.UPDATE_ERROR,
                        }),
                    );
                  }
                  closeDetailsModal();
                }}
                className="text-xs border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer gap-1.5 h-9 px-3.5"
              >
                <Ban className="size-3.5 text-slate-500 dark:text-slate-400" />
                <span>
                  {translateMaintenance('detailsModal.cancelButton', {
                    defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.ACTIONS.CANCEL_BUTTON,
                  })}
                </span>
              </Button>
            )}

            {ticket.status !== STATUSES.IN_PROGRESS &&
              ticket.status !== STATUSES.COMPLETED &&
              ticket.status !== STATUSES.CANCELLED && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={async () => {
                    const success =
                      getAccessToken() && isMongoObjectId(ticket.id)
                        ? await updateTicketAsync(ticket.id, { status: STATUSES.IN_PROGRESS })
                        : updateTicket(ticket.id, { status: STATUSES.IN_PROGRESS });
                    if (success) {
                      toast.success(
                        translateMaintenance('toasts.statusUpdated', {
                          ticketId: ticket.ticketId,
                          status: translateMaintenance('statuses.IN_PROGRESS', {
                            defaultValue: STATUSES.IN_PROGRESS,
                          }),
                          defaultValue:
                            MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.TOASTS.STATUS_UPDATED(
                              ticket.ticketId,
                              STATUSES.IN_PROGRESS,
                            ),
                        }),
                      );
                    } else {
                      const errorMessage = useMaintenanceStore.getState().error;
                      toast.error(
                        errorMessage ||
                          translateMaintenance('toasts.updateError', {
                            defaultValue:
                              MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.TOASTS.UPDATE_ERROR,
                          }),
                      );
                    }
                    closeDetailsModal();
                  }}
                  className="text-xs border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer gap-1.5 h-9 px-3.5"
                >
                  <RefreshCw className="size-3.5" />
                  <span>
                    {translateMaintenance('detailsModal.markInProgress', {
                      defaultValue:
                        MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.ACTIONS.MARK_IN_PROGRESS,
                    })}
                  </span>
                </Button>
              )}

            {ticket.status !== STATUSES.COMPLETED && ticket.status !== STATUSES.CANCELLED && (
              <Button
                type="button"
                onClick={async () => {
                  const success =
                    getAccessToken() && isMongoObjectId(ticket.id)
                      ? await updateTicketAsync(ticket.id, { status: STATUSES.COMPLETED })
                      : updateTicket(ticket.id, { status: STATUSES.COMPLETED });
                  if (success) {
                    toast.success(
                      translateMaintenance('toasts.statusUpdated', {
                        ticketId: ticket.ticketId,
                        status: translateMaintenance('statuses.COMPLETED', {
                          defaultValue: STATUSES.COMPLETED,
                        }),
                        defaultValue:
                          MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.TOASTS.STATUS_UPDATED(
                            ticket.ticketId,
                            STATUSES.COMPLETED,
                          ),
                      }),
                    );
                  } else {
                    const errorMessage = useMaintenanceStore.getState().error;
                    toast.error(
                      errorMessage ||
                        translateMaintenance('toasts.updateError', {
                          defaultValue:
                            MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.TOASTS.UPDATE_ERROR,
                        }),
                    );
                  }
                  closeDetailsModal();
                }}
                className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer gap-1.5 h-9 px-3.5 shadow-xs"
              >
                <CheckCircle2 className="size-3.5" />
                <span>
                  {translateMaintenance('detailsModal.markCompleted', {
                    defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.ACTIONS.MARK_COMPLETED,
                  })}
                </span>
              </Button>
            )}

            {(ticket.status === STATUSES.COMPLETED || ticket.status === STATUSES.CANCELLED) && (
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  const success =
                    getAccessToken() && isMongoObjectId(ticket.id)
                      ? await updateTicketAsync(ticket.id, { status: STATUSES.OPEN })
                      : updateTicket(ticket.id, { status: STATUSES.OPEN });
                  if (success) {
                    toast.success(
                      translateMaintenance('toasts.reopened', {
                        ticketId: ticket.ticketId,
                        defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.TOASTS.REOPENED(
                          ticket.ticketId,
                        ),
                      }),
                    );
                  } else {
                    const errorMessage = useMaintenanceStore.getState().error;
                    toast.error(
                      errorMessage ||
                        translateMaintenance('toasts.updateError', {
                          defaultValue:
                            MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.TOASTS.UPDATE_ERROR,
                        }),
                    );
                  }
                  closeDetailsModal();
                }}
                className="text-xs border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 cursor-pointer gap-1.5 h-9 px-3.5"
              >
                <Clock className="size-3.5" />
                <span>
                  {translateMaintenance('detailsModal.reopenButton', {
                    defaultValue: MAINTENANCE_TICKET_DETAILS_MODAL_CONSTANTS.ACTIONS.REOPEN_BUTTON,
                  })}
                </span>
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MaintenanceTicketDetailsModal;
