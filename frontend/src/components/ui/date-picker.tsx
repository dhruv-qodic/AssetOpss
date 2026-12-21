import * as React from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { isValid, parseISO } from 'date-fns';
import { Calendar, type CalendarProps } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useThemeStore } from '@/store/useThemeStore';
import type { Matcher } from 'react-day-picker';

export interface DatePickerProps {
  /** Identifier for accessibility and label association */
  id?: string;
  /** Field name for forms */
  name?: string;
  /** Current date value (ISO YYYY-MM-DD string, DD-MM-YYYY string, or Date object) */
  value?: string | Date | null;
  /** Default date value if uncontrolled */
  defaultValue?: string | Date | null;
  /** Callback invoked when the selected date changes */
  onChange?: (value: string, event?: React.ChangeEvent<HTMLInputElement>) => void;
  /** Callback invoked on blur */
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  /** Whether the field is disabled */
  disabled?: boolean;
  /** Whether date selection is required */
  required?: boolean;
  /** Whether the input is read-only */
  readOnly?: boolean;
  /** Earliest selectable date */
  min?: string | Date;
  /** Latest selectable date */
  max?: string | Date;
  /** Custom placeholder */
  placeholder?: string;
  /** Root container className */
  className?: string;
  /** Input field className */
  inputClassName?: string;
  /** Earliest year in dropdown */
  fromYear?: number;
  /** Latest year in dropdown */
  toYear?: number;
  /** Dropdown layout for month/year switching */
  captionLayout?: 'dropdown' | 'label' | 'dropdown-months' | 'dropdown-years';
  /** Whether to show Today and Clear shortcut buttons */
  showShortcuts?: boolean;
  /** Whether date can be cleared */
  clearable?: boolean;
  /** Accessibility invalid status */
  'aria-invalid'?: boolean | 'grammar' | 'spelling';
  /** Accessibility description reference */
  'aria-describedby'?: string;
  /** Accessibility required status */
  'aria-required'?: boolean;
  /** Preferred popover placement side ('bottom' | 'top') */
  side?: 'bottom' | 'top';
  /** Preferred popover alignment relative to input ('start' | 'center' | 'end') */
  align?: 'start' | 'center' | 'end';
  /** Additional props passed to the underlying react-day-picker Calendar */
  calendarProps?: Omit<CalendarProps, 'mode' | 'selected' | 'onSelect'>;
}

/**
 * @description: Safely parses any date string or Date object into a local Date instance without timezone offset shift
 * @param {string | Date | null | undefined} value - Raw candidate date value
 * @returns {Date | undefined} Local Date object or undefined
 */
function parseDateValue(value: string | Date | null | undefined): Date | undefined {
  if (!value) return undefined;
  if (value instanceof Date) {
    return isValid(value) ? value : undefined;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return undefined;

    // Fast parse YYYY-MM-DD
    const isoParts = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
    if (isoParts) {
      const year = parseInt(isoParts[1], 10);
      const month = parseInt(isoParts[2], 10) - 1;
      const day = parseInt(isoParts[3], 10);
      const parsedDate = new Date(year, month, day);
      return isValid(parsedDate) ? parsedDate : undefined;
    }

    // Parse DD-MM-YYYY or DD/MM/YYYY
    const dmyParts = /^(\d{2})[-/](\d{2})[-/](\d{4})/.exec(trimmed);
    if (dmyParts) {
      const day = parseInt(dmyParts[1], 10);
      const month = parseInt(dmyParts[2], 10) - 1;
      const year = parseInt(dmyParts[3], 10);
      const parsedDate = new Date(year, month, day);
      return isValid(parsedDate) ? parsedDate : undefined;
    }

    const iso = parseISO(trimmed);
    if (isValid(iso)) return iso;

    const fallback = new Date(trimmed);
    return isValid(fallback) ? fallback : undefined;
  }
  return undefined;
}

/**
 * @description: Formats a Date object into a standard ISO YYYY-MM-DD string
 * @param {Date | undefined} date - Date object to format
 * @returns {string} ISO YYYY-MM-DD date string
 */
function formatDateToIso(date: Date | undefined): string {
  if (!date || !isValid(date)) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * @description: Accessible date picker component with dual calendar icons, popover calendar, and date formatting
 * @param {DatePickerProps} props - Component properties for date picker
 * @returns {JSX.Element} Interactive date picker input with popover calendar
 */
export const DatePicker = React.forwardRef<HTMLInputElement, DatePickerProps>(function DatePicker(
  {
    id,
    name,
    value: controlledValue,
    defaultValue,
    onChange,
    onBlur,
    disabled = false,
    required = false,
    readOnly = false,
    min,
    max,
    placeholder,
    className,
    inputClassName,
    fromYear = 1950,
    toYear = 2050,
    captionLayout = 'dropdown',
    showShortcuts = false,
    clearable = true,
    side = 'bottom',
    align = 'start',
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedBy,
    'aria-required': ariaRequired,
    calendarProps,
  },
  forwardedRef,
) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const localInputRef = React.useRef<HTMLInputElement | null>(null);
  const activeDateFormat = useThemeStore((state) => state.dateFormat);

  // Sync ref
  React.useImperativeHandle(forwardedRef, () => localInputRef.current as HTMLInputElement);

  // Parse initial or controlled value
  const isControlled = controlledValue !== undefined;
  const rawValue = isControlled ? controlledValue : defaultValue;
  const initialDate = React.useMemo(() => parseDateValue(rawValue), [rawValue]);

  const [isOpen, setIsOpen] = React.useState(false);
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(initialDate);
  const [calendarMonth, setCalendarMonth] = React.useState<Date>(initialDate || new Date());
  const [inputValue, setInputValue] = React.useState<string>(
    typeof rawValue === 'string' ? rawValue : formatDateToIso(initialDate),
  );

  // Keep internal state in sync with controlled value prop
  React.useEffect(() => {
    if (isControlled) {
      const parsed = parseDateValue(controlledValue);
      setSelectedDate(parsed);
      const formatted =
        typeof controlledValue === 'string' ? controlledValue : formatDateToIso(parsed);
      setInputValue(formatted);
      if (parsed) {
        setCalendarMonth(parsed);
      }
    }
  }, [controlledValue, isControlled]);

  // Construct min/max date constraints for react-day-picker
  const minDate = React.useMemo(() => parseDateValue(min), [min]);
  const maxDate = React.useMemo(() => parseDateValue(max), [max]);
  const minIso = React.useMemo(
    () => (typeof min === 'string' ? min : formatDateToIso(minDate)),
    [min, minDate],
  );
  const maxIso = React.useMemo(
    () => (typeof max === 'string' ? max : formatDateToIso(maxDate)),
    [max, maxDate],
  );

  const disabledMatchers = React.useMemo<Matcher[]>(() => {
    const matchers: Matcher[] = [];
    if (minDate) {
      matchers.push({ before: minDate });
    }
    if (maxDate) {
      matchers.push({ after: maxDate });
    }
    return matchers;
  }, [minDate, maxDate]);

  /**
   * Dispatches change event to parent / React Hook Form.
   */
  const triggerChange = React.useCallback(
    (isoString: string) => {
      setInputValue(isoString);
      if (onChange) {
        if (localInputRef.current) {
          localInputRef.current.value = isoString;
          const syntheticEvent = {
            target: localInputRef.current,
            currentTarget: localInputRef.current,
          } as unknown as React.ChangeEvent<HTMLInputElement>;
          onChange(isoString, syntheticEvent);
        } else {
          onChange(isoString);
        }
      }
    },
    [onChange],
  );

  /**
   * Day cell click in calendar.
   */
  const handleDateSelect = (date: Date | undefined) => {
    if (disabled || readOnly) return;
    if (date) {
      setSelectedDate(date);
      setCalendarMonth(date);
      const iso = formatDateToIso(date);
      triggerChange(iso);
      setIsOpen(false);
    } else if (clearable && !required) {
      setSelectedDate(undefined);
      triggerChange('');
      setIsOpen(false);
    }
  };

  /**
   * Manual input change (typing or test fireEvent).
   */
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const rawInputValue = event.target.value;
    setInputValue(rawInputValue);

    const parsed = parseDateValue(rawInputValue);
    if (parsed) {
      setSelectedDate(parsed);
      setCalendarMonth(parsed);
    } else {
      setSelectedDate(undefined);
    }

    if (onChange) {
      onChange(rawInputValue, event);
    }
  };

  /**
   * Quick "Today" shortcut.
   */
  const handleToday = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const today = new Date();
    setSelectedDate(today);
    setCalendarMonth(today);
    triggerChange(formatDateToIso(today));
    setIsOpen(false);
  };

  /**
   * Quick "Clear" shortcut.
   */
  const handleClear = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setSelectedDate(undefined);
    triggerChange('');
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <div ref={containerRef} className={cn('relative flex items-center w-full', className)}>
        {/* Left decorative Calendar icon matching the reference design */}
        <CalendarIcon
          className="size-4 text-slate-700 dark:text-slate-300 absolute left-3.5 pointer-events-none z-10"
          aria-hidden="true"
        />

        <Input
          ref={localInputRef}
          id={id}
          name={name}
          type="text"
          value={inputValue}
          placeholder={placeholder || activeDateFormat}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          min={minIso || undefined}
          max={maxIso || undefined}
          onChange={handleInputChange}
          onBlur={onBlur}
          onClick={() => {
            if (!disabled && !readOnly) {
              setIsOpen(true);
            }
          }}
          onKeyDown={(event) => {
            if ((event.key === 'ArrowDown' || event.key === 'Enter') && !isOpen) {
              if (!disabled && !readOnly) {
                setIsOpen(true);
              }
            }
          }}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          aria-required={ariaRequired ?? (required ? true : undefined)}
          className={cn(
            'h-10 pl-10 pr-10 text-sm font-medium rounded-xl transition-all cursor-pointer bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100',
            isOpen
              ? 'border-2 border-primary ring-0 shadow-xs'
              : 'border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600',
            ariaInvalid && 'border-red-400 dark:border-red-500 focus-visible:ring-red-400/20',
            inputClassName,
          )}
        />

        <PopoverTrigger asChild>
          <button
            type="button"
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation();
              if (!disabled && !readOnly) {
                setIsOpen((previousOpen) => !previousOpen);
              }
            }}
            tabIndex={-1}
            aria-label={inputValue ? `Change date (${inputValue})` : 'Choose date'}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-700 dark:text-slate-300 hover:text-primary dark:hover:text-primary transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed p-0.5 rounded-md"
          >
            <CalendarIcon className="size-4" />
          </button>
        </PopoverTrigger>

        <PopoverContent
          anchor={containerRef}
          align={align}
          side={side}
          sideOffset={8}
          collisionPadding={8}
          className="w-auto p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-200/60 dark:shadow-slate-950/60 relative overflow-visible group/popover"
        >
          {/* Caret arrow pointing to the input field matching reference design */}
          <div
            className="absolute left-5 size-3 bg-white dark:bg-slate-900 rotate-45 z-20 pointer-events-none -top-1.5 border-t border-l border-slate-200/80 dark:border-slate-800 group-data-[side=bottom]/popover:-top-1.5 group-data-[side=bottom]/popover:border-t group-data-[side=bottom]/popover:border-l group-data-[side=bottom]/popover:border-b-0 group-data-[side=bottom]/popover:border-r-0 group-data-[side=top]/popover:top-auto group-data-[side=top]/popover:-bottom-1.5 group-data-[side=top]/popover:border-t-0 group-data-[side=top]/popover:border-l-0 group-data-[side=top]/popover:border-b group-data-[side=top]/popover:border-r"
            aria-hidden="true"
          />

          <Calendar
            {...calendarProps}
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            month={calendarMonth}
            onMonthChange={setCalendarMonth}
            fromYear={fromYear}
            toYear={toYear}
            captionLayout={captionLayout}
            disabled={disabledMatchers.length > 0 ? disabledMatchers : undefined}
          />

          {showShortcuts && (
            <div className="flex items-center justify-between px-2 pt-3 mt-2 border-t border-slate-100 dark:border-slate-800 bg-transparent gap-2">
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={handleToday}
                className="text-xs font-semibold text-primary hover:bg-primary/10 hover:text-primary transition-colors"
              >
                Today
              </Button>
              {clearable && !required && (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  onClick={handleClear}
                  className="text-xs font-semibold text-slate-500 hover:text-destructive hover:bg-destructive/10 transition-colors"
                >
                  Clear
                </Button>
              )}
            </div>
          )}
        </PopoverContent>
      </div>
    </Popover>
  );
});

export default DatePicker;
