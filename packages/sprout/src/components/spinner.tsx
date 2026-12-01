import { lazy, Suspense, type ComponentProps } from 'react';
import { LoaderIcon } from './icons.js';
import type { OrbState } from 'thinking-orbs';
import { cn } from '../internal/classes.js';

export const spinnerSizeNames = ['sm', 'md', 'lg'] as const;

export type SpinnerSize = (typeof spinnerSizeNames)[number];

export const thinkingSpinnerSizeNames = ['lg', 'xl'] as const;

export type ThinkingSpinnerSize = (typeof thinkingSpinnerSizeNames)[number];

export const spinnerActivityNames = [
  'working',
  'searching',
  'solving',
  'listening',
  'connecting',
  'weaving',
  'composing',
  'breathing',
  'shaping',
] as const satisfies readonly OrbState[];

export type SpinnerActivity = (typeof spinnerActivityNames)[number];

export interface LoaderSpinnerProps extends Omit<ComponentProps<'svg'>, 'children' | 'color'> {
  variant?: 'default' | undefined;
  size?: SpinnerSize | undefined;
  activity?: never;
}

export interface ThinkingSpinnerProps extends Omit<ComponentProps<'span'>, 'children' | 'color'> {
  variant: 'thinking';
  size?: ThinkingSpinnerSize | undefined;
  activity?: SpinnerActivity | undefined;
}

export type SpinnerProps = LoaderSpinnerProps | ThinkingSpinnerProps;

const orbPixels = { lg: 20, xl: 64 } as const satisfies Record<ThinkingSpinnerSize, number>;

const ThinkingOrb = lazy(() => import('thinking-orbs').then(({ ThinkingOrb }) => ({ default: ThinkingOrb })));

export function Spinner(props: SpinnerProps) {
  if (props.variant === 'thinking') return <ThinkingSpinner {...props} />;
  const {
    variant: _variant,
    size = 'md',
    className,
    role = 'status',
    'aria-label': label = 'Loading',
    'aria-hidden': hidden,
    ...rest
  } = props;
  const decorative = hidden === true || hidden === 'true';
  return (
    <LoaderIcon
      data-slot="spinner"
      data-variant="default"
      data-size={size}
      {...(decorative ? { 'aria-hidden': 'true' as const } : { role, 'aria-label': label })}
      focusable="false"
      className={cn('sprout-spinner', `sprout-spinner-size-${size}`, className)}
      {...rest}
    />
  );
}

function ThinkingSpinner({
  variant,
  size = 'lg',
  activity = 'working',
  className,
  role = 'status',
  'aria-label': label = 'Thinking',
  'aria-hidden': hidden,
  ...rest
}: ThinkingSpinnerProps) {
  const decorative = hidden === true || hidden === 'true';
  return (
    <span
      data-slot="spinner"
      data-variant={variant}
      data-size={size}
      data-activity={activity}
      {...(decorative ? { 'aria-hidden': 'true' as const } : { role, 'aria-label': label })}
      className={cn('sprout-spinner', `sprout-spinner-size-${size}`, className)}
      {...rest}
    >
      <Suspense fallback={null}>
        <ThinkingOrb state={activity} size={orbPixels[size]} theme="auto" role="presentation" aria-hidden="true" />
      </Suspense>
    </span>
  );
}
