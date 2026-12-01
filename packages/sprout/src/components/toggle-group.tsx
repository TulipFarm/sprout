'use client';

import { createContext, useContext, type CSSProperties } from 'react';
import { Toggle as BaseToggle } from '@base-ui/react/toggle';
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group';
import { cn } from '../internal/classes.js';

export const toggleGroupVariantNames = ['default', 'outline'] as const;
export const toggleGroupSizeNames = ['md', 'sm', 'lg'] as const;

export type ToggleGroupVariant = (typeof toggleGroupVariantNames)[number];
export type ToggleGroupSize = (typeof toggleGroupSizeNames)[number];

interface ToggleGroupContextValue {
  variant: ToggleGroupVariant;
  size: ToggleGroupSize;
  spacing: number;
  orientation: 'horizontal' | 'vertical';
}

const ToggleGroupContext = createContext<ToggleGroupContextValue>({
  variant: 'default',
  size: 'md',
  spacing: 2,
  orientation: 'horizontal',
});

export interface ToggleGroupProps<Value extends string = string> extends BaseToggleGroup.Props<Value> {
  variant?: ToggleGroupVariant;
  size?: ToggleGroupSize;
  spacing?: number;
}

export function ToggleGroup<Value extends string = string>({
  className,
  style,
  variant = 'default',
  size = 'md',
  spacing = 2,
  orientation = 'horizontal',
  children,
  ...props
}: ToggleGroupProps<Value>) {
  const gap = { '--sprout-toggle-group-spacing': spacing } as CSSProperties;
  return (
    <BaseToggleGroup<Value>
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      orientation={orientation}
      {...props}
      style={
        typeof style === 'function'
          ? (state: BaseToggleGroup.State) => ({ ...gap, ...style(state) })
          : { ...gap, ...style }
      }
      className={
        typeof className === 'function'
          ? (state: BaseToggleGroup.State) => cn('sprout-toggle-group', className(state))
          : cn('sprout-toggle-group', className)
      }
    >
      <ToggleGroupContext.Provider value={{ variant, size, spacing, orientation }}>
        {children}
      </ToggleGroupContext.Provider>
    </BaseToggleGroup>
  );
}

export type ToggleGroupItemProps<Value extends string = string> = BaseToggle.Props<Value>;

export function ToggleGroupItem<Value extends string = string>({ className, ...props }: ToggleGroupItemProps<Value>) {
  const { variant, size, spacing, orientation } = useContext(ToggleGroupContext);
  const base = cn(
    'sprout-toggle-group-item',
    `sprout-toggle-group-item-${variant}`,
    `sprout-toggle-group-item-size-${size}`,
  );
  return (
    <BaseToggle<Value>
      data-slot="toggle-group-item"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      {...props}
      className={
        typeof className === 'function' ? (state: BaseToggle.State) => cn(base, className(state)) : cn(base, className)
      }
    />
  );
}
