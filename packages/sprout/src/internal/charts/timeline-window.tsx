'use client';

import type { ReactNode } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '../../components/icons.js';
import { Button } from '../../components/button.js';
import { ToggleGroup, ToggleGroupItem } from '../../components/toggle-group.js';
import { cn } from '../classes.js';
import { shiftTimeline, timelineTitle, timelineZoomNames, type TimelineZoom } from './timeline-dates.js';

const zoomLabels: Record<TimelineZoom, string> = {
  week: 'Week',
  month: 'Month',
  quarter: 'Quarter',
};

export interface TimelineWindowBarProps {
  zoom: TimelineZoom;
  from: string;
  onChange: (next: { zoom: TimelineZoom; from: string }) => void;
  today: string;
  weekStartsOn?: 0 | 1 | undefined;
  locale?: string | undefined;
  actions?: ReactNode;
  disabled?: boolean | undefined;
  className?: string | undefined;
}

export function TimelineWindowBar({
  zoom,
  from,
  onChange,
  today,
  weekStartsOn = 1,
  locale,
  actions,
  disabled,
  className,
}: TimelineWindowBarProps) {
  return (
    <div data-slot="timeline-window-bar" className={cn('sprout-timeline-window-bar', className)}>
      <div className="sprout-timeline-window-nav">
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={`Previous ${zoom}`}
          disabled={disabled}
          onClick={() => onChange({ zoom, from: shiftTimeline(zoom, from, -1, weekStartsOn) })}
        >
          <ChevronLeftIcon size="md" aria-hidden="true" />
        </Button>
        <Button variant="outline" size="sm" disabled={disabled} onClick={() => onChange({ zoom, from: today })}>
          Today
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          aria-label={`Next ${zoom}`}
          disabled={disabled}
          onClick={() => onChange({ zoom, from: shiftTimeline(zoom, from, 1, weekStartsOn) })}
        >
          <ChevronRightIcon size="md" aria-hidden="true" />
        </Button>
      </div>
      <p className="sprout-timeline-window-title" aria-live="polite" aria-atomic="true">
        {timelineTitle(zoom, from, weekStartsOn, locale)}
      </p>
      {actions ? <div className="sprout-timeline-window-actions">{actions}</div> : null}
      <ToggleGroup<TimelineZoom>
        aria-label="Window size"
        variant="outline"
        size="sm"
        spacing={0}
        className="sprout-timeline-window-zoom"
        value={[zoom]}
        disabled={disabled}
        onValueChange={value => {
          const next = value[0];
          if (next && next !== zoom) onChange({ zoom: next, from });
        }}
      >
        {timelineZoomNames.map(name => (
          <ToggleGroupItem key={name} value={name}>
            {zoomLabels[name]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
