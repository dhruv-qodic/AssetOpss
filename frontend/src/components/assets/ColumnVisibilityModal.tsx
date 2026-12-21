import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Columns3,
  Search,
  X,
  Check,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Layers,
  Info,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AVAILABLE_ASSET_COLUMNS, type ColumnDefinition } from '@/constant/asset.constants';
import { useColumnVisibilityStore } from '@/store/useColumnVisibilityStore';
import {
  COLUMN_VISIBILITY_CATEGORIES,
  COLUMN_VISIBILITY_TITLES,
  COLUMN_VISIBILITY_LABELS,
  COLUMN_VISIBILITY_PLACEHOLDERS,
  COLUMN_VISIBILITY_BUTTONS,
  COLUMN_VISIBILITY_MESSAGES,
} from '@/components/assets/constants/ColumnVisibilityModel.constants';

const CATEGORIES = COLUMN_VISIBILITY_CATEGORIES;

/**
 * Props for ColumnVisibilityModal component
 * @property {boolean} isOpen - Whether modal dialog is currently visible
 * @property {() => void} onClose - Callback invoked to dismiss dialog
 */
export interface ColumnVisibilityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * @description: Dialog modal allowing users to toggle visible columns in the assets table, filter columns by category, or search
 * @param {ColumnVisibilityModalProps} props - Component properties containing isOpen and onClose
 * @returns {JSX.Element} Column visibility dialog component JSX
 */
export const ColumnVisibilityModal: React.FC<ColumnVisibilityModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { t: translateAssets } = useTranslation('asset');
  const { visibleColumnIds, toggleColumn, removeColumn, resetToDefault, selectAll, clearAll } =
    useColumnVisibilityStore();

  const selectedColumnIds = visibleColumnIds;
  const handleToggleColumn = toggleColumn;
  const handleRemoveColumn = removeColumn;
  const handleResetToDefault = resetToDefault;
  const handleSelectAll = selectAll;
  const handleClearAll = clearAll;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ColumnDefinition['category']>(
    'All',
  );

  /**
   * @description: Filters available table columns based on search keyword and selected category tab
   * @returns {ColumnDefinition[]} Array of matching column definitions
   */
  const filteredColumns = useMemo(() => {
    return AVAILABLE_ASSET_COLUMNS.filter((col) => {
      const matchesCategory = selectedCategory === 'All' || col.category === selectedCategory;
      const matchesSearch =
        searchQuery.trim() === '' ||
        col.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        col.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (col.description && col.description.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-2xl"
        onClose={onClose}
      >
        {/* Modal Header */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 dark:border-slate-800/80">
          <DialogHeader className="mb-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-primary border border-blue-100 dark:border-blue-900/50">
                <Columns3 className="size-5 stroke-[2.2] text-blue-500 dark:text-blue-400" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>
                    {translateAssets('columnModal.title', {
                      defaultValue: COLUMN_VISIBILITY_TITLES.MODAL_TITLE,
                    })}
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {selectedColumnIds.length} {COLUMN_VISIBILITY_LABELS.OF_CONNECTOR}{' '}
                    {AVAILABLE_ASSET_COLUMNS.length} {COLUMN_VISIBILITY_LABELS.ACTIVE_SUFFIX}
                  </span>
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {COLUMN_VISIBILITY_TITLES.MODAL_DESCRIPTION}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* 1. SELECTED COLUMNS AREA AT THE TOP */}
          <div className="p-4 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-primary" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {COLUMN_VISIBILITY_LABELS.SELECTED_COLUMNS} ({selectedColumnIds.length})
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetToDefault}
                  className="text-xs text-slate-500 hover:text-primary dark:hover:text-blue-400 font-medium transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="size-3" />
                  <span>
                    {translateAssets('columnModal.resetDefault', {
                      defaultValue: COLUMN_VISIBILITY_LABELS.RESET_DEFAULT,
                    })}
                  </span>
                </button>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <button
                  type="button"
                  onClick={handleClearAll}
                  disabled={selectedColumnIds.length === 0}
                  className="text-xs text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 font-medium transition-colors disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                >
                  {translateAssets('filters.clearAll', {
                    defaultValue: COLUMN_VISIBILITY_LABELS.CLEAR_ALL,
                  })}
                </button>
              </div>
            </div>

            {selectedColumnIds.length === 0 ? (
              <div className="py-4 text-center text-xs text-slate-400 dark:text-slate-500 flex flex-col items-center justify-center gap-1.5 border border-dashed border-slate-200 dark:border-slate-700/60 rounded-lg bg-white/50 dark:bg-slate-900/50">
                <Info className="size-4 text-slate-400" />
                <span>{COLUMN_VISIBILITY_LABELS.NO_COLUMNS_SELECTED}</span>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {selectedColumnIds.map((id, index) => {
                  const column = AVAILABLE_ASSET_COLUMNS.find((col) => col.id === id);
                  if (!column) return null;

                  return (
                    <div
                      key={id}
                      className="group flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700/80 shadow-2xs hover:border-primary/40 dark:hover:border-blue-500/40 transition-all text-xs text-slate-800 dark:text-slate-200 font-medium select-none animate-in fade-in zoom-in-95 duration-100"
                    >
                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                        {index + 1}.
                      </span>
                      <span>
                        {translateAssets(`columns.${id}`, {
                          defaultValue: column.label,
                        })}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveColumn(id)}
                        className="size-4.5 rounded flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors ml-0.5 cursor-pointer focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                        title={`Remove ${column.label}`}
                        aria-label={`Remove ${column.label} column`}
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 2. AVAILABLE COLUMNS SECTION */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="size-4 text-slate-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                  {COLUMN_VISIBILITY_LABELS.AVAILABLE_COLUMNS}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-xs text-blue-700 hover:text-blue-600 dark:text-blue-400 font-semibold transition-colors cursor-pointer"
              >
                {COLUMN_VISIBILITY_LABELS.SELECT_ALL_PREFIX} ({AVAILABLE_ASSET_COLUMNS.length})
              </button>
            </div>

            {/* Search and Category Filter Toolbar */}
            <div className="space-y-2.5">
              <div className="relative">
                <Search className="size-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <Input
                  type="text"
                  placeholder={COLUMN_VISIBILITY_PLACEHOLDERS.SEARCH}
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  className="h-9.5 pl-9.5 pr-8 bg-slate-50/60 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-xs sm:text-sm rounded-lg"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded-md cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={selectedCategory === cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      'px-2.5 py-1 rounded-md text-xs font-medium transition-all whitespace-nowrap cursor-pointer select-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                      selectedCategory === cat
                        ? 'bg-blue-700 text-white shadow-2xs font-semibold'
                        : 'bg-slate-100 hover:bg-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300',
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Columns Selection Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {filteredColumns.map((col) => {
                const isSelected = selectedColumnIds.includes(col.id);

                return (
                  <div
                    key={col.id}
                    role="checkbox"
                    aria-checked={isSelected}
                    tabIndex={0}
                    onClick={() => handleToggleColumn(col.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        handleToggleColumn(col.id);
                      }
                    }}
                    className={cn(
                      'flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer select-none text-left focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none',
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-300/80 dark:border-blue-800/80 shadow-2xs'
                        : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-800/30',
                    )}
                  >
                    {/* Custom Checkbox */}
                    <div
                      className={cn(
                        'size-4.5 mt-0.5 rounded-md flex items-center justify-center shrink-0 transition-colors border',
                        isSelected
                          ? 'bg-blue-500 border-blue-500 text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700',
                      )}
                    >
                      {isSelected && <Check className="size-3 stroke-[3]" />}
                    </div>

                    {/* Column Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {translateAssets(`columns.${col.id}`, {
                            defaultValue: col.label,
                          })}
                        </span>
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 shrink-0">
                          {col.category}
                        </span>
                      </div>
                      {col.description && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1 leading-tight">
                          {col.description}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}

              {filteredColumns.length === 0 && (
                <div className="flex flex-col gap-2 items-center justify-center h-36 font-semibold  border border-2 rounded-xl border-dashed border-slate-200 dark:border-slate-800 col-span-full text-center text-xs text-slate-400 dark:text-slate-500">
                  <Columns3 className="size-6 text-blue-600" />
                  <span>{COLUMN_VISIBILITY_MESSAGES.NO_COLUMNS_FOUND(searchQuery)}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50/60 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <SlidersHorizontal className="size-3.5 text-slate-400" />
            <span>
              {selectedColumnIds.length} column{selectedColumnIds.length === 1 ? '' : 's'} selected
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-9 px-4 text-xs font-medium rounded-lg cursor-pointer"
            >
              {translateAssets('columnModal.cancelButton', {
                defaultValue: COLUMN_VISIBILITY_BUTTONS.CANCEL,
              })}
            </Button>
            <Button
              type="button"
              onClick={onClose}
              className="h-9 px-5 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold rounded-lg shadow-sm shadow-primary/20 cursor-pointer"
            >
              {translateAssets('columnModal.doneButton', {
                defaultValue: COLUMN_VISIBILITY_BUTTONS.DONE,
              })}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ColumnVisibilityModal;
