'use client';

import { Progress as BaseProgress } from '@base-ui/react/progress';
import { stateClassName } from '../internal/classes.js';

export type ProgressProps = BaseProgress.Root.Props;

export function Progress({ className, children, ...props }: ProgressProps) {
  return (
    <BaseProgress.Root
      data-slot="progress"
      {...props}
      className={stateClassName<BaseProgress.Root.State>('sprout-progress', className)}
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </BaseProgress.Root>
  );
}

export type ProgressTrackProps = BaseProgress.Track.Props;

export function ProgressTrack({ className, ...props }: ProgressTrackProps) {
  return (
    <BaseProgress.Track
      data-slot="progress-track"
      {...props}
      className={stateClassName<BaseProgress.Root.State>('sprout-progress-track', className)}
    />
  );
}

export type ProgressIndicatorProps = BaseProgress.Indicator.Props;

export function ProgressIndicator({ className, ...props }: ProgressIndicatorProps) {
  return (
    <BaseProgress.Indicator
      data-slot="progress-indicator"
      {...props}
      className={stateClassName<BaseProgress.Root.State>('sprout-progress-indicator', className)}
    />
  );
}

export type ProgressLabelProps = BaseProgress.Label.Props;

export function ProgressLabel({ className, ...props }: ProgressLabelProps) {
  return (
    <BaseProgress.Label
      data-slot="progress-label"
      {...props}
      className={stateClassName<BaseProgress.Root.State>('sprout-progress-label', className)}
    />
  );
}

export type ProgressValueProps = BaseProgress.Value.Props;

export function ProgressValue({ className, ...props }: ProgressValueProps) {
  return (
    <BaseProgress.Value
      data-slot="progress-value"
      {...props}
      className={stateClassName<BaseProgress.Root.State>('sprout-progress-value', className)}
    />
  );
}
