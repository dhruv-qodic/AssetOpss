/**
 * @description: Constants, options, and validation messages for CreateMaintenanceTicketModal component
 */
import type { MaintenancePriority } from '@/types/maintenance';

export const CREATE_MAINTENANCE_TICKET_PRIORITY_OPTIONS = [
  { label: 'Low Priority', value: 'Low' },
  { label: 'Medium Priority', value: 'Medium' },
  { label: 'High Priority', value: 'High' },
  { label: 'Critical Priority', value: 'Critical' },
] as const;

export const CREATE_MAINTENANCE_TICKET_FALLBACK_ASSETS = [
  {
    label: 'A1001 - Dell Laptop (Laptop)',
    value: 'ast_001',
    category: 'Laptop',
    name: 'Dell Laptop',
  },
  {
    label: 'A1002 - Dell UltraSharp Monitor (Monitor)',
    value: 'ast_002',
    category: 'Monitor',
    name: 'Dell UltraSharp Monitor',
  },
  {
    label: 'A1003 - HP EliteBook (Laptop)',
    value: 'ast_003',
    category: 'Laptop',
    name: 'HP EliteBook',
  },
] as const;

export const CREATE_MAINTENANCE_TICKET_MODAL_CONSTANTS = {
  MODAL: {
    TITLE: 'Create Maintenance Ticket',
    DESCRIPTION:
      'Log a new hardware maintenance ticket, link it to an asset, and set the estimated repair budget and completion target.',
  },
  DEFAULTS: {
    DUE_DATE: '2026-11-15',
    PRIORITY: 'Medium' as MaintenancePriority,
    STATUS: 'Open' as const,
    COST_STEP: '0.01',
    COST_MIN: '0',
    TEXTAREA_ROWS: 3,
  },
  LABELS: {
    ASSET: 'Select Hardware Asset',
    TITLE: 'Issue / Maintenance Title',
    DESCRIPTION: 'Description (Optional)',
    DUE_DATE: 'Target Due Date',
    PRIORITY: 'Priority Level',
    COST: (symbol: string) => `Estimated Cost (${symbol}) (Optional)`,
    ASSET_HELPER: 'Link this ticket to a registered device in your asset registry.',
    COST_HELPER: 'Estimated cost for replacement parts, logistics, or repair labor.',
    CANCEL_BUTTON: 'Cancel',
    SUBMIT_BUTTON: 'Create Ticket',
  },
  PLACEHOLDERS: {
    ASSET: 'Select an asset...',
    ASSET_SEARCH: 'Search assets by ID, name, or category...',
    ASSET_EMPTY: 'No assets match your search',
    TITLE: 'e.g. Battery replacement & thermal repaste',
    DESCRIPTION: 'Provide details about symptoms, diagnostic findings, or parts to be replaced...',
    COST: '0.00',
  },
  ERRORS: {
    ASSET_REQUIRED: 'Please select a hardware asset',
    DUPLICATE_ASSET: 'A maintenance ticket has already been created for this asset.',
    TITLE_REQUIRED: 'Issue / maintenance title is required',
    DUE_DATE_REQUIRED: 'Target due date is required',
    COST_INVALID: 'Estimated cost must be a positive number or zero',
    FILL_REQUIRED: 'Please fill in all required fields',
  },
  TOASTS: {
    CREATED: (ticketId: string) => `Maintenance ticket ${ticketId} created successfully`,
    CREATE_ERROR: 'Failed to create maintenance ticket. Please verify form fields.',
    ACTION_TAKEN_NOTE: (ticketId: string) =>
      `Maintenance Ticket ${ticketId} created for this asset.`,
  },
  ACTOR: {
    FALLBACK_NAME: 'IT Administrator',
  },
  REQUEST_STATUSES: {
    RESOLVED: 'RESOLVED',
    REJECTED: 'REJECTED',
    COMPLETED: 'COMPLETED',
  },
  WORKFLOW_MODES: {
    REPORT_ISSUE: 'REPORT_ISSUE',
  },
  REQUEST_TYPES: {
    MAINTENANCE: 'MAINTENANCE',
  },
  INPUT_IDS: {
    ASSET_SELECT: 'ticket-asset-select',
    ASSET_ERROR: 'ticket-asset-error',
    TITLE_INPUT: 'ticket-title-input',
    TITLE_ERROR: 'ticket-title-error',
    DESCRIPTION_INPUT: 'ticket-description-input',
    DUE_DATE: 'ticket-due-date',
    DUE_DATE_ERROR: 'ticket-due-date-error',
    PRIORITY_SELECT: 'ticket-priority-select',
    COST_INPUT: 'ticket-cost-input',
    COST_ERROR: 'ticket-cost-error',
  },
  DUE_DATE_NAME: 'dueDate',
  NUMBER_TYPE: 'number',
} as const;
