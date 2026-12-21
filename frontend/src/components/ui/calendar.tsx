import {
  DayPicker,
  type DayPickerProps,
  type DropdownProps,
  type ChevronProps,
  getDefaultClassNames,
} from 'react-day-picker';
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export type CalendarProps = DayPickerProps & {
  className?: string;
  classNames?: Partial<ReturnType<typeof getDefaultClassNames>>;
  fromYear?: number;
  toYear?: number;
};

const WEEKDAY_NAMES = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

/**
 * @description: Custom Chevron navigation icon using Lucide icons for month transitions
 * @param {ChevronProps} props - Chevron component properties
 * @returns {JSX.Element} Chevron icon element
 */
function CalendarChevron({ orientation, className, ...props }: ChevronProps) {
  const iconProps = {
    className: cn(
      'size-5 stroke-[2.2] text-slate-800 dark:text-slate-200 transition-colors',
      className,
    ),
    'aria-hidden': true,
    ...props,
  };

  if (orientation === 'left') {
    return <ChevronLeft {...iconProps} />;
  }
  if (orientation === 'right') {
    return <ChevronRight {...iconProps} />;
  }
  if (orientation === 'up') {
    return <ChevronUp {...iconProps} className={cn('size-4', className)} />;
  }
  return <ChevronDown {...iconProps} className={cn('size-4 stroke-[2.5]', className)} />;
}

/**
 * @description: Accessible dropdown component rendering month and year selector
 * @param {DropdownProps} props - Dropdown component properties
 * @returns {JSX.Element} Dropdown selector element
 */
function CalendarDropdown(props: DropdownProps) {
  const { options, className, 'aria-label': ariaLabel, ...selectProps } = props;
  const isYear = ariaLabel?.toLowerCase().includes('year');
  const selectedOption = options?.find(({ value }) => value === selectProps.value);

  return (
    <span className="relative inline-flex items-center">
      {/* Native select overlay for smooth dropdown interaction and full accessibility */}
      <select
        aria-label={ariaLabel}
        className={cn(
          'absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 text-base',
          className,
        )}
        {...selectProps}
      >
        {options?.map(({ value, label, disabled }) => (
          <option key={value} value={value} disabled={disabled}>
            {label}
          </option>
        ))}
      </select>

      {/* Styled label matching the exact bold "Month Year v" caption in the reference image */}
      <span className="inline-flex items-center text-base font-bold text-slate-900 dark:text-slate-100 hover:text-primary transition-colors cursor-pointer select-none">
        <span>{selectedOption?.label}</span>
        {isYear && (
          <ChevronDown
            className="size-4 stroke-[2.5] text-slate-800 dark:text-slate-200 ml-1.5 transition-transform"
            aria-hidden="true"
          />
        )}
      </span>
    </span>
  );
}

/**
 * @description: Interactive date calendar picker component integrating react-day-picker with custom theming
 * @param {CalendarProps} props - Calendar picker properties
 * @returns {JSX.Element} Rendered interactive calendar
 */
export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  fromYear = 1950,
  toYear = 2050,
  startMonth,
  endMonth,
  components,
  formatters,
  captionLayout = 'dropdown',
  ...props
}: CalendarProps) {
  const resolvedStartMonth = startMonth ?? new Date(fromYear, 0);
  const resolvedEndMonth = endMonth ?? new Date(toYear, 11);

  return (
    <div
      className={cn(
        'relative w-full max-w-[320px] select-none text-slate-900 dark:text-slate-100',
        className,
      )}
    >
      <DayPicker
        showOutsideDays={showOutsideDays}
        captionLayout={captionLayout}
        startMonth={resolvedStartMonth}
        endMonth={resolvedEndMonth}
        formatters={{
          formatWeekdayName: (day) => WEEKDAY_NAMES[day.getDay()] ?? '',
          formatCaption: (date) => format(date, 'MMMM yyyy'),
          ...formatters,
        }}
        classNames={{
          root: 'rdp-root relative p-1 bg-transparent select-none',
          months: 'flex flex-col',
          month: 'space-y-3',
          month_caption: 'flex items-center justify-center h-9 px-8 relative mb-2',
          caption_label:
            'inline-flex items-center gap-1.5 text-base font-bold text-slate-900 dark:text-white hover:text-primary transition-colors cursor-pointer',
          dropdowns: 'flex items-center gap-1.5 z-10',
          dropdown: 'rdp-dropdown',
          dropdown_root: 'rdp-dropdown_root relative inline-flex items-center',
          nav: 'flex items-center justify-between w-full absolute inset-x-0 top-0 h-9 z-10 pointer-events-none px-1',
          button_previous: cn(
            'pointer-events-auto size-8 p-0 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800',
            'text-slate-800 dark:text-slate-200 flex items-center justify-center transition-colors',
            'disabled:opacity-30 disabled:pointer-events-none cursor-pointer',
          ),
          button_next: cn(
            'pointer-events-auto size-8 p-0 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800',
            'text-slate-800 dark:text-slate-200 flex items-center justify-center transition-colors',
            'disabled:opacity-30 disabled:pointer-events-none cursor-pointer',
          ),
          month_grid: 'w-full border-collapse',
          weekdays: 'grid grid-cols-7 mb-2',
          weekday: 'text-slate-500 dark:text-slate-400 font-medium text-sm text-center py-1',
          week: 'grid grid-cols-7 mt-1',
          day: 'size-10 text-center text-sm p-0 flex items-center justify-center relative',
          day_button: cn(
            'size-10 p-0 font-medium text-sm flex items-center justify-center transition-all cursor-pointer',
            'text-slate-900 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
            'aria-selected:opacity-100',
          ),
          selected: cn(
            'rdp-selected !bg-primary !text-white !rounded-full font-semibold shadow-xs',
            'hover:!bg-primary/90 hover:!text-white focus:!bg-primary focus:!text-white',
          ),
          today: cn(
            'rdp-today !bg-blue-50 dark:!bg-blue-950/60 !text-slate-900 dark:!text-slate-100 !rounded-xl font-medium',
            'aria-selected:!bg-primary aria-selected:!text-white aria-selected:!rounded-full',
          ),
          outside:
            'rdp-outside !text-slate-300 dark:!text-slate-600 font-normal hover:!bg-transparent cursor-default',
          disabled:
            'rdp-disabled !text-slate-200 dark:!text-slate-700 opacity-40 cursor-not-allowed hover:!bg-transparent pointer-events-none line-through',
          hidden: 'invisible',
          ...classNames,
        }}
        components={{
          Chevron: CalendarChevron,
          Dropdown: CalendarDropdown,
          ...components,
        }}
        {...props}
      />
    </div>
  );
}

export default Calendar;
