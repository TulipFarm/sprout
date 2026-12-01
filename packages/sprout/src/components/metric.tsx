import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../internal/classes.js';

export const metricDirectionNames = ['up', 'down', 'flat'] as const;
export const metricToneNames = ['positive', 'negative', 'neutral'] as const;

export type MetricDirection = (typeof metricDirectionNames)[number];
export type MetricTone = (typeof metricToneNames)[number];

export interface MetricChange {
  value: string;
  direction: MetricDirection;
  tone?: MetricTone;
  label?: string;
}

export interface MetricProps extends Omit<ComponentProps<'div'>, 'children'> {
  label: ReactNode;
  value: ReactNode;
  change?: MetricChange;
  caption?: ReactNode;
  trend?: ReactNode;
}

const arrow: Record<MetricDirection, string> = { up: '↑', down: '↓', flat: '→' };
const words = { up: 'Up', down: 'Down', flat: 'No change' } as const;

export function Metric({ label, value, change, caption, trend, className, ...props }: MetricProps) {
  return (
    <div data-slot="metric" {...props} className={cn('sprout-metric', className)}>
      <div className="sprout-metric-label">{label}</div>
      <div className="sprout-metric-value">{value}</div>
      {change ? (
        <div className="sprout-metric-change" data-direction={change.direction} data-tone={change.tone ?? 'neutral'}>
          <span aria-hidden="true">{arrow[change.direction]}</span>
          {change.direction === 'flat' ? (
            <span>{words.flat}</span>
          ) : (
            <>
              <span className="sprout-metric-sr-only">{words[change.direction]} </span>
              <span>{change.value}</span>
            </>
          )}
          {change.label ? <span className="sprout-metric-change-label">{change.label}</span> : null}
        </div>
      ) : null}
      {trend ? <div className="sprout-metric-trend">{trend}</div> : null}
      {caption ? <div className="sprout-metric-caption">{caption}</div> : null}
    </div>
  );
}
