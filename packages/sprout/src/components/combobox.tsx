'use client';

import { useRef } from 'react';
import { Combobox as ComboboxPrimitive } from '@base-ui/react/combobox';
import { CheckIcon, ChevronDownIcon, CloseIcon } from './icons.js';
import { cn, stateClassName } from '../internal/classes.js';
import { Button } from './button.js';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, type InputGroupSize } from './input-group.js';

export type ComboboxProps<Value, Multiple extends boolean | undefined = false> = ComboboxPrimitive.Root.Props<
  Value,
  Multiple
>;

export const Combobox = ComboboxPrimitive.Root;

export type ComboboxValueProps = ComboboxPrimitive.Value.Props;

export function ComboboxValue(props: ComboboxValueProps) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />;
}

export type ComboboxTriggerProps = ComboboxPrimitive.Trigger.Props;

export function ComboboxTrigger({ className, children, ...props }: ComboboxTriggerProps) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      aria-label={children == null ? 'Show options' : undefined}
      {...props}
      className={stateClassName<ComboboxPrimitive.Trigger.State>('sprout-combobox-trigger', className)}
    >
      {children}
      <ChevronDownIcon aria-hidden="true" className="sprout-combobox-trigger-icon" />
    </ComboboxPrimitive.Trigger>
  );
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      aria-label="Clear selection"
      render={<InputGroupButton variant="ghost" size="icon" />}
      {...props}
      className={stateClassName<ComboboxPrimitive.Clear.State>('sprout-combobox-clear', className)}
    >
      <CloseIcon aria-hidden="true" />
    </ComboboxPrimitive.Clear>
  );
}

export interface ComboboxInputProps extends Omit<ComboboxPrimitive.Input.Props, 'className' | 'size'> {
  className?: string;
  size?: InputGroupSize | null;
  showTrigger?: boolean;
  showClear?: boolean;
}

export function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  size,
  ...props
}: ComboboxInputProps) {
  return (
    <InputGroup size={size} className={cn('sprout-combobox-input-group', className)}>
      <ComboboxPrimitive.Input render={<InputGroupInput />} disabled={disabled} {...props} />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon"
            variant="ghost"
            render={<ComboboxTrigger />}
            data-slot="input-group-button"
            className="sprout-combobox-input-trigger"
            disabled={disabled}
          />
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  );
}

type PositionerProps = Pick<
  ComboboxPrimitive.Positioner.Props,
  'side' | 'align' | 'sideOffset' | 'alignOffset' | 'anchor'
>;

export interface ComboboxContentProps extends ComboboxPrimitive.Popup.Props, PositionerProps {}

export function ComboboxContent({
  className,
  side = 'bottom',
  sideOffset = 6,
  align = 'start',
  alignOffset = 0,
  anchor,
  ...props
}: ComboboxContentProps) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        className="sprout-combobox-positioner"
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        anchor={anchor}
        collisionPadding={8}
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          data-chips={!!anchor}
          {...props}
          className={stateClassName<ComboboxPrimitive.Popup.State>('sprout-combobox-content', className)}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}

export type ComboboxListProps = ComboboxPrimitive.List.Props;

export function ComboboxList({ className, ...props }: ComboboxListProps) {
  return (
    <ComboboxPrimitive.List
      data-slot="combobox-list"
      {...props}
      className={stateClassName<ComboboxPrimitive.List.State>('sprout-combobox-list', className)}
    />
  );
}

export type ComboboxItemProps = ComboboxPrimitive.Item.Props;

export function ComboboxItem({ className, children, ...props }: ComboboxItemProps) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      {...props}
      className={stateClassName<ComboboxPrimitive.Item.State>('sprout-combobox-item', className)}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator className="sprout-combobox-item-indicator" render={<span />}>
        <CheckIcon aria-hidden="true" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  );
}

export type ComboboxGroupProps = ComboboxPrimitive.Group.Props;

export function ComboboxGroup({ className, ...props }: ComboboxGroupProps) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      {...props}
      className={stateClassName<ComboboxPrimitive.Group.State>('sprout-combobox-group', className)}
    />
  );
}

export type ComboboxLabelProps = ComboboxPrimitive.GroupLabel.Props;

export function ComboboxLabel({ className, ...props }: ComboboxLabelProps) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      {...props}
      className={stateClassName<ComboboxPrimitive.GroupLabel.State>('sprout-combobox-label', className)}
    />
  );
}

export type ComboboxCollectionProps = ComboboxPrimitive.Collection.Props;

export function ComboboxCollection(props: ComboboxCollectionProps) {
  return <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />;
}

export type ComboboxEmptyProps = ComboboxPrimitive.Empty.Props;

export function ComboboxEmpty({ className, ...props }: ComboboxEmptyProps) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      {...props}
      className={stateClassName<ComboboxPrimitive.Empty.State>('sprout-combobox-empty', className)}
    />
  );
}

export type ComboboxSeparatorProps = ComboboxPrimitive.Separator.Props;

export function ComboboxSeparator({ className, ...props }: ComboboxSeparatorProps) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      {...props}
      className={stateClassName<ComboboxPrimitive.Separator.State>('sprout-combobox-separator', className)}
    />
  );
}

export interface ComboboxChipsProps extends ComboboxPrimitive.Chips.Props {
  size?: InputGroupSize | null;
}

export function ComboboxChips({ className, size, ...props }: ComboboxChipsProps) {
  const scale = size ?? 'md';
  return (
    <ComboboxPrimitive.Chips
      data-slot="combobox-chips"
      data-size={scale}
      {...props}
      className={stateClassName<ComboboxPrimitive.Chips.State>(
        cn('sprout-combobox-chips', `sprout-combobox-chips-size-${scale}`),
        className,
      )}
    />
  );
}

export interface ComboboxChipProps extends ComboboxPrimitive.Chip.Props {
  showRemove?: boolean;
}

export function ComboboxChip({ className, children, showRemove = true, ...props }: ComboboxChipProps) {
  return (
    <ComboboxPrimitive.Chip
      data-slot="combobox-chip"
      {...props}
      className={stateClassName<ComboboxPrimitive.Chip.State>('sprout-combobox-chip', className)}
    >
      {children}
      {showRemove && (
        <ComboboxPrimitive.ChipRemove
          aria-label={typeof children === 'string' ? `Remove ${children}` : 'Remove item'}
          render={<Button variant="ghost" size="icon-xs" />}
          className="sprout-combobox-chip-remove"
          data-slot="combobox-chip-remove"
        >
          <CloseIcon aria-hidden="true" />
        </ComboboxPrimitive.ChipRemove>
      )}
    </ComboboxPrimitive.Chip>
  );
}

export type ComboboxChipsInputProps = ComboboxPrimitive.Input.Props;

export function ComboboxChipsInput({ className, ...props }: ComboboxChipsInputProps) {
  return (
    <ComboboxPrimitive.Input
      data-slot="combobox-chip-input"
      {...props}
      className={stateClassName<ComboboxPrimitive.Input.State>('sprout-combobox-chips-input', className)}
    />
  );
}

export function useComboboxAnchor() {
  return useRef<HTMLDivElement | null>(null);
}
