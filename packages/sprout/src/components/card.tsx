import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cn } from '../internal/classes.js';

export const cardSizeNames = ['md', 'sm'] as const;
export const cardSurfaceNames = ['default', 'raised'] as const;

export type CardSize = (typeof cardSizeNames)[number];
export type CardSurface = (typeof cardSurfaceNames)[number];

export interface CardVariantOptions {
  size?: CardSize | null;
  surface?: CardSurface | null;
  className?: string;
}

export function cardVariants({ size, surface, className }: CardVariantOptions = {}) {
  return cn('sprout-card', size === 'sm' && 'sprout-card-sm', surface === 'raised' && 'sprout-card-raised', className);
}

export interface CardState extends Record<string, unknown> {
  slot: 'card';
  size: CardSize;
  surface: CardSurface;
}

export interface CardProps extends useRender.ComponentProps<'div', CardState> {
  size?: CardSize;
  surface?: CardSurface;
}

export function Card({ className, size = 'md', surface = 'default', render, ref, ...props }: CardProps) {
  return useRender({
    defaultTagName: 'div',
    ref,
    render,
    props: mergeProps<'div'>({ className: cardVariants({ size, surface, className }) }, props),
    state: { slot: 'card', size, surface },
  });
}

type PartSlot = 'card-header' | 'card-title' | 'card-description' | 'card-action' | 'card-content' | 'card-footer';

export interface CardPartState extends Record<string, unknown> {
  slot: PartSlot;
}

export type CardPartProps = useRender.ComponentProps<'div', CardPartState>;

function part(slot: PartSlot, base: string) {
  return function CardPart({ className, render, ref, ...props }: CardPartProps) {
    return useRender({
      defaultTagName: 'div',
      ref,
      render,
      props: mergeProps<'div'>({ className: cn(base, className) }, props),
      state: { slot },
    });
  };
}

export const CardHeader = part('card-header', 'sprout-card-header');
export const CardTitle = part('card-title', 'sprout-card-title');
export const CardDescription = part('card-description', 'sprout-card-description');
export const CardAction = part('card-action', 'sprout-card-action');
export const CardContent = part('card-content', 'sprout-card-content');
export const CardFooter = part('card-footer', 'sprout-card-footer');
