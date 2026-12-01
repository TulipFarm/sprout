'use client';

import { PreviewCard as PreviewCardPrimitive } from '@base-ui/react/preview-card';
import { stateClassName } from '../internal/classes.js';

export type HoverCardProps = PreviewCardPrimitive.Root.Props;

export function HoverCard(props: HoverCardProps) {
  return <PreviewCardPrimitive.Root data-slot="hover-card" {...props} />;
}

export type HoverCardTriggerProps = PreviewCardPrimitive.Trigger.Props;

export function HoverCardTrigger({ className, ...props }: HoverCardTriggerProps) {
  return (
    <PreviewCardPrimitive.Trigger
      data-slot="hover-card-trigger"
      {...props}
      className={stateClassName<PreviewCardPrimitive.Trigger.State>('sprout-hover-card-trigger', className)}
    />
  );
}

type PositionerProps = Pick<
  PreviewCardPrimitive.Positioner.Props,
  | 'align'
  | 'alignOffset'
  | 'side'
  | 'sideOffset'
  | 'anchor'
  | 'collisionPadding'
  | 'collisionAvoidance'
  | 'sticky'
  | 'positionMethod'
>;

export interface HoverCardContentProps extends PreviewCardPrimitive.Popup.Props, PositionerProps {
  keepMounted?: PreviewCardPrimitive.Portal.Props['keepMounted'];
  container?: PreviewCardPrimitive.Portal.Props['container'];
}

export function HoverCardContent({
  side = 'bottom',
  sideOffset = 4,
  align = 'center',
  alignOffset = 4,
  collisionPadding = 8,
  collisionAvoidance,
  sticky,
  positionMethod,
  anchor,
  keepMounted = false,
  container,
  className,
  ...props
}: HoverCardContentProps) {
  return (
    <PreviewCardPrimitive.Portal data-slot="hover-card-portal" keepMounted={keepMounted} container={container}>
      <PreviewCardPrimitive.Positioner
        className="sprout-hover-card-positioner"
        anchor={anchor}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        collisionAvoidance={collisionAvoidance}
        sticky={sticky}
        positionMethod={positionMethod}
      >
        <PreviewCardPrimitive.Popup
          data-slot="hover-card-content"
          {...props}
          className={stateClassName<PreviewCardPrimitive.Popup.State>('sprout-hover-card-content', className)}
        />
      </PreviewCardPrimitive.Positioner>
    </PreviewCardPrimitive.Portal>
  );
}
