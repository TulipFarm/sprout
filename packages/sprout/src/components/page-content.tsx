import type { ComponentProps } from 'react';
import { cn } from '../internal/classes.js';

export type PageContentProps = ComponentProps<'div'>;

export function PageContent({ className, ...props }: PageContentProps) {
  return <div data-slot="page-content" className={cn('sprout-page-content', className)} {...props} />;
}
