'use client';

import type { Button as BaseButton } from '@base-ui/react/button';
import { useId, type ReactElement } from 'react';
import { cn, stateClassName } from '../internal/classes.js';
import { Pressable } from '../internal/pressable.js';
import { Spinner } from './spinner.js';

export const buttonVariantNames = [
  'default',
  'outline',
  'secondary',
  'ghost',
  'destructive',
  'ghost-destructive',
  'link',
  'scope',
] as const;

export const buttonSizeNames = ['md', 'sm', 'lg', 'icon', 'icon-xs', 'icon-sm', 'icon-lg'] as const;

export const buttonShapeNames = ['default', 'pill'] as const;

export type ButtonVariant = (typeof buttonVariantNames)[number];
export type ButtonSize = (typeof buttonSizeNames)[number];
export type ButtonShape = (typeof buttonShapeNames)[number];

export interface ButtonVariantOptions {
  variant?: ButtonVariant | null;
  size?: ButtonSize | null;
  shape?: ButtonShape | null;
  className?: string;
}

export function buttonVariants({ variant, size, shape, className }: ButtonVariantOptions = {}) {
  return cn(
    'sprout-button',
    `sprout-button-variant-${variant ?? 'default'}`,
    `sprout-button-size-${size ?? 'md'}`,
    shape === 'pill' && 'sprout-button-shape-pill',
    className,
  );
}

export type ButtonBlockerFix =
  | { kind: 'jump'; label: string; target: string }
  | { kind: 'link'; label: string; link: ReactElement }
  | { kind: 'action'; label: string; onClick: () => void };

export type ButtonState =
  | { kind: 'ready' }
  | { kind: 'busy' }
  | { kind: 'blocked'; reason: string; fix?: ButtonBlockerFix | undefined };

export interface ButtonProps extends BaseButton.Props {
  variant?: ButtonVariant | null;
  size?: ButtonSize | null;
  shape?: ButtonShape | null;
  state?: ButtonState | undefined;
  pendingLabel?: string | undefined;
}

export function Button({ state, pendingLabel, ...props }: ButtonProps) {
  return state ? <StatefulButton state={state} pendingLabel={pendingLabel} {...props} /> : <ButtonElement {...props} />;
}

function ButtonElement({ variant, size, shape, className, ...props }: Omit<ButtonProps, 'state' | 'pendingLabel'>) {
  return (
    <Pressable
      data-slot="button"
      data-variant={variant ?? 'default'}
      data-size={size ?? 'md'}
      data-shape={shape === 'pill' ? 'pill' : undefined}
      {...props}
      className={stateClassName<BaseButton.State>(buttonVariants({ variant, size, shape }), className)}
    />
  );
}

function StatefulButton({ state, pendingLabel, className, children, ...props }: ButtonProps & { state: ButtonState }) {
  const action = useActionControl(state);
  const pending = state.kind === 'busy' && pendingLabel;
  return (
    <div data-slot="button-action" data-state={state.kind} className={cn('sprout-button-action', className)}>
      <ButtonElement {...props} {...action.button} disabled={action.button.disabled || props.disabled}>
        {pending ? (
          <>
            <Spinner aria-hidden="true" />
            {pendingLabel}
          </>
        ) : (
          children
        )}
      </ButtonElement>
      {action.reason}
    </div>
  );
}

export interface ActionGroupItem {
  label: string;
  onClick: () => void;
  variant?: ButtonVariant | undefined;
}

export interface ActionGroupProps {
  state: ButtonState;
  actions: readonly ActionGroupItem[];
  className?: string | undefined;
}

export function ActionGroup({ state, actions, className }: ActionGroupProps) {
  const action = useActionControl(state);
  return (
    <div data-slot="action-group" data-state={state.kind} className={cn('sprout-action-group', className)}>
      <div className="sprout-action-group-row">
        {actions.map(item => (
          <Button key={item.label} variant={item.variant} onClick={item.onClick} {...action.button}>
            {item.label}
          </Button>
        ))}
      </div>
      {action.reason}
    </div>
  );
}

const focusable =
  ':is(a[href], button, input, select, textarea, [tabindex]):not([disabled], [tabindex="-1"], [type="hidden"])';

export function jumpTo(target: string | Element) {
  const element = typeof target === 'string' ? document.getElementById(target) : target;
  if (!element) return;
  const control =
    element.matches(focusable) || element.hasAttribute('tabindex') ? element : element.querySelector(focusable);
  (control ?? element).scrollIntoView({ block: 'center' });
  if (control instanceof HTMLElement) control.focus({ preventScroll: true });
}

export function useActionControl(state: ButtonState) {
  const reasonId = useId();
  return {
    button: {
      disabled: state.kind !== 'ready',
      focusableWhenDisabled: true,
      ...(state.kind === 'busy' && { 'aria-busy': true as const }),
      ...(state.kind === 'blocked' && { 'aria-describedby': reasonId }),
    },
    reason:
      state.kind === 'blocked' ? (
        <p data-slot="action-reason" className="sprout-action-reason">
          <span id={reasonId}>{state.reason}</span>
          {state.fix && <FixButton fix={state.fix} />}
        </p>
      ) : null,
  };
}

function FixButton({ fix }: { fix: ButtonBlockerFix }) {
  if (fix.kind === 'link')
    return (
      <Button variant="link" size="sm" nativeButton={false} render={fix.link}>
        {fix.label}
      </Button>
    );
  return (
    <Button variant="link" size="sm" onClick={fix.kind === 'jump' ? () => jumpTo(fix.target) : fix.onClick}>
      {fix.label}
    </Button>
  );
}
