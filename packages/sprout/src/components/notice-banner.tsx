import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../internal/classes.js';

export const noticeBannerCompactNames = ['sm', 'md', 'lg'] as const;

export type NoticeBannerCompactBelow = (typeof noticeBannerCompactNames)[number];

export interface NoticeBannerProps extends Omit<ComponentProps<'section'>, 'children'> {
  children: ReactNode;
  actions?: ReactNode;
  compact?: boolean | NoticeBannerCompactBelow | undefined;
}

export function NoticeBanner({ children, actions, compact, className, ...props }: NoticeBannerProps) {
  return (
    <section
      data-slot="notice-banner"
      data-compact={compact === true ? '' : compact || undefined}
      className={cn('sprout-notice-banner', className)}
      {...props}
    >
      <div data-slot="notice-banner-content" className="sprout-notice-banner-content">
        {children}
      </div>
      {actions != null && actions !== false && (
        <div data-slot="notice-banner-actions" className="sprout-notice-banner-actions">
          {actions}
        </div>
      )}
    </section>
  );
}
