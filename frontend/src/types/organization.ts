/**
 * @description: Type and interface definitions for Organization domain
 */
export interface OrganizationListItem {
  id: string;
  name: string;
  isNew?: boolean;
}

export interface OrganizationListSection {
  id: 'categories' | 'locations' | 'departments';
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  addButtonLabel: string;
  itemTypeLabel: string;
  defaultItems: OrganizationListItem[];
}
