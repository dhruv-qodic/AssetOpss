import type { MaintenanceTicket } from '@/types/maintenance';

/**
 * @description: Generate a unique user-facing maintenance ticket ID in the format MNT-XXXX
 * @param {MaintenanceTicket[]} [existingTickets=[]] - Array of existing tickets to avoid collisions
 * @returns {string} Formatted unique ticket ID
 */
export function generateTicketId(existingTickets: MaintenanceTicket[] = []): string {
  const existingNumbers = existingTickets
    .map((ticket) => {
      const match = ticket.ticketId.match(/^MNT-(\d+)$/i);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((ticketNumber) => !isNaN(ticketNumber) && ticketNumber > 0);

  const maxNum = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 1000;
  let nextNum = Math.max(maxNum + 1, 1001);
  const existingSet = new Set(existingTickets.map((ticket) => ticket.ticketId.toUpperCase()));

  while (existingSet.has(`MNT-${nextNum}`)) {
    nextNum++;
  }

  return `MNT-${nextNum}`;
}

/**
 * @description: Generate a unique internal identifier for maintenance tickets
 * @returns {string} Unique internal ticket ID
 */
export function generateInternalTicketId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `mnt_${crypto.randomUUID()}`;
  }
  return `mnt_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/**
 * @description: Check whether a maintenance ticket is overdue
 * @param {MaintenanceTicket} ticket - Maintenance ticket to check
 * @param {number} [referenceTime=Date.now()] - Timestamp to evaluate against
 * @returns {boolean} True if overdue, false otherwise
 */
export function isTicketOverdue(
  ticket: MaintenanceTicket,
  referenceTime: number = Date.now(),
): boolean {
  if (ticket.status === 'Completed' || ticket.status === 'Cancelled') {
    return false;
  }
  const dueTime = new Date(ticket.dueDate).getTime();
  return !isNaN(dueTime) && dueTime < referenceTime;
}
