import type { ComponentProps, ReactNode } from 'react';
import { InfoIcon } from './icons.js';
import { cn } from '../internal/classes.js';

export interface ResultNoticeProps extends Omit<ComponentProps<'div'>, 'children'> {
  shown: number;
  total: number | string;
  noun: string;
  action?: ReactNode;
}

const countPattern = /^(\d+)(\+?)$/;

const formatCount = (value: number | string) => {
  if (typeof value === 'number') return value.toLocaleString('en-US');
  const match = countPattern.exec(value.trim());
  return match ? `${Number(match[1]).toLocaleString('en-US')}${match[2]}` : value;
};

const exactCount = (value: number | string) => {
  if (typeof value === 'number') return value;
  const match = countPattern.exec(value.trim());
  return match && !match[2] ? Number(match[1]) : undefined;
};

export function ResultNotice({ shown, total, noun, action, className, ...props }: ResultNoticeProps) {
  const exact = exactCount(total);
  if (exact !== undefined && exact <= shown) return null;
  return (
    <div data-slot="result-notice" className={cn('sprout-result-notice', className)} {...props}>
      <div className="sprout-result-notice-content">
        <InfoIcon aria-hidden="true" className="sprout-result-notice-icon" />
        <p role="status" data-slot="result-notice-message" className="sprout-result-notice-message">
          {shown === 1 ? (
            'Showing the first of '
          ) : (
            <>
              Showing the first <strong>{formatCount(shown)}</strong> of{' '}
            </>
          )}
          <strong>{formatCount(total)}</strong> {noun}.
        </p>
      </div>
      {action != null && action !== false && (
        <div data-slot="result-notice-action" className="sprout-result-notice-action">
          {action}
        </div>
      )}
    </div>
  );
}
