import React from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Plus, Pencil, Trash2, type LucideIcon } from 'lucide-react';
import type { OrganizationListItem } from '@/types/organization';
import { ORGANIZATION_LIST_CARD_CONSTANTS } from '@/components/settings/organization/constants/OrganizationListCard.constants';
import { cn } from '@/lib/utils';

/**
 * Properties for OrganizationListCard component
 * @typedef {Object} OrganizationListCardProps
 * @property {string} title - Title of the taxonomy card
 * @property {string} subtitle - Subtitle or explanatory text
 * @property {LucideIcon} icon - Lucide icon representing this entity category
 * @property {OrganizationListItem[]} items - List of taxonomy items
 * @property {string} searchPlaceholder - Placeholder text for search filter
 * @property {string} addButtonLabel - Text label on creation button
 * @property {() => void} onAdd - Callback to trigger creation modal
 * @property {(item: OrganizationListItem) => void} onEdit - Callback to trigger edit modal for item
 * @property {(item: OrganizationListItem) => void} onDelete - Callback to trigger deletion modal/action for item
 * @property {string} searchValue - Current search input value
 * @property {(value: string) => void} onSearchChange - Callback when search input value changes
 * @property {string} [className] - Optional custom styling classes
 */
export interface OrganizationListCardProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  items: OrganizationListItem[];
  searchPlaceholder: string;
  addButtonLabel: string;
  onAdd: () => void;
  onEdit: (item: OrganizationListItem) => void;
  onDelete: (item: OrganizationListItem) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  testIdKey?: string;
  className?: string;
}

/**
 * @description: Taxonomy list card rendering manageable items for categories, locations, or departments with search, add, edit, and delete
 * @param {OrganizationListCardProps} props - Component properties for list card
 * @returns {JSX.Element} Organization taxonomy list card
 */
export const OrganizationListCard: React.FC<OrganizationListCardProps> = ({
  title,
  subtitle,
  icon: Icon,
  items,
  searchPlaceholder,
  addButtonLabel,
  onAdd,
  onEdit,
  onDelete,
  searchValue,
  onSearchChange,
  testIdKey,
  className,
}) => {
  const { t: translateSettings } = useTranslation(ORGANIZATION_LIST_CARD_CONSTANTS.I18N_NAMESPACE);
  const stableTestIdKey = testIdKey ?? title;
  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchValue.toLowerCase().trim()),
  );

  return (
    <div
      data-testid={ORGANIZATION_LIST_CARD_CONSTANTS.TEST_IDS.CARD(stableTestIdKey)}
      className={cn(
        'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6 shadow-xs flex flex-col lg:h-full lg:min-h-0 text-left transition-all',
        className,
      )}
    >
      {/* Fixed Card Top: Header, Search, Add Button */}
      <div className="space-y-4 shrink-0">
        {/* Card Header: Leading Theme-Colored Icon, Title, Subtitle, and Count Pill Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="size-11 sm:size-12 rounded-2xl border border-primary/30 bg-primary/10 dark:bg-primary/20 text-primary flex items-center justify-center shrink-0 shadow-xs">
              <Icon className="size-5 sm:size-6" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
                {title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
                {subtitle}
              </p>
            </div>
          </div>

          <span
            data-testid={ORGANIZATION_LIST_CARD_CONSTANTS.TEST_IDS.COUNT_BADGE(stableTestIdKey)}
            className="inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-full text-xs font-bold bg-primary/10 dark:bg-primary/20 text-primary shrink-0"
          >
            {items.length}
          </span>
        </div>

        {/* Search Input Box */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
          <input
            type={ORGANIZATION_LIST_CARD_CONSTANTS.INPUT_TYPES.TEXT}
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 bg-slate-50/60 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/80 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>

        {/* Theme-Colored Full-Width Add Button */}
        <button
          type={ORGANIZATION_LIST_CARD_CONSTANTS.BUTTON_TYPES.BUTTON}
          onClick={onAdd}
          data-testid={ORGANIZATION_LIST_CARD_CONSTANTS.TEST_IDS.ADD_BTN(stableTestIdKey)}
          className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 bg-primary hover:bg-primary/90 active:bg-primary/95 text-primary-foreground font-semibold text-xs sm:text-sm rounded-xl transition-all shadow-xs hover:shadow-primary/20 cursor-pointer select-none active:scale-[0.99]"
        >
          <Plus className="size-4 stroke-[2.5]" />
          <span>{addButtonLabel}</span>
        </button>
      </div>

      {/* Item Records List with Independent Internal Scrolling */}
      <div
        data-testid={ORGANIZATION_LIST_CARD_CONSTANTS.TEST_IDS.LIST(stableTestIdKey)}
        className="max-h-72 sm:max-h-80 lg:max-h-none lg:flex-1 lg:min-h-0 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/70 pt-2 mt-2 pr-1 custom-scrollbar"
      >
        {filteredItems.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
            {translateSettings(ORGANIZATION_LIST_CARD_CONSTANTS.I18N.EMPTY_STATE, {
              defaultValue: ORGANIZATION_LIST_CARD_CONSTANTS.EMPTY_STATE,
            })}
          </div>
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.id}
              data-testid={ORGANIZATION_LIST_CARD_CONSTANTS.TEST_IDS.ITEM(item.id)}
              className="flex items-center justify-between py-2.5 px-1 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 rounded-lg transition-colors group"
            >
              <div className="flex items-center gap-2 min-w-0 pr-2">
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                  {item.name}
                </span>
                {item.isNew && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-primary/10 dark:bg-primary/20 text-primary shrink-0">
                    {translateSettings(ORGANIZATION_LIST_CARD_CONSTANTS.I18N.NEW_BADGE, {
                      defaultValue: ORGANIZATION_LIST_CARD_CONSTANTS.NEW_BADGE,
                    })}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type={ORGANIZATION_LIST_CARD_CONSTANTS.BUTTON_TYPES.BUTTON}
                  title={translateSettings(ORGANIZATION_LIST_CARD_CONSTANTS.I18N.ARIA_EDIT, {
                    name: item.name,
                    defaultValue: ORGANIZATION_LIST_CARD_CONSTANTS.ARIA.EDIT(item.name),
                  })}
                  aria-label={translateSettings(ORGANIZATION_LIST_CARD_CONSTANTS.I18N.ARIA_EDIT, {
                    name: item.name,
                    defaultValue: ORGANIZATION_LIST_CARD_CONSTANTS.ARIA.EDIT(item.name),
                  })}
                  onClick={() => onEdit(item)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type={ORGANIZATION_LIST_CARD_CONSTANTS.BUTTON_TYPES.BUTTON}
                  title={translateSettings(ORGANIZATION_LIST_CARD_CONSTANTS.I18N.ARIA_DELETE, {
                    name: item.name,
                    defaultValue: ORGANIZATION_LIST_CARD_CONSTANTS.ARIA.DELETE(item.name),
                  })}
                  aria-label={translateSettings(ORGANIZATION_LIST_CARD_CONSTANTS.I18N.ARIA_DELETE, {
                    name: item.name,
                    defaultValue: ORGANIZATION_LIST_CARD_CONSTANTS.ARIA.DELETE(item.name),
                  })}
                  onClick={() => onDelete(item)}
                  className="p-1.5 text-rose-500/80 hover:text-rose-600 rounded-md hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default OrganizationListCard;
