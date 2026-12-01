import type { ComponentProps, CSSProperties } from 'react';
import { cn } from '../internal/classes.js';

export interface AspectRatioProps extends ComponentProps<'div'> {
  ratio: number;
}

export function AspectRatio({ ratio, className, style, ...props }: AspectRatioProps) {
  return (
    <div
      data-slot="aspect-ratio"
      className={cn('sprout-aspect-ratio', className)}
      style={{ ...style, '--sprout-aspect-ratio': ratio } as CSSProperties}
      {...props}
    />
  );
}
