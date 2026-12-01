import type { ComponentProps } from 'react';
import { cn } from '../internal/classes.js';

export type LabelProps = ComponentProps<'label'>;

export function Label({ className, ...props }: LabelProps) {
  return <label data-slot="label" className={cn('sprout-label', className)} {...props} />;
}
