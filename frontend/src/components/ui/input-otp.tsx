import * as React from 'react';
import { Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InputOTPContextValue {
  value: string;
  maxLength: number;
  activeIndex: number;
  isFocused: boolean;
  disabled: boolean;
  invalid: boolean;
  focusInput: () => void;
}

const InputOTPContext = React.createContext<InputOTPContextValue | null>(null);

export interface InputOTPProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  maxLength: number;
  value?: string;
  onChange?: (value: string) => void;
  onComplete?: (value: string) => void;
  containerClassName?: string;
  children: React.ReactNode;
}

/**
 * @description: Accessible shadcn-style one-time password input with single-input OTP autofill and paste support
 */
const InputOTP = React.forwardRef<HTMLInputElement, InputOTPProps>(
  (
    {
      className,
      containerClassName,
      maxLength,
      value = '',
      onChange,
      onComplete,
      disabled = false,
      autoFocus = false,
      children,
      'aria-invalid': ariaInvalid,
      ...props
    },
    ref,
  ) => {
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const [isFocused, setIsFocused] = React.useState(false);

    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    const sanitizedValue = value.replace(/\D/g, '').slice(0, maxLength);
    const activeIndex = Math.min(sanitizedValue.length, maxLength - 1);
    const invalid = ariaInvalid === true || ariaInvalid === 'true';

    const focusInput = React.useCallback(() => {
      if (!disabled) {
        inputRef.current?.focus();
      }
    }, [disabled]);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value.replace(/\D/g, '').slice(0, maxLength);
      onChange?.(next);
      if (next.length === maxLength) {
        onComplete?.(next);
      }
    };

    const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
      event.preventDefault();
      const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, maxLength);
      if (!pasted) return;
      onChange?.(pasted);
      if (pasted.length === maxLength) {
        onComplete?.(pasted);
      }
    };

    return (
      <InputOTPContext.Provider
        value={{
          value: sanitizedValue,
          maxLength,
          activeIndex,
          isFocused,
          disabled,
          invalid,
          focusInput,
        }}
      >
        <div
          data-slot="input-otp"
          onClick={focusInput}
          className={cn(
            'relative flex items-center justify-center gap-2 select-none has-[:disabled]:opacity-50',
            containerClassName,
          )}
        >
          <input
            ref={inputRef}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={maxLength}
            value={sanitizedValue}
            disabled={disabled}
            autoFocus={autoFocus}
            aria-invalid={ariaInvalid}
            onChange={handleChange}
            onPaste={handlePaste}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={cn(
              'absolute inset-0 z-10 h-full w-full cursor-text opacity-0 disabled:cursor-not-allowed',
              className,
            )}
            {...props}
          />
          {children}
        </div>
      </InputOTPContext.Provider>
    );
  },
);
InputOTP.displayName = 'InputOTP';

const InputOTPGroup = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="input-otp-group"
      className={cn('flex items-center', className)}
      {...props}
    />
  ),
);
InputOTPGroup.displayName = 'InputOTPGroup';

export interface InputOTPSlotProps extends React.ComponentPropsWithoutRef<'div'> {
  index: number;
}

const InputOTPSlot = React.forwardRef<HTMLDivElement, InputOTPSlotProps>(
  ({ index, className, ...props }, ref) => {
    const context = React.useContext(InputOTPContext);
    if (!context) {
      throw new Error('InputOTPSlot must be used within an InputOTP');
    }

    const char = context.value[index] ?? '';
    const isActive = context.isFocused && context.activeIndex === index;
    const hasFakeCaret = isActive && !char;

    return (
      <div
        ref={ref}
        data-slot="input-otp-slot"
        data-active={isActive}
        className={cn(
          'relative flex h-11 w-10 sm:h-12 sm:w-11 items-center justify-center border-y border-r border-input bg-background text-base font-semibold text-foreground transition-all first:rounded-l-lg first:border-l last:rounded-r-lg',
          isActive && 'z-10 border-ring ring-3 ring-ring/30',
          context.invalid && 'border-destructive ring-destructive/20',
          className,
        )}
        {...props}
      >
        {char}
        {hasFakeCaret && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-5 w-px animate-pulse bg-foreground duration-1000" />
          </div>
        )}
      </div>
    );
  },
);
InputOTPSlot.displayName = 'InputOTPSlot';

const InputOTPSeparator = React.forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      role="separator"
      data-slot="input-otp-separator"
      className={cn('text-muted-foreground', className)}
      {...props}
    >
      <Minus className="size-4" />
    </div>
  ),
);
InputOTPSeparator.displayName = 'InputOTPSeparator';

export { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator };
