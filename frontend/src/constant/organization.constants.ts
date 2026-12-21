/**
 * @description: Global constants and configuration definitions for Organization domain
 */
import type { OrganizationListItem } from '@/types/organization';

export type { OrganizationListItem, OrganizationListSection } from '@/types/organization';

export const DEFAULT_CATEGORIES: OrganizationListItem[] = [
  { id: 'cat-1', name: 'Laptop' },
  { id: 'cat-2', name: 'Desktop' },
  { id: 'cat-3', name: 'Monitor' },
  { id: 'cat-4', name: 'Mobile' },
  { id: 'cat-5', name: 'Printer', isNew: true },
  { id: 'cat-6', name: 'Other' },
];

export const DEFAULT_LOCATIONS: OrganizationListItem[] = [
  { id: 'loc-1', name: 'Ahmedabad HQ' },
  { id: 'loc-2', name: 'Pune Office' },
  { id: 'loc-3', name: 'Mumbai Office' },
  { id: 'loc-4', name: 'Bengaluru Office' },
  { id: 'loc-5', name: 'Headquarters' },
  { id: 'loc-6', name: 'New York Office' },
  { id: 'loc-7', name: 'San Francisco' },
  { id: 'loc-8', name: 'London Office' },
  { id: 'loc-9', name: 'Remote' },
];

export const DEFAULT_DEPARTMENTS: OrganizationListItem[] = [
  { id: 'dept-1', name: 'IT' },
  { id: 'dept-2', name: 'Finance' },
  { id: 'dept-3', name: 'HR' },
  { id: 'dept-4', name: 'Legal' },
  { id: 'dept-5', name: 'Operations' },
];
