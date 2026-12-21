import React, { useId } from 'react';
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
  type PathValue,
  type RegisterOptions,
} from 'react-hook-form';
import { Select } from '@/components/ui/select';
import { FormLabel, FormHelperText } from '@/components/common/FormField';
import { FormMessage } from '@/components/ui/form-message';
import { cn } from '@/lib/utils';

export interface FormSelectFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
> {
  name: TName;
  control: Control<TFieldValues>;
  options: { label: string; value: string; icon?: React.ReactNode }[];
  placeholder?: string;
  label?: React.ReactNode;
  labelIcon?: React.ReactNode;
  required?: boolean;
  disabled?: boolean;
  helperText?: React.ReactNode;
  error?: string;
  className?: string;
  selectClassName?: string;
  labelClassName?: string;
  id?: string;
  'data-testid'?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  rules?: RegisterOptions<TFieldValues, TName>;
  defaultValue?: PathValue<TFieldValues, TName>;
}

/**
 * @description: Standardized reusable select dropdown form field integrating React Hook Form,
 * accessible labels, and Zod error message display.
 * @param {FormSelectFieldProps<TFieldValues, TName>} props - Select field properties
 * @returns {JSX.Element} Controlled select field component
 */
export function FormSelectField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
>({
  name,
  control,
  options,
  placeholder,
  label,
  labelIcon,
  required,
  disabled,
  helperText,
  error: explicitError,
  className,
  selectClassName,
  labelClassName,
  id: customId,
  'data-testid': testId,
  searchable,
  searchPlaceholder,
  rules,
  defaultValue,
}: FormSelectFieldProps<TFieldValues, TName>) {
  const generatedId = useId();
  const selectId = customId || `${name}-${generatedId}`;
  const errorId = `${selectId}-error`;
  const helperId = `${selectId}-helper`;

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

  return (
    <div className={cn('space-y-1 text-left', className)}>
      {label && (
        <FormLabel
          htmlFor={selectId}
          icon={labelIcon}
          required={required}
          className={labelClassName}
        >
          {label}
        </FormLabel>
      )}

      <Select
        id={selectId}
        data-testid={testId}
        value={field.value || ''}
        onValueChange={field.onChange}
        options={options}
        placeholder={placeholder}
        disabled={disabled}
        searchable={searchable}
        searchPlaceholder={searchPlaceholder}
        hasError={hasError}
        className={cn(
          hasError && 'border-red-400 focus-visible:ring-red-400/20 focus-visible:border-red-500',
          selectClassName,
        )}
      />

      {helperText && !hasError && <FormHelperText id={helperId}>{helperText}</FormHelperText>}
      {hasError && <FormMessage id={errorId}>{errorMessage}</FormMessage>}
    </div>
  );
}

export default FormSelectField;
