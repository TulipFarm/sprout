import type { ComponentProps } from 'react';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cn } from '../internal/classes.js';

export const skeletonShapeNames = ['line', 'title', 'avatar', 'panel', 'checkbox', 'action'] as const;

export type SkeletonShape = (typeof skeletonShapeNames)[number];

export interface SkeletonProps extends ComponentProps<'div'> {
  shape?: SkeletonShape;
}

export function Skeleton({ shape = 'line', className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      data-shape={shape}
      className={cn('sprout-skeleton', className)}
      {...props}
    />
  );
}

export const skeletonGroupGapNames = ['sm', 'md', 'lg'] as const;

export type SkeletonGroupGap = (typeof skeletonGroupGapNames)[number];

export interface SkeletonGroupState extends Record<string, unknown> {
  slot: 'skeleton-group';
  gap: SkeletonGroupGap;
}

export interface SkeletonGroupProps extends useRender.ComponentProps<'div', SkeletonGroupState> {
  label?: string;
  gap?: SkeletonGroupGap;
}

export function SkeletonGroup({ label, gap = 'md', className, children, render, ref, ...props }: SkeletonGroupProps) {
  return useRender({
    defaultTagName: 'div',
    ref,
    render,
    props: mergeProps<'div'>(
      {
        role: 'status',
        'aria-label': label,
        className: cn('sprout-skeleton-group', className),
        children: (
          <>
            {children}
            {label ? <span className="sprout-skeleton-group-label">{`${label}…`}</span> : null}
          </>
        ),
      },
      props,
    ),
    state: { slot: 'skeleton-group', gap },
  });
}
