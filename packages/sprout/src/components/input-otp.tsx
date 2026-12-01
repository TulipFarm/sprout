'use client';

import { createContext, useContext, useId, type ComponentProps, type ReactNode } from 'react';
import { OTPField } from '@base-ui/react/otp-field';
import { MinusIcon } from './icons.js';
import { cn, stateClassName } from '../internal/classes.js';

export const inputOTPSizeNames = ['md', 'sm', 'lg'] as const;
export type InputOTPSize = (typeof inputOTPSizeNames)[number];
export type InputOTPState = OTPField.Root.State;
export type InputOTPSlotState = OTPField.Input.State;

interface InputOTPContextValue {
  length: number;
  labelId: string | undefined;
  invalid: boolean;
}

const InputOTPContext = createContext<InputOTPContextValue | null>(null);

type Invalid = boolean | 'true' | 'false' | 'grammar' | 'spelling';

const isInvalid = (value: Invalid | undefined) => value === true || value === 'true';

export interface InputOTPProps extends Omit<OTPField.Root.Props, 'length' | 'aria-invalid' | 'children' | 'size'> {
  maxLength: number;
  size?: InputOTPSize | null;
  onChange?: ((value: string) => void) | undefined;
  'aria-invalid'?: Invalid | undefined;
  children?: ReactNode;
}

export function InputOTP({
  maxLength,
  size,
  onChange,
  onValueChange,
  className,
  children,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-invalid': ariaInvalid,
  validationType = 'numeric',
  ...props
}: InputOTPProps) {
  const generated = useId();
  const labelId = ariaLabelledBy ?? (ariaLabel ? `${generated}-label` : undefined);
  const invalid = isInvalid(ariaInvalid);
  const scale = size ?? 'md';
  return (
    <InputOTPContext.Provider value={{ length: maxLength, labelId, invalid }}>
      <OTPField.Root
        data-slot="input-otp"
        data-size={scale}
        data-invalid={invalid ? '' : undefined}
        length={maxLength}
        validationType={validationType}
        aria-labelledby={labelId}
        onValueChange={(value, details) => {
          onValueChange?.(value, details);
          onChange?.(value);
        }}
        {...props}
        className={stateClassName<InputOTPState>(cn('sprout-input-otp', `sprout-input-otp-size-${scale}`), className)}
      >
        {ariaLabel && !ariaLabelledBy ? (
          <span id={labelId} className="sprout-input-otp-sr-only">
            {ariaLabel}
          </span>
        ) : null}
        {children}
      </OTPField.Root>
    </InputOTPContext.Provider>
  );
}

export type InputOTPGroupProps = ComponentProps<'div'>;

export function InputOTPGroup({ className, ...props }: InputOTPGroupProps) {
  return <div data-slot="input-otp-group" {...props} className={cn('sprout-input-otp-group', className)} />;
}

export interface InputOTPSlotProps extends Omit<OTPField.Input.Props, 'aria-invalid'> {
  index: number;
  'aria-invalid'?: Invalid | undefined;
}

export function InputOTPSlot({
  index,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-invalid': ariaInvalid,
  ...props
}: InputOTPSlotProps) {
  const context = useContext(InputOTPContext);
  const length = context?.length ?? index + 1;
  const invalid = ariaInvalid === undefined ? context?.invalid : isInvalid(ariaInvalid);
  return (
    <OTPField.Input
      data-slot="input-otp-slot"
      data-index={index}
      aria-labelledby={ariaLabelledBy ?? (index === 0 ? context?.labelId : undefined)}
      aria-label={index === 0 ? undefined : (ariaLabel ?? `Character ${index + 1} of ${length}`)}
      aria-invalid={invalid || undefined}
      {...props}
      className={stateClassName<InputOTPSlotState>('sprout-input-otp-slot', className)}
    />
  );
}

export type InputOTPSeparatorProps = ComponentProps<typeof OTPField.Separator>;

export function InputOTPSeparator({ className, children, ...props }: InputOTPSeparatorProps) {
  return (
    <OTPField.Separator
      data-slot="input-otp-separator"
      orientation="vertical"
      {...props}
      className={stateClassName('sprout-input-otp-separator', className)}
    >
      {children ?? <MinusIcon aria-hidden="true" />}
    </OTPField.Separator>
  );
}
