import React, { useId } from 'react';
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
  type PathValue,
  type RegisterOptions,
} from 'react-hook-form';
import { FormLabel, FormHelperText } from '@/components/common/FormField';
import { FormMessage } from '@/components/ui/form-message';
import { cn } from '@/lib/utils';
import { FORM_FIELD_CONSTANTS } from '@/components/common/constants/FormField.constants';

export interface FormTextareaFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> extends Omit<React.ComponentProps<'textarea'>, 'name' | 'defaultValue'> {
  name: TName;
  control: Control<TFieldValues>;
  rules?: RegisterOptions<TFieldValues, TName>;
  defaultValue?: PathValue<TFieldValues, TName>;
  label?: React.ReactNode;
  labelIcon?: React.ReactNode;
  helperText?: React.ReactNode;
  error?: string;
  className?: string;
  textareaClassName?: string;
  labelClassName?: string;
}

/**
 * @description: Standardized reusable textarea form field integrating React Hook Form,
 * accessible labels, and Zod error message display.
 * @param {FormTextareaFieldProps<TFieldValues, TName>} props - Textarea field properties
 * @returns {JSX.Element} Controlled textarea field component
 */
export function FormTextareaField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  name,
  control,
  rules,
  defaultValue,
  label,
  labelIcon,
  helperText,
  error: explicitError,
  className,
  textareaClassName,
  labelClassName,
  id: customId,
  placeholder,
  rows = FORM_FIELD_CONSTANTS.DEFAULT_TEXTAREA_ROWS,
  required,
  disabled,
  readOnly,
  ...textareaProps
}: FormTextareaFieldProps<TFieldValues, TName>) {
  const generatedId = useId();
  const textareaId = customId || `${name}-${generatedId}`;
  const errorId = `${textareaId}-error`;
  const helperId = `${textareaId}-helper`;

  const {
    field,
    fieldState: { error: fieldError },
  } = useController({
    name,
    control,
    rules,
    defaultValue,
  });

  const errorMessage = explicitError || fieldError?.message;
  const hasError = Boolean(errorMessage);

  const describedBy =
    [hasError ? errorId : null, helperText ? helperId : null].filter(Boolean).join(' ') ||
    undefined;

  return (
    <div className={cn('space-y-1 text-left', className)}>
      {label && (
        <FormLabel
          htmlFor={textareaId}
          icon={labelIcon}
          required={required}
          className={labelClassName}
        >
          {label}
        </FormLabel>
      )}

      <textarea
        id={textareaId}
        name={field.name}
        ref={field.ref}
        value={field.value ?? ''}
        onChange={field.onChange}
        onBlur={field.onBlur}
        rows={rows}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={hasError ? true : undefined}
        aria-required={required ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'w-full px-3 py-2 rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors',
          hasError &&
            'border-red-400 focus:ring-red-400/20 focus:border-red-500 aria-invalid:border-red-400',
          textareaClassName,
        )}
        {...textareaProps}
      />

      {helperText && !hasError && <FormHelperText id={helperId}>{helperText}</FormHelperText>}
      {hasError && <FormMessage id={errorId}>{errorMessage}</FormMessage>}
    </div>
  );
}

export default FormTextareaField;
