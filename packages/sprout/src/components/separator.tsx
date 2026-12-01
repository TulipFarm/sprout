'use client';

import type { ComponentProps, ReactNode } from 'react';
import { mergeProps } from '@base-ui/react/merge-props';
import { Separator as BaseSeparator } from '@base-ui/react/separator';
import { useRender } from '@base-ui/react/use-render';
import { cn, stateClassName } from '../internal/classes.js';

export const separatorVariantNames = ['line', 'fade', 'marker', 'marker-border'] as const;
export const separatorOrientationNames = ['horizontal', 'vertical'] as const;
export const separatorToneNames = ['default', 'input'] as const;

export type SeparatorVariant = (typeof separatorVariantNames)[number];
export type SeparatorOrientation = (typeof separatorOrientationNames)[number];
export type SeparatorTone = (typeof separatorToneNames)[number];

export interface SeparatorLineProps extends Omit<BaseSeparator.Props, 'children'> {
  variant?: 'line' | undefined;
  tone?: SeparatorTone | undefined;
  children?: undefined;
}

export interface SeparatorLabelProps extends Omit<ComponentProps<'div'>, 'children'> {
  variant?: 'line' | undefined;
  children: ReactNode;
}

export interface SeparatorFadeProps extends Omit<BaseSeparator.Props, 'children' | 'orientation'> {
  variant: 'fade';
  children: string;
}

export interface SeparatorMarkerState extends Record<string, unknown> {
  slot: 'separator';
  variant: 'marker' | 'marker-border';
}

export interface SeparatorMarkerProps extends useRender.ComponentProps<'div', SeparatorMarkerState> {
  variant: 'marker' | 'marker-border';
}

export type SeparatorProps = SeparatorLineProps | SeparatorLabelProps | SeparatorFadeProps | SeparatorMarkerProps;

export function Separator(props: SeparatorProps) {
  if (props.variant === 'fade') return <Fade {...props} />;
  if (props.variant === 'marker' || props.variant === 'marker-border') return <Marker {...props} />;
  if (props.children !== undefined) return <Labeled {...(props as SeparatorLabelProps)} />;
  return <Line {...(props as SeparatorLineProps)} />;
}

function Line({
  className,
  orientation = 'horizontal',
  tone = 'default',
  variant: _variant,
  ...props
}: SeparatorLineProps) {
  return (
    <BaseSeparator
      data-slot="separator"
      data-variant="line"
      data-tone={tone}
      orientation={orientation}
      className={stateClassName<BaseSeparator.State>('sprout-separator', className)}
      {...props}
    />
  );
}

function Labeled({ children, className, variant: _variant, ...props }: SeparatorLabelProps) {
  const content = children !== null && children !== false && children !== '';
  return (
    <div
      data-slot="separator"
      data-variant="label"
      data-content={content}
      className={cn('sprout-separator-label', className)}
      {...props}
    >
      <Line className="sprout-separator-label-line" />
      {content && (
        <>
          <span data-slot="separator-label-content" className="sprout-separator-label-content">
            {children}
          </span>
          <span
            aria-hidden="true"
            className="sprout-separator sprout-separator-label-line"
            data-orientation="horizontal"
          />
        </>
      )}
    </div>
  );
}

function Fade({ children, className, variant: _variant, ...props }: SeparatorFadeProps) {
  return (
    <BaseSeparator
      aria-label={children}
      data-slot="separator"
      data-variant="fade"
      orientation="horizontal"
      className={stateClassName<BaseSeparator.State>('sprout-separator-fade', className)}
      {...props}
    >
      <span className="sprout-separator-fade-label">{children}</span>
      <span aria-hidden="true" className="sprout-separator-fade-shine">
        <span className="sprout-separator-fade-label">{children}</span>
      </span>
    </BaseSeparator>
  );
}

function Marker({ className, variant, render, ref, ...props }: SeparatorMarkerProps) {
  return useRender({
    defaultTagName: 'div',
    ref,
    render,
    props: mergeProps<'div'>(
      {
        'data-slot': 'separator',
        'data-variant': variant,
        className: cn(
          'sprout-separator-marker',
          variant === 'marker-border' && 'sprout-separator-marker-border',
          className,
        ),
      } as ComponentProps<'div'>,
      props,
    ),
    state: { slot: 'separator', variant },
  });
}

export type SeparatorIconProps = ComponentProps<'span'>;

export function SeparatorIcon({ className, ...props }: SeparatorIconProps) {
  return (
    <span data-slot="separator-icon" aria-hidden="true" className={cn('sprout-separator-icon', className)} {...props} />
  );
}

export type SeparatorContentProps = ComponentProps<'span'>;

export function SeparatorContent({ className, ...props }: SeparatorContentProps) {
  return <span data-slot="separator-content" className={cn('sprout-separator-content', className)} {...props} />;
}
