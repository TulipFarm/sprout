'use client';

import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { CheckIcon, MinusIcon } from './icons.js';
import { cn, stateClassName } from '../internal/classes.js';
import { useFieldsetDisabled } from '../internal/fieldset.js';

export const checkboxVariantNames = ['default', 'neutral'] as const;

export type CheckboxVariant = (typeof checkboxVariantNames)[number];

export interface CheckboxProps extends BaseCheckbox.Root.Props {
  variant?: CheckboxVariant | undefined;
}

export function Checkbox({
  variant = 'default',
  indeterminate = false,
  className,
  disabled,
  ref,
  ...props
}: CheckboxProps) {
  const [fieldsetDisabled, fieldsetRef] = useFieldsetDisabled(ref);
  return (
    <BaseCheckbox.Root
      data-slot="checkbox"
      data-variant={variant}
      indeterminate={indeterminate}
      {...props}
      ref={fieldsetRef}
      disabled={disabled || fieldsetDisabled}
      className={stateClassName<BaseCheckbox.Root.State>(
        cn('sprout-checkbox', `sprout-checkbox-variant-${variant}`),
        className,
      )}
    >
      <BaseCheckbox.Indicator data-slot="checkbox-indicator" className="sprout-checkbox-indicator">
        {indeterminate ? <MinusIcon aria-hidden="true" /> : <CheckIcon aria-hidden="true" />}
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
}
