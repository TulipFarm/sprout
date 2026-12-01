'use client';

import { Toggle as BaseToggle } from '@base-ui/react/toggle';
import { cn, stateClassName } from '../internal/classes.js';

export const toggleVariantNames = ['default', 'outline'] as const;
export const toggleSizeNames = ['md', 'sm', 'lg'] as const;

export type ToggleVariant = (typeof toggleVariantNames)[number];
export type ToggleSize = (typeof toggleSizeNames)[number];

export interface ToggleVariantOptions {
  variant?: ToggleVariant | null;
  size?: ToggleSize | null;
  className?: string;
}

export function toggleVariants({ variant, size, className }: ToggleVariantOptions = {}) {
  return cn(
    'sprout-toggle',
    `sprout-toggle-variant-${variant ?? 'default'}`,
    `sprout-toggle-size-${size ?? 'md'}`,
    className,
  );
}

export interface ToggleProps<Value extends string = string> extends BaseToggle.Props<Value> {
  variant?: ToggleVariant | null;
  size?: ToggleSize | null;
}

export function Toggle<Value extends string = string>({ variant, size, className, ...props }: ToggleProps<Value>) {
  return (
    <BaseToggle<Value>
      data-slot="toggle"
      data-variant={variant ?? 'default'}
      data-size={size ?? 'md'}
      {...props}
      className={stateClassName<BaseToggle.State>(toggleVariants({ variant, size }), className)}
    />
  );
}
