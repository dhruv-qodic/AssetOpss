import React, { useState, useMemo } from 'react';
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
import { DatePicker } from '@/components/ui/date-picker';
import { Select } from '@/components/ui/select';
import { FormLabel, FormHelperText } from '@/components/common/FormField';
import { FormMessage } from '@/components/ui/form-message';
import { AssetDeviceIcon } from '@/components/assets/AssetDeviceIcon';
import { useMaintenanceStore } from '@/store/useMaintenanceStore';
import { useAssetStore } from '@/store/useAssetStore';
import { useEmployeePortalStore } from '@/store/useEmployeePortalStore';
import { useAuthStore } from '@/store/useAuthStore';
import { getAccessToken } from '@/services/apiClient';
import { isMongoObjectId } from '@/services/assetService';
import { useCurrency } from '@/hooks/useCurrency';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { Wrench, Calendar, DollarSign, Plus } from 'lucide-react';
import {
  CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS,
  CREATE_MAINTENANCE_TICKET_PRIORITY_OPTIONS,
  CREATE_MAINTENANCE_TICKET_FALLBACK_ASSETS,
} from '@/components/maintenance/constants/CreateMaintenanceTicketModal.constants';
import type { MaintenancePriority } from '@/types/maintenance';

/**
 * @description: Dialog modal for creating a new maintenance ticket and linking equipment
 * @returns {React.ReactElement} Create maintenance ticket modal dialog JSX
 */
export const CreateMaintenanceTicketModal: React.FC = () => {
  const { t: translateMaintenance } = useTranslation('maintenance');
  const isOpen = useMaintenanceStore((state) => state.isCreateModalOpen);
  const closeCreateModal = useMaintenanceStore((state) => state.closeCreateModal);
  const createTicket = useMaintenanceStore((state) => state.createTicket);
  const createTicketAsync = useMaintenanceStore((state) => state.createTicketAsync);
  const preselectedAssetId = useMaintenanceStore((state) => state.preselectedAssetId);
  const initialTicketData = useMaintenanceStore((state) => state.initialTicketData);
  const tickets = useMaintenanceStore((state) => state.tickets);
  const getActiveTicketByAssetId = useMaintenanceStore((state) => state.getActiveTicketByAssetId);
  const assets = useAssetStore((state) => state.assets);
  const fetchAssets = useAssetStore((state) => state.fetchAssets);
  const { symbol } = useCurrency();

  React.useEffect(() => {
    if (isOpen && useAssetStore.getState().assets.length === 0 && !useAssetStore.getState().isLoading) {
      void fetchAssets();
    }
  }, [isOpen, fetchAssets]);

  /**
   * @description: Check if an asset currently has an open active maintenance ticket
   * @param {string} assetId - Unique identifier of the asset
   * @returns {import('@/types/maintenance').MaintenanceTicket | undefined} Active maintenance ticket if found
   */
  const checkActiveTicket = React.useCallback(
    (assetId: string) => {
      if (!assetId || typeof assetId !== 'string') return undefined;
      return getActiveTicketByAssetId(assetId);
    },
    [getActiveTicketByAssetId],
  );

  // Form State - asset is empty by default unless explicitly preselected
  const [selectedAssetId, setSelectedAssetId] = useState(
    typeof preselectedAssetId === 'string' ? preselectedAssetId : '',
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<string>(
    CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.DEFAULTS.DUE_DATE,
  );
  const [cost, setCost] = useState('');
  const [priority, setPriority] = useState<MaintenancePriority>(
    CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.DEFAULTS.PRIORITY,
  );
  const [errors, setErrors] = useState<{
    assetId?: string;
    title?: string;
    dueDate?: string;
    cost?: string;
  }>({});

  React.useEffect(() => {
    if (isOpen) {
      const rawAssetId = typeof preselectedAssetId === 'string' ? preselectedAssetId.trim() : '';
      const matchedAsset = rawAssetId
        ? assets.find(
            (asset) =>
              asset.id.toLowerCase() === rawAssetId.toLowerCase() ||
              asset.assetId.toLowerCase() === rawAssetId.toLowerCase(),
          )
        : undefined;
      const initialAsset = matchedAsset ? matchedAsset.id : rawAssetId;
      setSelectedAssetId(initialAsset);
      if (initialTicketData) {
        setTitle(initialTicketData.title || '');
        setDescription(initialTicketData.description || '');
        setPriority(
          initialTicketData.priority || CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.DEFAULTS.PRIORITY,
        );
        setCost('');
        setDueDate(CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.DEFAULTS.DUE_DATE);
      }
      if (initialAsset) {
        const active = checkActiveTicket(initialAsset);
        if (active) {
          setErrors({
            assetId: translateMaintenance('createModal.errors.duplicateAsset', {
              defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ERRORS.DUPLICATE_ASSET,
            }),
          });
        } else {
          setErrors({});
        }
      } else {
        setErrors({});
      }
    }
  }, [
    isOpen,
    preselectedAssetId,
    initialTicketData,
    tickets,
    assets,
    checkActiveTicket,
    translateMaintenance,
  ]);

  const assetOptions = useMemo(() => {
    if (assets.length > 0) {
      return assets.map((asset) => {
        const active = checkActiveTicket(asset.id) || checkActiveTicket(asset.assetId);
        return {
          label: `${asset.assetId} - ${asset.name} (${asset.category})`,
          value: asset.id,
          icon: (
            <AssetDeviceIcon
              category={asset.category}
              name={asset.name}
              className="size-4 shrink-0 text-slate-500 dark:text-slate-400"
            />
          ),
          description: active
            ? `Active Ticket: ${active.ticketId} (${active.status})`
            : `${asset.model ? asset.model + ' • ' : ''}${asset.location || ''} • Status: ${asset.status}`,
        };
      });
    }
    return CREATE_MAINTENANCE_TICKET_FALLBACK_ASSETS.map((fallback) => ({
      label: fallback.label,
      value: fallback.value,
      icon: (
        <AssetDeviceIcon
          category={fallback.category}
          name={fallback.name}
          className="size-4 shrink-0 text-slate-500 dark:text-slate-400"
        />
      ),
    }));
  }, [assets, checkActiveTicket]);

  const priorityOptions = useMemo(
    () => [
      {
        label: translateMaintenance('priorities.LowPriority', {
          defaultValue: CREATE_MAINTENANCE_TICKET_PRIORITY_OPTIONS[0].label,
        }),
        value: 'Low',
      },
      {
        label: translateMaintenance('priorities.MediumPriority', {
          defaultValue: CREATE_MAINTENANCE_TICKET_PRIORITY_OPTIONS[1].label,
        }),
        value: 'Medium',
      },
      {
        label: translateMaintenance('priorities.HighPriority', {
          defaultValue: CREATE_MAINTENANCE_TICKET_PRIORITY_OPTIONS[2].label,
        }),
        value: 'High',
      },
      {
        label: translateMaintenance('priorities.CriticalPriority', {
          defaultValue: CREATE_MAINTENANCE_TICKET_PRIORITY_OPTIONS[3].label,
        }),
        value: 'Critical',
      },
    ],
    [translateMaintenance],
  );

  /**
   * @description: Validate maintenance ticket creation form fields
   * @returns {boolean} True if form inputs are valid, otherwise false
   */
  const validateForm = () => {
    const newErrors: {
      assetId?: string;
      title?: string;
      dueDate?: string;
      cost?: string;
    } = {};

    if (!selectedAssetId) {
      newErrors.assetId = translateMaintenance('createModal.errors.assetRequired', {
        defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ERRORS.ASSET_REQUIRED,
      });
    } else {
      const active = checkActiveTicket(selectedAssetId);
      if (active) {
        newErrors.assetId = translateMaintenance('createModal.errors.duplicateAsset', {
          defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ERRORS.DUPLICATE_ASSET,
        });
      }
    }

    if (!title.trim()) {
      newErrors.title = translateMaintenance('createModal.errors.titleRequired', {
        defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ERRORS.TITLE_REQUIRED,
      });
    }

    if (!dueDate.trim()) {
      newErrors.dueDate = translateMaintenance('createModal.errors.dueDateRequired', {
        defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ERRORS.DUE_DATE_REQUIRED,
      });
    }

    if (cost.trim() !== '') {
      const numCost = Number(cost);
      if (isNaN(numCost) || numCost < 0) {
        newErrors.cost = translateMaintenance('createModal.errors.costInvalid', {
          defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ERRORS.COST_INVALID,
        });
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * @description: Reset ticket form fields and close creation modal
   * @returns {void}
   */
  const handleClose = () => {
    setSelectedAssetId(typeof preselectedAssetId === 'string' ? preselectedAssetId : '');
    setTitle('');
    setDescription('');
    setCost('');
    setDueDate(CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.DEFAULTS.DUE_DATE);
    setPriority(CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.DEFAULTS.PRIORITY);
    setErrors({});
    closeCreateModal();
  };

  /**
   * @description: Submit form to generate a new maintenance ticket and update asset status
   * @param {React.SyntheticEvent} event - Form submit event
   * @returns {void}
   */
  const handleSubmit = async (event: React.SyntheticEvent) => {
    event.preventDefault();

    if (!validateForm()) {
      if (selectedAssetId && checkActiveTicket(selectedAssetId)) {
        toast.error(
          translateMaintenance('createModal.errors.duplicateAsset', {
            defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ERRORS.DUPLICATE_ASSET,
          }),
        );
      } else {
        toast.error(
          translateMaintenance('createModal.errors.fillRequired', {
            defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ERRORS.FILL_REQUIRED,
          }),
        );
      }
      return;
    }

    const targetAsset = assets.find(
      (asset) => asset.id === selectedAssetId || asset.assetId === selectedAssetId,
    );
    const linkedReqId = useMaintenanceStore.getState().linkedRequestIdForMaintenance;
    const requests = useEmployeePortalStore.getState().requests;
    const matchingRequestBeforeCreate = requests.find((request) => {
      if (linkedReqId) {
        return request.id === linkedReqId || request.requestId === linkedReqId;
      }
      let isAssetMatch = false;
      if (request.assetId) {
        const cleanReqAssetId = request.assetId.trim().toLowerCase();
        isAssetMatch =
          targetAsset?.id.toLowerCase() === cleanReqAssetId ||
          targetAsset?.assetId.toLowerCase() === cleanReqAssetId;
      } else if (request.assetName && targetAsset?.name) {
        isAssetMatch = targetAsset.name.toLowerCase().includes(request.assetName.toLowerCase());
      }
      const isOpen =
        request.status !== CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.REQUEST_STATUSES.RESOLVED &&
        request.status !== CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.REQUEST_STATUSES.REJECTED &&
        request.status !== CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.REQUEST_STATUSES.COMPLETED;
      return (
        isAssetMatch &&
        isOpen &&
        (request.workflowMode ===
          CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.WORKFLOW_MODES.REPORT_ISSUE ||
          request.type === CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.REQUEST_TYPES.MAINTENANCE)
      );
    });

    const ticketPayload = {
      assetId: selectedAssetId,
      assetDisplayId: targetAsset?.assetId,
      title: title.trim(),
      description: description.trim() || undefined,
      dueDate,
      cost: cost.trim() !== '' ? parseFloat(cost) : undefined,
      priority,
      status: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.DEFAULTS.STATUS,
      previousAssetStatus: targetAsset?.status,
      linkedRequestId: linkedReqId ?? matchingRequestBeforeCreate?.id ?? undefined,
    };

    const newTicket =
      getAccessToken() && isMongoObjectId(selectedAssetId)
        ? await createTicketAsync(ticketPayload)
        : createTicket(ticketPayload);

    if (newTicket) {
      toast.success(
        translateMaintenance('toasts.created', {
          ticketId: newTicket.ticketId,
          defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.TOASTS.CREATED(
            newTicket.ticketId,
          ),
        }),
      );

      const linkedReqId = useMaintenanceStore.getState().linkedRequestIdForMaintenance;
      const requests = useEmployeePortalStore.getState().requests;
      const matchingRequest = requests.find((request) => {
        if (linkedReqId) {
          return request.id === linkedReqId || request.requestId === linkedReqId;
        }
        let isAssetMatch = false;
        if (request.assetId) {
          const cleanReqAssetId = request.assetId.trim().toLowerCase();
          isAssetMatch =
            targetAsset?.id.toLowerCase() === cleanReqAssetId ||
            targetAsset?.assetId.toLowerCase() === cleanReqAssetId;
        } else if (request.assetName && targetAsset?.name) {
          isAssetMatch = targetAsset.name.toLowerCase().includes(request.assetName.toLowerCase());
        }
        const isOpen =
          request.status !== CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.REQUEST_STATUSES.RESOLVED &&
          request.status !== CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.REQUEST_STATUSES.REJECTED &&
          request.status !== CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.REQUEST_STATUSES.COMPLETED;
        return (
          isAssetMatch &&
          isOpen &&
          (request.workflowMode ===
            CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.WORKFLOW_MODES.REPORT_ISSUE ||
            request.type === CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.REQUEST_TYPES.MAINTENANCE)
        );
      });

      if (matchingRequest) {
        const adminUser = useAuthStore.getState().user;
        const adminActor = {
          name: adminUser?.name
            ? `${adminUser.name} (${adminUser.role})`
            : CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ACTOR.FALLBACK_NAME,
          id: adminUser?.id,
        };
        useEmployeePortalStore.getState().markActionTaken(
          matchingRequest.id,
          adminActor,
          translateMaintenance('toasts.actionTakenNote', {
            ticketId: newTicket.ticketId,
            defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.TOASTS.ACTION_TAKEN_NOTE(
              newTicket.ticketId,
            ),
          }),
        );
      }

      setSelectedAssetId('');
      setTitle('');
      setDescription('');
      setCost('');
      setDueDate(CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.DEFAULTS.DUE_DATE);
      setPriority(CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.DEFAULTS.PRIORITY);
      setErrors({});
      closeCreateModal();
    } else {
      const errorMsg = useMaintenanceStore.getState().error;
      toast.error(
        errorMsg ||
          translateMaintenance('toasts.createError', {
            defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.TOASTS.CREATE_ERROR,
          }),
      );
    }
  };

  const { INPUT_IDS, LABELS, PLACEHOLDERS, DEFAULTS } = CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-[540px] max-h-[90vh] overflow-y-auto p-0 gap-0 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl">
        {/* Dialog Header */}
        <DialogHeader className="p-6 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 dark:bg-primary/20 text-primary">
              <Wrench className="size-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white">
                {translateMaintenance('createModal.title', {
                  defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.MODAL.TITLE,
                })}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {translateMaintenance('createModal.description', {
                  defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.MODAL.DESCRIPTION,
                })}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {/* 1. Asset Selection */}
          <div className="space-y-1.5 text-left">
            <FormLabel htmlFor={INPUT_IDS.ASSET_SELECT} required>
              {translateMaintenance('createModal.assetLabel', {
                defaultValue: LABELS.ASSET,
              })}
            </FormLabel>
            <Select
              id={INPUT_IDS.ASSET_SELECT}
              aria-label={translateMaintenance('createModal.assetLabel', {
                defaultValue: LABELS.ASSET,
              })}
              value={selectedAssetId}
              onValueChange={(value) => {
                setSelectedAssetId(value);
                if (!value) {
                  setErrors((previousErrors) => ({
                    ...previousErrors,
                    assetId: translateMaintenance('createModal.errors.assetRequired', {
                      defaultValue: CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ERRORS.ASSET_REQUIRED,
                    }),
                  }));
                } else {
                  const active = checkActiveTicket(value);
                  if (active) {
                    setErrors((previousErrors) => ({
                      ...previousErrors,
                      assetId: translateMaintenance('createModal.errors.duplicateAsset', {
                        defaultValue:
                          CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.ERRORS.DUPLICATE_ASSET,
                      }),
                    }));
                  } else {
                    setErrors((previousErrors) => ({ ...previousErrors, assetId: undefined }));
                  }
                }
              }}
              options={assetOptions}
              placeholder={translateMaintenance('createModal.assetPlaceholder', {
                defaultValue: PLACEHOLDERS.ASSET,
              })}
              searchable
              searchPlaceholder={translateMaintenance('createModal.assetSearchPlaceholder', {
                defaultValue: PLACEHOLDERS.ASSET_SEARCH,
              })}
              emptySearchMessage={translateMaintenance('createModal.assetEmpty', {
                defaultValue: PLACEHOLDERS.ASSET_EMPTY,
              })}
              clearable
              hasError={Boolean(errors.assetId)}
            />
            {errors.assetId ? (
              <FormMessage id={INPUT_IDS.ASSET_ERROR}>{errors.assetId}</FormMessage>
            ) : (
              <FormHelperText>
                {translateMaintenance('createModal.assetHelper', {
                  defaultValue: LABELS.ASSET_HELPER,
                })}
              </FormHelperText>
            )}
          </div>

          {/* 2. Ticket Title */}
          <div className="space-y-1.5 text-left">
            <FormLabel htmlFor={INPUT_IDS.TITLE_INPUT} required>
              {translateMaintenance('createModal.titleLabel', {
                defaultValue: LABELS.TITLE,
              })}
            </FormLabel>
            <Input
              id={INPUT_IDS.TITLE_INPUT}
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                if (errors.title) {
                  setErrors((previousErrors) => ({ ...previousErrors, title: undefined }));
                }
              }}
              placeholder={translateMaintenance('createModal.titlePlaceholder', {
                defaultValue: PLACEHOLDERS.TITLE,
              })}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? INPUT_IDS.TITLE_ERROR : undefined}
              className={
                errors.title
                  ? 'border-red-400 dark:border-red-500 focus-visible:ring-red-400/20'
                  : undefined
              }
            />
            {errors.title && <FormMessage id={INPUT_IDS.TITLE_ERROR}>{errors.title}</FormMessage>}
          </div>

          {/* 3. Description (Optional) */}
          <div className="space-y-1.5 text-left">
            <FormLabel htmlFor={INPUT_IDS.DESCRIPTION_INPUT}>
              {translateMaintenance('createModal.descriptionLabel', {
                defaultValue: LABELS.DESCRIPTION,
              })}
            </FormLabel>
            <textarea
              id={INPUT_IDS.DESCRIPTION_INPUT}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={DEFAULTS.TEXTAREA_ROWS}
              placeholder={translateMaintenance('createModal.descriptionPlaceholder', {
                defaultValue: PLACEHOLDERS.DESCRIPTION,
              })}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-slate-400"
            />
          </div>

          {/* 4. Due Date & Priority Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Due Date */}
            <div className="space-y-1.5 text-left">
              <FormLabel
                htmlFor={INPUT_IDS.DUE_DATE}
                required
                icon={<Calendar className="size-3.5" />}
              >
                {translateMaintenance('createModal.dueDateLabel', {
                  defaultValue: LABELS.DUE_DATE,
                })}
              </FormLabel>
              <DatePicker
                id={INPUT_IDS.DUE_DATE}
                name={CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.DUE_DATE_NAME}
                value={dueDate}
                onChange={(value) => {
                  setDueDate(value);
                  if (errors.dueDate) {
                    setErrors((previousErrors) => ({ ...previousErrors, dueDate: undefined }));
                  }
                }}
                aria-invalid={Boolean(errors.dueDate)}
                aria-describedby={errors.dueDate ? INPUT_IDS.DUE_DATE_ERROR : undefined}
                required
                inputClassName={
                  errors.dueDate
                    ? 'border-red-400 dark:border-red-500 focus-visible:ring-red-400/20'
                    : undefined
                }
              />
              {errors.dueDate && (
                <FormMessage id={INPUT_IDS.DUE_DATE_ERROR}>{errors.dueDate}</FormMessage>
              )}
            </div>

            {/* Priority */}
            <div className="space-y-1.5 text-left">
              <FormLabel htmlFor={INPUT_IDS.PRIORITY_SELECT}>
                {translateMaintenance('createModal.priorityLabel', {
                  defaultValue: LABELS.PRIORITY,
                })}
              </FormLabel>
              <Select
                id={INPUT_IDS.PRIORITY_SELECT}
                aria-label={translateMaintenance('createModal.priorityLabel', {
                  defaultValue: LABELS.PRIORITY,
                })}
                value={priority}
                onValueChange={(value) => setPriority(value as MaintenancePriority)}
                options={priorityOptions}
              />
            </div>
          </div>

          {/* 5. Estimated Cost (Optional) */}
          <div className="space-y-1.5 text-left">
            <FormLabel htmlFor={INPUT_IDS.COST_INPUT} icon={<DollarSign className="size-3.5" />}>
              {translateMaintenance('createModal.costLabel', {
                symbol,
                defaultValue: LABELS.COST(symbol),
              })}
            </FormLabel>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-xs sm:text-sm">
                {symbol}
              </span>
              <Input
                id={INPUT_IDS.COST_INPUT}
                type={CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS.NUMBER_TYPE}
                step={DEFAULTS.COST_STEP}
                min={DEFAULTS.COST_MIN}
                value={cost}
                onChange={(event) => {
                  setCost(event.target.value);
                  if (errors.cost) {
                    setErrors((previousErrors) => ({ ...previousErrors, cost: undefined }));
                  }
                }}
                placeholder={translateMaintenance('createModal.costPlaceholder', {
                  defaultValue: PLACEHOLDERS.COST,
                })}
                aria-invalid={Boolean(errors.cost)}
                aria-describedby={errors.cost ? INPUT_IDS.COST_ERROR : undefined}
                className={cn(
                  'pl-8',
                  errors.cost && 'border-red-400 dark:border-red-500 focus-visible:ring-red-400/20',
                )}
              />
            </div>
            {errors.cost ? (
              <FormMessage id={INPUT_IDS.COST_ERROR}>{errors.cost}</FormMessage>
            ) : (
              <FormHelperText>
                {translateMaintenance('createModal.costHelper', {
                  defaultValue: LABELS.COST_HELPER,
                })}
              </FormHelperText>
            )}
          </div>

          {/* Dialog Footer Actions */}
          <DialogFooter className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="h-10 px-4 text-xs font-medium border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              {translateMaintenance('createModal.cancelButton', {
                defaultValue: LABELS.CANCEL_BUTTON,
              })}
            </Button>
            <Button
              type="submit"
              className="h-10 px-5 text-xs font-semibold bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-sm shadow-primary/20 cursor-pointer flex items-center gap-1.5 active:scale-[0.98]"
            >
              <Plus className="size-4" />
              <span>
                {translateMaintenance('createModal.submitButton', {
                  defaultValue: LABELS.SUBMIT_BUTTON,
                })}
              </span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateMaintenanceTicketModal;
