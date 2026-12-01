'use client';

import type { ComponentProps, MouseEvent } from 'react';
import { cn } from '../internal/classes.js';
import { Button, type ButtonProps } from './button.js';
import { Input, type InputProps } from './input.js';
import { Textarea, type TextareaProps } from './textarea.js';

export const inputGroupSizeNames = ['md', 'sm', 'lg'] as const;
export const inputGroupVariantNames = ['default', 'composer', 'question-composer'] as const;
export const inputGroupAddonAlignNames = ['inline-start', 'inline-end', 'block-start', 'block-end'] as const;
export const inputGroupButtonSizeNames = ['md', 'icon'] as const;

export type InputGroupSize = (typeof inputGroupSizeNames)[number];
export type InputGroupVariant = (typeof inputGroupVariantNames)[number];
export type InputGroupAddonAlign = (typeof inputGroupAddonAlignNames)[number];
export type InputGroupButtonSize = (typeof inputGroupButtonSizeNames)[number];

export interface InputGroupProps extends ComponentProps<'div'> {
  size?: InputGroupSize | null;
  variant?: InputGroupVariant | null;
}

export function InputGroup({ size, variant, className, ...props }: InputGroupProps) {
  const scale = size ?? 'md';
  const kind = variant ?? 'default';
  return (
    <div
      data-slot="input-group"
      role="group"
      data-size={scale}
      data-variant={kind}
      {...props}
      className={cn(
        'sprout-input-group',
        `sprout-input-group-size-${scale}`,
        `sprout-input-group-variant-${kind}`,
        className,
      )}
    />
  );
}

export interface InputGroupAddonProps extends ComponentProps<'div'> {
  align?: InputGroupAddonAlign | null;
}

const controlSelector = '[data-slot="input-group-control"], input, textarea, [contenteditable="true"]';

export function InputGroupAddon({ align, className, onClick, ...props }: InputGroupAddonProps) {
  const side = align ?? 'inline-start';
  const focusControl = (event: MouseEvent<HTMLDivElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const target = event.target as HTMLElement;
    if (target.closest("button, a[href], [role='button'], input, textarea")) return;
    const control = event.currentTarget.parentElement?.querySelector<HTMLElement>(controlSelector);
    if (!control || control.matches(':disabled')) return;
    control.focus();
  };
  return (
    <div
      role="group"
      data-slot="input-group-addon"
      data-align={side}
      {...props}
      onClick={focusControl}
      className={cn('sprout-input-group-addon', `sprout-input-group-addon-align-${side}`, className)}
    />
  );
}

export interface InputGroupButtonProps extends Omit<ButtonProps, 'size' | 'type'> {
  size?: InputGroupButtonSize | null;
  type?: 'button' | 'submit' | 'reset';
}

export function InputGroupButton({ size, variant, type = 'button', className, ...props }: InputGroupButtonProps) {
  const scale = size ?? 'md';
  const kind = variant ?? 'ghost';
  return (
    <Button
      type={type}
      variant={kind}
      data-size={scale}
      data-variant={kind}
      {...props}
      className={state =>
        cn(
          'sprout-input-group-button',
          `sprout-input-group-button-size-${scale}`,
          typeof className === 'function' ? className(state) : className,
        )
      }
    />
  );
}

export type InputGroupTextProps = ComponentProps<'span'>;

export function InputGroupText({ className, ...props }: InputGroupTextProps) {
  return <span data-slot="input-group-text" {...props} className={cn('sprout-input-group-text', className)} />;
}

export type InputGroupInputProps = Omit<InputProps, 'scale'>;

export function InputGroupInput({ className, ...props }: InputGroupInputProps) {
  return (
    <Input
      data-slot="input-group-control"
      {...props}
      className={state =>
        cn('sprout-input-group-input', typeof className === 'function' ? className(state) : className)
      }
    />
  );
}

export type InputGroupTextareaProps = Omit<TextareaProps, 'variant'>;

export function InputGroupTextarea({ className, ...props }: InputGroupTextareaProps) {
  return (
    <Textarea
      variant="embedded"
      data-slot="input-group-control"
      {...props}
      className={cn('sprout-input-group-textarea', className)}
    />
  );
}
