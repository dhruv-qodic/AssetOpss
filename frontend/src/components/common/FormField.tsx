import React, { useId } from 'react';
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
  type PathValue,
  type RegisterOptions,
} from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/date-picker';
import { Label } from '@/components/ui/label';
import { FormMessage } from '@/components/ui/form-message';
import { cn } from '@/lib/utils';
import { FormSelectField, type FormSelectFieldProps } from '@/components/common/FormSelectField';
import {
  FormTextareaField,
  type FormTextareaFieldProps,
} from '@/components/common/FormTextareaField';
import {
  FORM_FIELD_CONSTANTS,
  FORM_FIELD_STYLES,
} from '@/components/common/constants/FormField.constants';

export {
  FormMessage,
  FormSelectField,
  FormTextareaField,
  type FormSelectFieldProps,
  type FormTextareaFieldProps,
};

export interface FormLabelProps extends React.ComponentProps<'label'> {
  required?: boolean;
  icon?: React.ReactNode;
}

/**
 * @description: Accessible form label component with optional required asterisk and icon
 * @param {FormLabelProps} props - Component properties
 * @returns {JSX.Element} Rendered form label
 */
export function FormLabel({ className, children, required, icon, ...props }: FormLabelProps) {
  return (
    <Label className={cn(FORM_FIELD_STYLES.LABEL_CONTAINER, className)} {...props}>
      {icon && <span className="shrink-0 text-slate-400">{icon}</span>}
      {children && <span>{children}</span>}
      {required && (
        <span className="text-red-500 font-bold" aria-hidden="true">
          {FORM_FIELD_CONSTANTS.REQUIRED_ASTERISK}
        </span>
      )}
    </Label>
  );
}

export interface FormHelperTextProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children?: React.ReactNode;
}

/**
 * @description: Muted helper caption displayed beneath form fields
 * @param {FormHelperTextProps} props - Component properties
 * @returns {JSX.Element | null} Form helper paragraph or null
 */
export function FormHelperText({ className, children, id, ...props }: FormHelperTextProps) {
  if (!children) return null;
  return (
    <p id={id} className={cn(FORM_FIELD_STYLES.HELPER_TEXT, className)} {...props}>
      {children}
    </p>
  );
}

export interface FormFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> extends Omit<React.ComponentProps<'input'>, 'name' | 'defaultValue'> {
  name: TName;
  control: Control<TFieldValues>;
  rules?: RegisterOptions<TFieldValues, TName>;
  defaultValue?: PathValue<TFieldValues, TName>;
  label?: React.ReactNode;
  labelIcon?: React.ReactNode;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  helperText?: React.ReactNode;
  error?: string;
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  render?: (params: {
    field: ReturnType<typeof useController<TFieldValues, TName>>['field'];
    fieldState: ReturnType<typeof useController<TFieldValues, TName>>['fieldState'];
    id: string;
    hasError: boolean;
    errorMessage?: string;
  }) => React.ReactNode;
}

/**
 * @description: Standardized, accessible form field component integrating React Hook Form,
 * Zod validation error presentation, and consistent UI/UX styling across AssetOps.
 * @param {FormFieldProps<TFieldValues, TName>} props - Form field properties
 * @returns {JSX.Element} Controlled form field component
 */
export function FormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  name,
  control,
  rules,
  defaultValue,
  label,
  labelIcon,
  startIcon,
  endIcon,
  helperText,
  error: explicitError,
  className,
  inputClassName,
  labelClassName,
  id: customId,
  type = FORM_FIELD_CONSTANTS.DEFAULT_INPUT_TYPE,
  placeholder,
  required,
  disabled,
  readOnly,
  render,
  onChange: customOnChange,
  ...inputProps
}: FormFieldProps<TFieldValues, TName>) {
  const generatedId = useId();
  const inputId = customId || `${name}-${generatedId}`;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const { field, fieldState } = useController({
    name,
    control,
    rules,
    defaultValue,
  });

  const errorMessage = explicitError || fieldState.error?.message;
  const hasError = Boolean(errorMessage);

  const describedBy =
    [hasError ? errorId : null, helperText ? helperId : null].filter(Boolean).join(' ') ||
    undefined;

  if (render) {
    return (
      <div className={cn('space-y-1 text-left', className)}>
        {label && (
          <FormLabel
            htmlFor={inputId}
            icon={labelIcon}
            required={required}
            className={labelClassName}
          >
            {label}
          </FormLabel>
        )}
        {render({
          field,
          fieldState,
          id: inputId,
          hasError,
          errorMessage,
        })}
        {helperText && !hasError && <FormHelperText id={helperId}>{helperText}</FormHelperText>}
        {hasError && <FormMessage id={errorId}>{errorMessage}</FormMessage>}
      </div>
    );
  }

  const isNumber = type === 'number';
  const isDate = type === 'date';

  // Handle number representation: null/undefined to empty string to avoid uncontrolled warning
  const displayValue =
    field.value === undefined || field.value === null
      ? ''
      : isNumber && typeof field.value === 'number' && Number.isNaN(field.value)
        ? ''
        : field.value;

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (isNumber) {
      const rawValue = event.target.value;
      if (rawValue === '') {
        field.onChange(undefined);
      } else {
        const parsedValue = Number(rawValue);
        field.onChange(Number.isNaN(parsedValue) ? rawValue : parsedValue);
      }
    } else {
      field.onChange(event);
    }
    customOnChange?.(event);
  };

  const hasStartIcon = Boolean(startIcon);
  const hasEndIcon = Boolean(endIcon);

  return (
    <div className={cn('space-y-1 text-left', className)}>
      {label && (
        <FormLabel
          htmlFor={inputId}
          icon={labelIcon}
          required={required}
          className={labelClassName}
        >
          {label}
        </FormLabel>
      )}

      <div className={cn('relative', (hasStartIcon || hasEndIcon) && 'flex items-center')}>
        {startIcon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none flex items-center justify-center z-10">
            {startIcon}
          </div>
        )}

        {isDate ? (
          <DatePicker
            id={inputId}
            name={field.name}
            ref={field.ref}
            value={displayValue}
            onChange={(dateValue, event) => {
              field.onChange(dateValue);
              if (event) {
                customOnChange?.(event);
              } else {
                const syntheticEvent = {
                  target: { name: field.name, value: dateValue },
                } as unknown as React.ChangeEvent<HTMLInputElement>;
                customOnChange?.(syntheticEvent);
              }
            }}
            onBlur={field.onBlur}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            placeholder={placeholder}
            min={inputProps.min as string | Date | undefined}
            max={inputProps.max as string | Date | undefined}
            aria-invalid={hasError ? true : undefined}
            aria-required={required ? true : undefined}
            aria-describedby={describedBy}
            inputClassName={cn(
              'h-9 text-xs sm:text-sm rounded-md transition-colors',
              hasStartIcon && 'pl-9.5',
              hasEndIcon && 'pr-9.5',
              hasError &&
                'border-red-400 focus-visible:ring-red-400/20 focus-visible:border-red-500 aria-invalid:border-red-400',
              inputClassName,
            )}
          />
        ) : (
          <Input
            id={inputId}
            name={field.name}
            ref={field.ref}
            type={type}
            placeholder={placeholder}
            value={displayValue}
            onChange={handleInputChange}
            onBlur={field.onBlur}
            disabled={disabled}
            readOnly={readOnly}
            aria-invalid={hasError ? true : undefined}
            aria-required={required ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'h-9 text-xs sm:text-sm rounded-md transition-colors',
              hasStartIcon && 'pl-9.5',
              hasEndIcon && 'pr-9.5',
              hasError &&
                'border-red-400 focus-visible:ring-red-400/20 focus-visible:border-red-500 aria-invalid:border-red-400',
              inputClassName,
            )}
            {...inputProps}
          />
        )}

        {endIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 flex items-center justify-center">
            {endIcon}
          </div>
        )}
      </div>

      {helperText && !hasError && <FormHelperText id={helperId}>{helperText}</FormHelperText>}
      {hasError && <FormMessage id={errorId}>{errorMessage}</FormMessage>}
    </div>
  );
}

export default FormField;
