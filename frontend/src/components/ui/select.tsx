import React, { useState, useRef, useEffect, useCallback, useId, useMemo } from 'react';
import { ChevronDown, Check, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface SelectOption {
  label: string;
  value: string;
  icon?: React.ReactNode;
  description?: string;
  testId?: string;
}

export interface SelectProps {
  id?: string;
  'aria-label'?: string;
  'data-testid'?: string;
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  triggerIcon?: React.ReactNode;
  placeholderClassName?: string;
  options: SelectOption[];
  className?: string;
  disabled?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptySearchMessage?: string;
  hasError?: boolean;
  clearable?: boolean;
}

/**
 * @description: Fully accessible dropdown select component with keyboard navigation, search filtering, and error states
 * @param {SelectProps} props - Select dropdown properties
 * @returns {JSX.Element} Interactive select dropdown element
 */
export const Select: React.FC<SelectProps> = ({
  id,
  'aria-label': ariaLabel,
  'data-testid': testId,
  value,
  onValueChange,
  placeholder = 'Select an option',
  triggerIcon,
  placeholderClassName,
  options,
  className,
  disabled = false,
  searchable = false,
  searchPlaceholder = 'Search...',
  emptySearchMessage = 'No matching options found',
  hasError = false,
  clearable = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const [searchQuery, setSearchQuery] = useState('');
  const selectRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const generatedId = useId();
  const listboxId = `select-listbox-${generatedId}`;

  // Filter options based on search query when searchable is true
  const filteredOptions = useMemo(() => {
    if (!searchable || !searchQuery.trim()) return options;
    const query = searchQuery.toLowerCase().trim();
    return options.filter((option) => {
      const matchLabel = option.label.toLowerCase().includes(query);
      const matchDesc = option.description
        ? option.description.toLowerCase().includes(query)
        : false;
      const matchValue = option.value.toLowerCase().includes(query);
      return matchLabel || matchDesc || matchValue;
    });
  }, [options, searchable, searchQuery]);

  const selectedIndex = filteredOptions.findIndex((option) => option.value === value);

  // Sync focused option when menu opens
  useEffect(() => {
    if (isOpen) {
      setFocusedIndex(selectedIndex >= 0 ? selectedIndex : 0);
      if (searchable) {
        requestAnimationFrame(() => {
          searchInputRef.current?.focus();
        });
      }
    } else {
      setFocusedIndex(-1);
      setSearchQuery('');
    }
  }, [isOpen, selectedIndex, searchable]);

  // Scroll focused option into view
  useEffect(() => {
    if (isOpen && focusedIndex >= 0 && itemRefs.current[focusedIndex]) {
      itemRefs.current[focusedIndex]?.scrollIntoView?.({ block: 'nearest' });
    }
  }, [isOpen, focusedIndex]);

  // Close dropdown on outside click or escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (selectRef.current && !selectRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleGlobalKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [isOpen]);

  /**
   * @description: Select option value and close dropdown menu
   * @param {string} optionValue - Option value to set
   * @returns {void}
   */
  const handleSelectOption = useCallback(
    (optionValue: string) => {
      onValueChange(optionValue);
      setIsOpen(false);
      setSearchQuery('');
      buttonRef.current?.focus();
    },
    [onValueChange],
  );

  /**
   * @description: Handle keyboard navigation (Arrow Up/Down, Enter, Escape) in select trigger and dropdown
   * @param {React.KeyboardEvent} event - Keyboard event
   * @returns {void}
   */
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (disabled) return;

    if (!isOpen) {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    switch (event.key) {
      case 'ArrowDown': {
        event.preventDefault();
        if (filteredOptions.length > 0) {
          setFocusedIndex((previousIndex) => (previousIndex + 1) % filteredOptions.length);
        }
        break;
      }
      case 'ArrowUp': {
        event.preventDefault();
        if (filteredOptions.length > 0) {
          setFocusedIndex(
            (previousIndex) =>
              (previousIndex - 1 + filteredOptions.length) % filteredOptions.length,
          );
        }
        break;
      }
      case 'Home': {
        event.preventDefault();
        setFocusedIndex(0);
        break;
      }
      case 'End': {
        event.preventDefault();
        setFocusedIndex(filteredOptions.length - 1);
        break;
      }
      case 'Enter':
      case ' ': {
        event.preventDefault();
        if (focusedIndex >= 0 && filteredOptions[focusedIndex]) {
          handleSelectOption(filteredOptions[focusedIndex].value);
        }
        break;
      }
      case 'Escape': {
        event.preventDefault();
        setIsOpen(false);
        buttonRef.current?.focus();
        break;
      }
      case 'Tab': {
        setIsOpen(false);
        break;
      }
      default: {
        // Quick type-ahead support for single character keys if not searching
        if (
          !searchable &&
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          const char = event.key.toLowerCase();
          const nextIndex = filteredOptions.findIndex(
            (option, optionIndex) =>
              optionIndex > focusedIndex && option.label.toLowerCase().startsWith(char),
          );
          if (nextIndex >= 0) {
            setFocusedIndex(nextIndex);
          } else {
            const firstMatch = filteredOptions.findIndex((option) =>
              option.label.toLowerCase().startsWith(char),
            );
            if (firstMatch >= 0) {
              setFocusedIndex(firstMatch);
            }
          }
        }
        break;
      }
    }
  };

  const selectedOption = options.find((option) => option.value === value);

  return (
    <div className="relative w-full text-left" ref={selectRef}>
      <button
        ref={buttonRef}
        id={id}
        data-testid={testId}
        aria-label={ariaLabel}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-activedescendant={
          isOpen && focusedIndex >= 0 ? `${listboxId}-opt-${focusedIndex}` : undefined
        }
        disabled={disabled}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        className={cn(
          'flex h-9.5 w-full items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 shadow-2xs transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary disabled:cursor-not-allowed disabled:opacity-50 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer select-none',
          hasError &&
            'border-red-400 dark:border-red-500 focus-visible:ring-red-400/20 focus-visible:border-red-500',
          isOpen &&
            (hasError
              ? 'border-red-500 ring-2 ring-red-500/20'
              : 'border-primary ring-2 ring-primary/20'),
          className,
        )}
      >
        <span className="truncate flex items-center gap-2">
          {selectedOption ? (
            <>
              {triggerIcon || selectedOption.icon}
              <span className="truncate">{selectedOption.label}</span>
            </>
          ) : value ? (
            <>
              {triggerIcon}
              <span className="truncate">{value}</span>
            </>
          ) : (
            <>
              {triggerIcon}
              <span className={cn('text-slate-400 truncate', placeholderClassName)}>
                {placeholder}
              </span>
            </>
          )}
        </span>
        <div className="flex items-center gap-1 shrink-0 ml-1.5">
          {clearable && selectedOption && !disabled && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear selection"
              onClick={(event) => {
                event.stopPropagation();
                onValueChange('');
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.stopPropagation();
                  event.preventDefault();
                  onValueChange('');
                }
              }}
              className="p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded cursor-pointer transition-colors"
            >
              <X className="size-3.5" />
            </span>
          )}
          <ChevronDown
            className={cn(
              'size-4 text-slate-400 shrink-0 transition-transform duration-200',
              isOpen && 'rotate-180 text-primary',
            )}
          />
        </div>
      </button>

      {isOpen && (
        <div
          ref={listboxRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel || placeholder}
          tabIndex={-1}
          className="absolute right-0 sm:left-0 top-full mt-1.5 w-full min-w-[200px] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xl z-50 animate-in fade-in zoom-in-95 duration-150 overflow-hidden select-none"
        >
          {searchable && (
            <div className="p-2 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setFocusedIndex(0);
                  }}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  onClick={(event) => event.stopPropagation()}
                  onKeyDown={(event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      if (filteredOptions.length > 0) {
                        setFocusedIndex(0);
                        itemRefs.current[0]?.focus();
                      }
                    } else if (event.key === 'Enter') {
                      event.preventDefault();
                      if (
                        filteredOptions.length > 0 &&
                        focusedIndex >= 0 &&
                        filteredOptions[focusedIndex]
                      ) {
                        handleSelectOption(filteredOptions[focusedIndex].value);
                      } else if (filteredOptions.length > 0) {
                        handleSelectOption(filteredOptions[0].value);
                      }
                    } else if (event.key === 'Escape') {
                      event.preventDefault();
                      setIsOpen(false);
                      buttonRef.current?.focus();
                    }
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSearchQuery('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 rounded cursor-pointer"
                  >
                    <X className="size-3" />
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="max-h-60 overflow-y-auto p-1.5 space-y-0.5">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => {
                const isSelected = option.value === value;
                const isFocused = index === focusedIndex;

                return (
                  <button
                    key={option.value}
                    id={`${listboxId}-opt-${index}`}
                    data-testid={option.testId || `select-option-${option.value.toLowerCase()}`}
                    ref={(element) => {
                      itemRefs.current[index] = element;
                    }}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    tabIndex={-1}
                    onClick={() => handleSelectOption(option.value)}
                    onMouseEnter={() => setFocusedIndex(index)}
                    className={cn(
                      'w-full px-3 py-2 rounded-xl text-xs sm:text-sm flex items-center justify-between text-left transition-colors cursor-pointer focus:outline-none',
                      isSelected
                        ? 'font-semibold text-primary bg-primary/10 dark:bg-primary/20'
                        : isFocused
                          ? 'bg-slate-100 dark:bg-slate-800/80 text-slate-900 dark:text-slate-100'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60',
                    )}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      {option.icon}
                      <div className="truncate">
                        <span className="truncate block">{option.label}</span>
                        {option.description && (
                          <span className="text-[11px] text-slate-400 dark:text-slate-500 block truncate font-normal">
                            {option.description}
                          </span>
                        )}
                      </div>
                    </div>
                    {isSelected && (
                      <Check className="size-3.5 text-primary stroke-[2.5] shrink-0 ml-2" />
                    )}
                  </button>
                );
              })
            ) : (
              <div className="py-6 px-3 text-center text-xs text-slate-400 dark:text-slate-500">
                {emptySearchMessage}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Select;
