'use client';

import { Collapsible as BaseCollapsible } from '@base-ui/react/collapsible';
import { stateClassName } from '../internal/classes.js';

export const collapsibleContentVariantNames = ['default', 'sidebar', 'card'] as const;

export type CollapsibleContentVariant = (typeof collapsibleContentVariantNames)[number];

export type CollapsibleProps = BaseCollapsible.Root.Props;

export function Collapsible({ className, ...props }: CollapsibleProps) {
  return (
    <BaseCollapsible.Root
      data-slot="collapsible"
      {...props}
      className={stateClassName<BaseCollapsible.Root.State>('sprout-collapsible', className)}
    />
  );
}

export type CollapsibleTriggerProps = BaseCollapsible.Trigger.Props;

export function CollapsibleTrigger({ className, ...props }: CollapsibleTriggerProps) {
  return (
    <BaseCollapsible.Trigger
      data-slot="collapsible-trigger"
      {...props}
      className={stateClassName<BaseCollapsible.Trigger.State>('sprout-collapsible-trigger', className)}
    />
  );
}

export interface CollapsibleContentProps extends BaseCollapsible.Panel.Props {
  variant?: CollapsibleContentVariant;
}

export function CollapsibleContent({ variant = 'default', className, ...props }: CollapsibleContentProps) {
  return (
    <BaseCollapsible.Panel
      data-slot="collapsible-content"
      data-variant={variant}
      {...props}
      className={stateClassName<BaseCollapsible.Panel.State>(
        `sprout-collapsible-content sprout-collapsible-content-${variant}`,
        className,
      )}
    />
  );
}
