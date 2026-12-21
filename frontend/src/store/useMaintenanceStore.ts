import { create } from 'zustand';
import type {
  MaintenanceTicket,
  CreateMaintenanceTicketInput,
  UpdateMaintenanceTicketInput,
  MaintenanceSummaryCounts,
  InitialTicketData,
} from '@/types/maintenance';
import {
  createMaintenanceTicketSchema,
  updateMaintenanceTicketSchema,
} from '@/schemas/maintenance.schema';
import { generateTicketId, generateInternalTicketId, isTicketOverdue } from '@/utils/maintenance';
import { useAssetStore } from './useAssetStore';
import { Asset } from '@/types/asset';
import { STORE_CONSTANTS } from '@/store/constants/useStoreConstant';
import { extractApiErrorMessage, getAccessToken } from '@/services/apiClient';
import { isMongoObjectId } from '@/services/assetService';
import {
  createTicketApi,
  deleteTicketApi,
  fetchAllTicketsApi,
  updateTicketApi,
  type ListTicketsQueryParams,
} from '@/services/maintenanceService';

const LEGACY_MAINTENANCE_STORAGE_KEYS = [
  STORE_CONSTANTS.MAINTENANCE.STORAGE_KEY,
  'assetops_maintenance_tickets',
  'maintenance_tickets',
];

function clearLegacyMaintenanceLocalStorage(): void {
  if (typeof window === 'undefined') return;
  for (const key of LEGACY_MAINTENANCE_STORAGE_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  }
}

clearLegacyMaintenanceLocalStorage();

interface AssetStoreQuery {
  getAssetById: (id: string) => Asset | undefined;
  assets: Asset[];
}

const getAssetStore = (): AssetStoreQuery => useAssetStore.getState();

export interface MaintenanceStoreState {
  tickets: MaintenanceTicket[];
  isLoading: boolean;
  error: string | null;

  // Modals UI state
  isCreateModalOpen: boolean;
  isDetailsModalOpen: boolean;
  isDeleteModalOpen: boolean;
  selectedTicket: MaintenanceTicket | null;
  ticketToDelete: MaintenanceTicket | null;
  preselectedAssetId: string | null;
  initialTicketData: InitialTicketData | null;
  linkedRequestIdForMaintenance: string | null;

  // Modal actions
  openCreateModal: (assetId?: string, initialData?: InitialTicketData) => void;
  closeCreateModal: () => void;
  openDetailsModal: (ticket: MaintenanceTicket) => void;
  closeDetailsModal: () => void;
  openDeleteModal: (ticket: MaintenanceTicket) => void;
  closeDeleteModal: () => void;
  setSelectedTicket: (ticket: MaintenanceTicket | null) => void;
  setTicketToDelete: (ticket: MaintenanceTicket | null) => void;

  // State actions
  setIsLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
  resetTickets: () => void;
  fetchTickets: (params?: Omit<ListTicketsQueryParams, 'page' | 'limit'>) => Promise<MaintenanceTicket[]>;
  reloadTickets: () => Promise<void>;

  // API-backed async CRUD Operations
  createTicketAsync: (input: CreateMaintenanceTicketInput) => Promise<MaintenanceTicket | null>;
  updateTicketAsync: (id: string, updates: UpdateMaintenanceTicketInput) => Promise<boolean>;
  cancelTicketAsync: (id: string) => Promise<boolean>;
  deleteTicketAsync: (id: string) => Promise<boolean>;

  // In-memory CRUD Operations
  createTicket: (input: CreateMaintenanceTicketInput) => MaintenanceTicket | null;
  addTicket: (input: CreateMaintenanceTicketInput) => MaintenanceTicket | null;
  updateTicket: (id: string, updates: UpdateMaintenanceTicketInput) => boolean;
  cancelTicket: (id: string) => boolean;
  deleteTicket: (id: string) => boolean;

  // Query and Integration Helpers
  getTicketById: (id: string) => MaintenanceTicket | undefined;
  getTicketsByAssetId: (assetId: string) => MaintenanceTicket[];
  getActiveTicketByAssetId: (assetId: string) => MaintenanceTicket | undefined;
  getAllTickets: () => MaintenanceTicket[];
  getStats: () => MaintenanceSummaryCounts;
  getAssetForTicket: (ticketIdOrTicket: string | MaintenanceTicket) => Asset | undefined;
  getDisplayAssetId: (ticket: MaintenanceTicket) => string;
}

/**
 * @description: In-memory Zustand store managing hardware maintenance tickets via backend REST APIs (no localStorage persistence)
 */
export const useMaintenanceStore = create<MaintenanceStoreState>()((set, get) => ({
      tickets: [],
      isLoading: false,
      error: null as string | null,

      isCreateModalOpen: false,
      isDetailsModalOpen: false,
      isDeleteModalOpen: false,
      selectedTicket: null as MaintenanceTicket | null,
      ticketToDelete: null as MaintenanceTicket | null,
      preselectedAssetId: null as string | null,
      initialTicketData: null as InitialTicketData | null,
      linkedRequestIdForMaintenance: null as string | null,

      // Modal Actions
      openCreateModal: (assetId?: string, initialData?: InitialTicketData) =>
        set({
          isCreateModalOpen: true,
          preselectedAssetId: typeof assetId === 'string' ? assetId : null,
          initialTicketData: initialData ?? null,
          linkedRequestIdForMaintenance: initialData?.linkedRequestId ?? null,
        }),
      closeCreateModal: () =>
        set({
          isCreateModalOpen: false,
          preselectedAssetId: null,
          initialTicketData: null,
          linkedRequestIdForMaintenance: null,
        }),
      openDetailsModal: (ticket: MaintenanceTicket) =>
        set({ selectedTicket: ticket, isDetailsModalOpen: true }),
      closeDetailsModal: () => set({ isDetailsModalOpen: false, selectedTicket: null }),
      openDeleteModal: (ticket: MaintenanceTicket) =>
        set({ ticketToDelete: ticket, isDeleteModalOpen: true }),
      closeDeleteModal: () => set({ isDeleteModalOpen: false, ticketToDelete: null }),
      setSelectedTicket: (ticket: MaintenanceTicket | null) => set({ selectedTicket: ticket }),
      setTicketToDelete: (ticket: MaintenanceTicket | null) => set({ ticketToDelete: ticket }),

      // State Actions
      setIsLoading: (isLoading: boolean) => set({ isLoading }),
      setError: (error: string | null) => set({ error }),
      resetTickets: () =>
        set({
          tickets: [],
          error: null,
          isCreateModalOpen: false,
          isDetailsModalOpen: false,
          isDeleteModalOpen: false,
          selectedTicket: null,
          ticketToDelete: null,
          preselectedAssetId: null,
          initialTicketData: null,
          linkedRequestIdForMaintenance: null,
        }),

      fetchTickets: async (params) => {
        if (!getAccessToken()) {
          return get().tickets;
        }
        set({ isLoading: true, error: null });
        try {
          const tickets = await fetchAllTicketsApi(params);
          set({ tickets, isLoading: false, error: null });
          return tickets;
        } catch (err) {
          const message = extractApiErrorMessage(err, 'Failed to load maintenance tickets.');
          set({ isLoading: false, error: message });
          return get().tickets;
        }
      },

      reloadTickets: async () => {
        await get().fetchTickets();
      },

      createTicketAsync: async (input) => {
        if (!getAccessToken() || !isMongoObjectId(input.assetId)) {
          return get().createTicket(input);
        }

        const validation = createMaintenanceTicketSchema.safeParse(input);
        if (!validation.success) {
          const errorMessage = validation.error.issues
            .map((issue) => issue.message)
            .join(STORE_CONSTANTS.MAINTENANCE.ERRORS.ISSUE_SEPARATOR);
          set({ error: errorMessage });
          return null;
        }

        set({ isLoading: true, error: null });
        try {
          const created = await createTicketApi(input);
          set((state) => ({
            tickets: [created, ...state.tickets],
            isLoading: false,
            error: null,
          }));
          void useAssetStore.getState().fetchAssets();
          return created;
        } catch (err) {
          const message = extractApiErrorMessage(err, 'Failed to create maintenance ticket.');
          set({ isLoading: false, error: message });
          return null;
        }
      },

      updateTicketAsync: async (id, updates) => {
        if (!getAccessToken() || !isMongoObjectId(id)) {
          return get().updateTicket(id, updates);
        }

        const validation = updateMaintenanceTicketSchema.safeParse(updates);
        if (!validation.success) {
          const errorMessage = validation.error.issues
            .map((issue) => issue.message)
            .join(STORE_CONSTANTS.MAINTENANCE.ERRORS.ISSUE_SEPARATOR);
          set({ error: errorMessage });
          return false;
        }

        set({ error: null });
        try {
          const updated = await updateTicketApi(id, updates);
          set((state) => ({
            tickets: state.tickets.map((t) => (t.id === updated.id ? updated : t)),
            selectedTicket:
              state.selectedTicket?.id === updated.id ? updated : state.selectedTicket,
            error: null,
          }));
          void useAssetStore.getState().fetchAssets();
          return true;
        } catch (err) {
          const message = extractApiErrorMessage(err, 'Failed to update maintenance ticket.');
          set({ error: message });
          return false;
        }
      },

      cancelTicketAsync: async (id) => {
        return get().updateTicketAsync(id, {
          status: STORE_CONSTANTS.MAINTENANCE.STATUSES.CANCELLED,
        });
      },

      deleteTicketAsync: async (id) => {
        if (!getAccessToken() || !isMongoObjectId(id)) {
          return get().deleteTicket(id);
        }

        set({ error: null });
        try {
          await deleteTicketApi(id);
          set((state) => ({
            tickets: state.tickets.filter((t) => t.id !== id && t.ticketId !== id),
            selectedTicket:
              state.selectedTicket &&
              (state.selectedTicket.id === id || state.selectedTicket.ticketId === id)
                ? null
                : state.selectedTicket,
            ticketToDelete:
              state.ticketToDelete &&
              (state.ticketToDelete.id === id || state.ticketToDelete.ticketId === id)
                ? null
                : state.ticketToDelete,
            error: null,
          }));
          void useAssetStore.getState().fetchAssets();
          return true;
        } catch (err) {
          const message = extractApiErrorMessage(err, 'Failed to delete maintenance ticket.');
          set({ error: message });
          return false;
        }
      },

      // CRUD Operations
      createTicket: (input: CreateMaintenanceTicketInput): MaintenanceTicket | null => {
        const { SHARED, MAINTENANCE } = STORE_CONSTANTS;
        // 1. Validate input data using Zod schema
        const validation = createMaintenanceTicketSchema.safeParse(input);
        if (!validation.success) {
          const errorMessage = validation.error.issues
            .map((issue) => issue.message)
            .join(MAINTENANCE.ERRORS.ISSUE_SEPARATOR);
          set({ error: errorMessage });
          return null;
        }

        const validData = validation.data;
        const currentTickets = get().tickets;

        // 2. Integrate with Asset Store: reference asset by ID
        const assetState = getAssetStore();
        const asset: Asset | undefined =
          assetState.getAssetById(validData.assetId) ||
          assetState.assets.find(
            (assetItem: Asset) =>
              assetItem.id === validData.assetId || assetItem.assetId === validData.assetId,
          );

        // Prevent duplicate active maintenance tickets for the exact same asset
        const existingActiveTicket = get().getActiveTicketByAssetId(validData.assetId);
        if (
          existingActiveTicket &&
          validData.status !== MAINTENANCE.STATUSES.CANCELLED &&
          validData.status !== MAINTENANCE.STATUSES.COMPLETED
        ) {
          set({ error: MAINTENANCE.ERRORS.DUPLICATE_ACTIVE_TICKET });
          return null;
        }

        // 3. Store asset's current status before maintenance
        const previousAssetStatus =
          validData.previousAssetStatus ?? asset?.status ?? SHARED.ASSET_STATUS.AVAILABLE;

        // 4. Generate unique ticket IDs
        const ticketId = generateTicketId(currentTickets);
        const internalId = generateInternalTicketId();
        const now = new Date().toISOString();

        const newTicket: MaintenanceTicket = {
          id: internalId,
          ticketId,
          assetId: asset ? asset.id : validData.assetId,
          title: validData.title,
          description: validData.description,
          dueDate: validData.dueDate,
          cost: validData.cost,
          status: validData.status,
          priority: validData.priority ?? MAINTENANCE.DEFAULT_PRIORITY,
          assignedTechnician: validData.assignedTechnician,
          previousAssetStatus,
          createdAt: now,
          updatedAt: now,
          // Referenced asset details for display convenience
          assetName: validData.assetName ?? asset?.name,
          assetCategory: validData.assetCategory ?? asset?.category,
          assetLocation: validData.assetLocation ?? asset?.location,
          assetDisplayId: asset?.assetId ?? validData.assetDisplayId,
          linkedRequestId:
            validData.linkedRequestId ?? get().linkedRequestIdForMaintenance ?? undefined,
        };

        set((state) => ({
          tickets: [newTicket, ...state.tickets],
          error: null,
        }));

        // Once the ticket is created, update asset status to Maintenance across all projects
        if (
          asset &&
          validData.status !== MAINTENANCE.STATUSES.CANCELLED &&
          validData.status !== MAINTENANCE.STATUSES.COMPLETED
        ) {
          useAssetStore
            .getState()
            .updateAsset(asset.id, { status: SHARED.ASSET_STATUS.MAINTENANCE });
        }

        return newTicket;
      },

      addTicket: (input: CreateMaintenanceTicketInput): MaintenanceTicket | null =>
        get().createTicket(input),

      updateTicket: (id: string, updates: UpdateMaintenanceTicketInput): boolean => {
        const { SHARED, MAINTENANCE } = STORE_CONSTANTS;
        const currentTicket = get().tickets.find(
          (ticket) => ticket.id === id || ticket.ticketId === id,
        );
        if (!currentTicket) {
          set({ error: `${MAINTENANCE.ERRORS.TICKET_NOT_FOUND_PREFIX}${id}` });
          return false;
        }

        // Validate updates using Zod schema
        const validation = updateMaintenanceTicketSchema.safeParse(updates);
        if (!validation.success) {
          const errorMessage = validation.error.issues
            .map((issue) => issue.message)
            .join(MAINTENANCE.ERRORS.ISSUE_SEPARATOR);
          set({ error: errorMessage });
          return false;
        }

        const validUpdates = validation.data;
        const now = new Date().toISOString();

        // If asset ID changed, resolve new referenced asset
        let resolvedAssetInfo = {};
        if (validUpdates.assetId && validUpdates.assetId !== currentTicket.assetId) {
          const assetState = getAssetStore();
          const asset: Asset | undefined =
            assetState.getAssetById(validUpdates.assetId) ||
            assetState.assets.find(
              (assetItem: Asset) =>
                assetItem.id === validUpdates.assetId || assetItem.assetId === validUpdates.assetId,
            );
          if (asset) {
            resolvedAssetInfo = {
              assetName: asset.name,
              assetCategory: asset.category,
              assetLocation: asset.location,
              assetDisplayId: asset.assetId,
            };
          }
        }

        const updatedTicket: MaintenanceTicket = {
          ...currentTicket,
          ...validUpdates,
          status: validUpdates.status ?? currentTicket.status,
          priority: validUpdates.priority ?? currentTicket.priority,
          assetCategory: validUpdates.assetCategory ?? currentTicket.assetCategory,
          linkedRequestId: validUpdates.linkedRequestId ?? currentTicket.linkedRequestId,
          ...resolvedAssetInfo,
          updatedAt: now,
        };

        // If ticket status changes, update referenced asset status accordingly
        if (validUpdates.status && validUpdates.status !== currentTicket.status) {
          const assetState = getAssetStore();
          const targetAsset =
            assetState.getAssetById(currentTicket.assetId) ||
            assetState.assets.find(
              (assetItem: Asset) =>
                assetItem.id === currentTicket.assetId ||
                assetItem.assetId === currentTicket.assetId,
            );

          if (targetAsset) {
            if (
              validUpdates.status === MAINTENANCE.STATUSES.CANCELLED ||
              validUpdates.status === MAINTENANCE.STATUSES.COMPLETED
            ) {
              // Revert asset status back to previous status
              const revertStatus =
                currentTicket.previousAssetStatus ||
                (targetAsset.assignedTo
                  ? SHARED.ASSET_STATUS.ALLOCATED
                  : SHARED.ASSET_STATUS.AVAILABLE);
              useAssetStore.getState().updateAsset(targetAsset.id, { status: revertStatus });
            } else if (
              currentTicket.status === MAINTENANCE.STATUSES.CANCELLED ||
              currentTicket.status === MAINTENANCE.STATUSES.COMPLETED
            ) {
              // Reopening ticket puts asset back into Maintenance
              useAssetStore
                .getState()
                .updateAsset(targetAsset.id, { status: SHARED.ASSET_STATUS.MAINTENANCE });
            }
          }
        }

        set((state) => ({
          tickets: state.tickets.map((ticket) =>
            ticket.id === currentTicket.id ? updatedTicket : ticket,
          ),
          selectedTicket:
            state.selectedTicket?.id === currentTicket.id ? updatedTicket : state.selectedTicket,
          error: null,
        }));

        return true;
      },

      cancelTicket: (id: string): boolean => {
        return get().updateTicket(id, { status: STORE_CONSTANTS.MAINTENANCE.STATUSES.CANCELLED });
      },

      deleteTicket: (id: string): boolean => {
        const { SHARED, MAINTENANCE } = STORE_CONSTANTS;
        const ticketToDelete = get().tickets.find(
          (ticket) => ticket.id === id || ticket.ticketId === id,
        );
        if (!ticketToDelete) {
          set({ error: `${MAINTENANCE.ERRORS.TICKET_NOT_FOUND_PREFIX}${id}` });
          return false;
        }

        // If deleting an active ticket, check if asset status should revert
        if (
          ticketToDelete.status === MAINTENANCE.STATUSES.OPEN ||
          ticketToDelete.status === MAINTENANCE.STATUSES.IN_PROGRESS
        ) {
          const otherActiveTicket = get().tickets.find(
            (ticket) =>
              ticket.id !== ticketToDelete.id &&
              ticket.ticketId !== ticketToDelete.ticketId &&
              ticket.assetId === ticketToDelete.assetId &&
              (ticket.status === MAINTENANCE.STATUSES.OPEN ||
                ticket.status === MAINTENANCE.STATUSES.IN_PROGRESS),
          );
          if (!otherActiveTicket) {
            const assetState = getAssetStore();
            const asset =
              assetState.getAssetById(ticketToDelete.assetId) ||
              assetState.assets.find(
                (assetItem: Asset) =>
                  assetItem.id === ticketToDelete.assetId ||
                  assetItem.assetId === ticketToDelete.assetId,
              );
            if (asset && asset.status === SHARED.ASSET_STATUS.MAINTENANCE) {
              const revertStatus =
                ticketToDelete.previousAssetStatus ||
                (asset.assignedTo ? SHARED.ASSET_STATUS.ALLOCATED : SHARED.ASSET_STATUS.AVAILABLE);
              useAssetStore.getState().updateAsset(asset.id, { status: revertStatus });
            }
          }
        }

        set((state) => ({
          tickets: state.tickets.filter((ticket) => ticket.id !== id && ticket.ticketId !== id),
          selectedTicket:
            state.selectedTicket &&
            (state.selectedTicket.id === id || state.selectedTicket.ticketId === id)
              ? null
              : state.selectedTicket,
          ticketToDelete:
            state.ticketToDelete &&
            (state.ticketToDelete.id === id || state.ticketToDelete.ticketId === id)
              ? null
              : state.ticketToDelete,
          error: null,
        }));

        return true;
      },

      // Query and Integration Helpers
      getTicketById: (id: string): MaintenanceTicket | undefined => {
        if (!id || typeof id !== 'string') return undefined;
        return get().tickets.find((ticket) => ticket.id === id || ticket.ticketId === id);
      },

      getTicketsByAssetId: (assetId: string): MaintenanceTicket[] => {
        if (!assetId || typeof assetId !== 'string') return [];
        const assetState = getAssetStore();
        const asset: Asset | undefined =
          assetState.getAssetById(assetId) ||
          assetState.assets.find(
            (assetItem: Asset) => assetItem.id === assetId || assetItem.assetId === assetId,
          );

        return get().tickets.filter((ticket) => {
          if (ticket.assetId === assetId) return true;
          if (asset && (ticket.assetId === asset.id || ticket.assetId === asset.assetId))
            return true;
          return false;
        });
      },

      getActiveTicketByAssetId: (assetId: string): MaintenanceTicket | undefined => {
        if (!assetId || typeof assetId !== 'string') return undefined;
        const assetState = getAssetStore();
        const asset: Asset | undefined =
          assetState.getAssetById(assetId) ||
          assetState.assets.find(
            (assetItem: Asset) => assetItem.id === assetId || assetItem.assetId === assetId,
          );

        return get().tickets.find((ticket) => {
          const isSameAsset =
            ticket.assetId === assetId ||
            (asset &&
              (ticket.assetId === asset.id ||
                ticket.assetId === asset.assetId ||
                ticket.assetDisplayId === asset.assetId));
          const { STATUSES } = STORE_CONSTANTS.MAINTENANCE;
          const isActive =
            ticket.status === STATUSES.OPEN || ticket.status === STATUSES.IN_PROGRESS;
          return isSameAsset && isActive;
        });
      },

      getAllTickets: (): MaintenanceTicket[] => get().tickets,

      getStats: (): MaintenanceSummaryCounts => {
        const tickets = get().tickets;
        const now = Date.now();
        const { STATUSES } = STORE_CONSTANTS.MAINTENANCE;
        return {
          open: tickets.filter((ticket) => ticket.status === STATUSES.OPEN).length,
          inProgress: tickets.filter((ticket) => ticket.status === STATUSES.IN_PROGRESS).length,
          overdue: tickets.filter((ticket) => isTicketOverdue(ticket, now)).length,
          completed: tickets.filter((ticket) => ticket.status === STATUSES.COMPLETED).length,
          total: tickets.length,
        };
      },

      getAssetForTicket: (ticketIdOrTicket: string | MaintenanceTicket): Asset | undefined => {
        const ticket =
          typeof ticketIdOrTicket === 'string'
            ? get().getTicketById(ticketIdOrTicket)
            : ticketIdOrTicket;

        if (!ticket) return undefined;

        const assetState = getAssetStore();
        return (
          assetState.getAssetById(ticket.assetId) ||
          (ticket.assetDisplayId ? assetState.getAssetById(ticket.assetDisplayId) : undefined) ||
          assetState.assets.find(
            (assetItem: Asset) =>
              assetItem.id === ticket.assetId ||
              assetItem.assetId === ticket.assetId ||
              (ticket.assetDisplayId ? assetItem.assetId === ticket.assetDisplayId : false),
          )
        );
      },

      getDisplayAssetId: (ticket: MaintenanceTicket): string => {
        const asset = get().getAssetForTicket(ticket);
        return asset?.assetId || ticket.assetDisplayId || ticket.assetId;
      },
    }));
