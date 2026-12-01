import type { ComponentProps, CSSProperties, ReactNode } from 'react';
import { cn } from '../internal/classes.js';

export interface PresenceCursorProps extends Omit<ComponentProps<'div'>, 'children' | 'color'> {
  name: string;
  x: number;
  y: number;
  color: string;
  avatar?: ReactNode;
}

export function PresenceCursor({ name, x, y, color, avatar, className, style, ...props }: PresenceCursorProps) {
  return (
    <div
      data-slot="presence-cursor"
      role="img"
      aria-label={name}
      className={cn('sprout-presence-cursor', className)}
      style={
        {
          '--sprout-presence-color': color,
          transform: `translate(${x}px, ${y}px)`,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <svg className="sprout-presence-cursor-arrow" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M1.5 1.5 14.5 6.6 8.4 8.4 6.6 14.5Z" />
      </svg>
      {avatar != null ? (
        <span data-slot="presence-cursor-avatar" className="sprout-presence-cursor-avatar" aria-hidden="true">
          {avatar}
        </span>
      ) : (
        <span data-slot="presence-cursor-label" className="sprout-presence-cursor-label" aria-hidden="true">
          {name}
        </span>
      )}
    </div>
  );
}
