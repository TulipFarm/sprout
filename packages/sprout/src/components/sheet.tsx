'use client';

import { createContext, useContext, useLayoutEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { Drawer as SheetPrimitive } from '@base-ui/react/drawer';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { CloseIcon } from './icons.js';
import { cn, stateClassName } from '../internal/classes.js';
import { Button } from './button.js';

export const sheetSideNames = ['top', 'right', 'bottom', 'left'] as const;
export const sheetSizeNames = ['default', 'lg', 'xl', 'full'] as const;
export const sheetTitleSizeNames = ['default', 'lg'] as const;

export type SheetSide = (typeof sheetSideNames)[number];
export type SheetSize = (typeof sheetSizeNames)[number];
export type SheetTitleSize = (typeof sheetTitleSizeNames)[number];

const swipeDirections = {
  top: 'up',
  right: 'right',
  bottom: 'down',
  left: 'left',
} as const satisfies Record<SheetSide, SheetPrimitive.Root.Props['swipeDirection']>;

const SheetSideContext = createContext<Dispatch<SetStateAction<SheetSide>> | null>(null);

export type SheetProps = Omit<
  SheetPrimitive.Root.Props,
  'swipeDirection' | 'snapPoints' | 'snapPoint' | 'defaultSnapPoint' | 'onSnapPointChange' | 'snapToSequentialPoints'
>;

export function Sheet(props: SheetProps) {
  const [side, setSide] = useState<SheetSide>('right');
  return (
    <SheetSideContext.Provider value={setSide}>
      <SheetPrimitive.Root data-slot="sheet" {...props} swipeDirection={swipeDirections[side]} />
    </SheetSideContext.Provider>
  );
}

export type SheetTriggerProps = SheetPrimitive.Trigger.Props;

export function SheetTrigger(props: SheetTriggerProps) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

export type SheetCloseProps = SheetPrimitive.Close.Props;

export function SheetClose(props: SheetCloseProps) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

export type SheetPortalProps = SheetPrimitive.Portal.Props;

export function SheetPortal(props: SheetPortalProps) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
}

export type SheetOverlayProps = SheetPrimitive.Backdrop.Props;

export function SheetOverlay({ className, ...props }: SheetOverlayProps) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      {...props}
      className={stateClassName<SheetPrimitive.Backdrop.State>('sprout-sheet-overlay', className)}
    />
  );
}

export interface SheetContentProps extends SheetPrimitive.Popup.Props {
  side?: SheetSide;
  size?: SheetSize;
  showCloseButton?: boolean;
  closeLabel?: string;
  keepMounted?: boolean;
  container?: SheetPrimitive.Portal.Props['container'];
  showSwipeHandle?: boolean;
}

export function SheetContent({
  className,
  children,
  side = 'right',
  size = 'default',
  showCloseButton = true,
  closeLabel = 'Close',
  keepMounted = false,
  container,
  showSwipeHandle = false,
  ...props
}: SheetContentProps) {
  const setSide = useContext(SheetSideContext);
  useLayoutEffect(() => setSide?.(side), [setSide, side]);
  return (
    <SheetPortal keepMounted={keepMounted} container={container}>
      <SheetOverlay />
      <SheetPrimitive.Viewport data-slot="sheet-viewport" className="sprout-sheet-viewport">
        <SheetPrimitive.Popup
          data-slot="sheet-content"
          data-side={side}
          data-size={size}
          {...props}
          className={stateClassName<SheetPrimitive.Popup.State>('sprout-sheet-content', className)}
        >
          {showSwipeHandle && (
            <div data-slot="sheet-swipe-handle" aria-hidden="true" className="sprout-sheet-swipe-handle" />
          )}
          <SheetPrimitive.Content className="sprout-sheet-inner">{children}</SheetPrimitive.Content>
          {showCloseButton && (
            <SheetPrimitive.Close
              data-slot="sheet-close"
              className="sprout-sheet-close"
              aria-label={closeLabel}
              render={<Button variant="ghost" size="icon-sm" />}
            >
              <CloseIcon size="md" aria-hidden="true" />
            </SheetPrimitive.Close>
          )}
        </SheetPrimitive.Popup>
      </SheetPrimitive.Viewport>
    </SheetPortal>
  );
}

type PartSlot = 'sheet-header' | 'sheet-body' | 'sheet-footer';

export interface SheetPartState extends Record<string, unknown> {
  slot: PartSlot;
}

export type SheetPartProps = useRender.ComponentProps<'div', SheetPartState>;

function part(slot: PartSlot, base: string) {
  return function SheetPart({ className, render, ref, ...props }: SheetPartProps) {
    return useRender({
      defaultTagName: 'div',
      ref,
      render,
      props: mergeProps<'div'>({ 'data-slot': slot, className: cn(base, className) } as object, props),
      state: { slot },
    });
  };
}

export const SheetHeader = part('sheet-header', 'sprout-sheet-header');

export const SheetBody = part('sheet-body', 'sprout-sheet-body');

export const SheetFooter = part('sheet-footer', 'sprout-sheet-footer');

export interface SheetTitleProps extends SheetPrimitive.Title.Props {
  size?: SheetTitleSize;
}

export function SheetTitle({ className, size = 'default', ...props }: SheetTitleProps) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      data-size={size}
      {...props}
      className={stateClassName<SheetPrimitive.Title.State>('sprout-sheet-title', className)}
    />
  );
}

export type SheetDescriptionProps = SheetPrimitive.Description.Props;

export function SheetDescription({ className, ...props }: SheetDescriptionProps) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      {...props}
      className={stateClassName<SheetPrimitive.Description.State>('sprout-sheet-description', className)}
    />
  );
}
