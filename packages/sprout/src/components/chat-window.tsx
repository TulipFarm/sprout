'use client';

import { createContext, useCallback, useContext, useRef, useState, type ReactNode, type Ref } from 'react';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { CloseIcon, MaximizeIcon, MinusIcon, SidebarRightIcon, WindowIcon } from './icons.js';
import { cn, stateClassName } from '../internal/classes.js';
import { Button } from './button.js';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu.js';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js';

export const chatWindowLayoutNames = ['drawer', 'page', 'window'] as const;
export const chatWindowCornerNames = ['bottom-right', 'bottom-left', 'top-right', 'top-left'] as const;

export type ChatWindowLayout = (typeof chatWindowLayoutNames)[number];
export type ChatWindowCorner = (typeof chatWindowCornerNames)[number];

interface ChatWindowContextValue {
  layout: ChatWindowLayout;
  setLayout: (layout: ChatWindowLayout) => void;
  corner: ChatWindowCorner;
  close: () => void;
}

const ChatWindowContext = createContext<ChatWindowContextValue | null>(null);

function useChatWindow(part: string) {
  const context = useContext(ChatWindowContext);
  if (!context) throw new Error(`${part} must be placed inside ChatWindow.`);
  return context;
}

export interface ChatWindowProps extends Omit<DialogPrimitive.Root.Props, 'modal' | 'disablePointerDismissal'> {
  layout?: ChatWindowLayout;
  defaultLayout?: ChatWindowLayout;
  onLayoutChange?: (layout: ChatWindowLayout) => void;
  corner?: ChatWindowCorner;
}

export function ChatWindow({
  layout: controlledLayout,
  defaultLayout = 'window',
  onLayoutChange,
  corner = 'bottom-right',
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  actionsRef,
  children,
  ...props
}: ChatWindowProps) {
  const [uncontrolledLayout, setUncontrolledLayout] = useState(defaultLayout);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const layout = controlledLayout ?? uncontrolledLayout;
  const open = controlledOpen ?? uncontrolledOpen;
  const setLayout = useCallback(
    (next: ChatWindowLayout) => {
      setUncontrolledLayout(next);
      onLayoutChange?.(next);
    },
    [onLayoutChange],
  );
  const handleOpenChange: NonNullable<DialogPrimitive.Root.Props['onOpenChange']> = (next, details) => {
    onOpenChange?.(next, details);
    if (!details.isCanceled) setUncontrolledOpen(next);
  };
  const ownActions = useRef<DialogPrimitive.Root.Actions | null>(null);
  const actions = actionsRef ?? ownActions;
  const close = useCallback(() => actions.current?.close(), [actions]);
  return (
    <ChatWindowContext value={{ layout, setLayout, corner, close }}>
      <DialogPrimitive.Root
        {...props}
        actionsRef={actions}
        open={open}
        onOpenChange={handleOpenChange}
        modal={false}
        disablePointerDismissal
      >
        {children}
      </DialogPrimitive.Root>
    </ChatWindowContext>
  );
}

export type ChatWindowTriggerProps = DialogPrimitive.Trigger.Props;

export function ChatWindowTrigger(props: ChatWindowTriggerProps) {
  return <DialogPrimitive.Trigger data-slot="chat-window-trigger" {...props} />;
}

export type ChatWindowLauncherProps = DialogPrimitive.Trigger.Props;

export function ChatWindowLauncher({ className, render, ...props }: ChatWindowLauncherProps) {
  const { corner } = useChatWindow('ChatWindowLauncher');
  return (
    <DialogPrimitive.Trigger
      data-slot="chat-window-launcher"
      data-corner={corner}
      render={render ?? <Button variant="outline" size="lg" />}
      {...props}
      className={stateClassName<DialogPrimitive.Trigger.State>('sprout-chat-window-launcher', className)}
    />
  );
}

export interface ChatWindowContentProps extends DialogPrimitive.Popup.Props {
  keepMounted?: boolean;
  container?: DialogPrimitive.Portal.Props['container'];
}

export function ChatWindowContent({
  keepMounted = true,
  container,
  initialFocus,
  className,
  children,
  ref,
  ...props
}: ChatWindowContentProps) {
  const { layout, corner } = useChatWindow('ChatWindowContent');
  const popup = useRef<HTMLDivElement | null>(null);
  const setRef = (node: HTMLDivElement | null) => {
    popup.current = node;
    assignRef(ref, node);
  };
  return (
    <DialogPrimitive.Portal keepMounted={keepMounted} container={container}>
      <DialogPrimitive.Popup
        data-slot="chat-window-content"
        data-layout={layout}
        data-corner={corner}
        ref={setRef}
        initialFocus={initialFocus ?? popup}
        {...props}
        className={stateClassName<DialogPrimitive.Popup.State>('sprout-chat-window-content', className)}
      >
        <div className="sprout-chat-window-panel">{children}</div>
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}

function assignRef<T>(ref: Ref<T> | undefined, value: T) {
  if (typeof ref === 'function') ref(value);
  else if (ref) ref.current = value;
}

type PartSlot = 'chat-window-header' | 'chat-window-actions' | 'chat-window-body' | 'chat-window-footer';

export interface ChatWindowPartState extends Record<string, unknown> {
  slot: PartSlot;
}

export type ChatWindowPartProps = useRender.ComponentProps<'div', ChatWindowPartState>;

function part(slot: PartSlot, base: string) {
  return function ChatWindowPart({ className, render, ref, ...props }: ChatWindowPartProps) {
    return useRender({
      defaultTagName: 'div',
      ref,
      render,
      props: mergeProps<'div'>({ 'data-slot': slot, className: cn(base, className) } as object, props),
      state: { slot },
    });
  };
}

export const ChatWindowHeader = part('chat-window-header', 'sprout-chat-window-header');

export const ChatWindowActions = part('chat-window-actions', 'sprout-chat-window-actions');

export const ChatWindowBody = part('chat-window-body', 'sprout-chat-window-body');

export const ChatWindowFooter = part('chat-window-footer', 'sprout-chat-window-footer');

export type ChatWindowTitleProps = DialogPrimitive.Title.Props;

export function ChatWindowTitle({ className, ...props }: ChatWindowTitleProps) {
  return (
    <DialogPrimitive.Title
      data-slot="chat-window-title"
      {...props}
      className={stateClassName<DialogPrimitive.Title.State>('sprout-chat-window-title', className)}
    />
  );
}

export interface ChatWindowCloseProps extends Omit<DialogPrimitive.Close.Props, 'children'> {
  label?: string;
}

export function ChatWindowClose({ label = 'Close', render, ...props }: ChatWindowCloseProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <DialogPrimitive.Close
            data-slot="chat-window-close"
            aria-label={label}
            render={render ?? <Button variant="ghost" size="icon-sm" />}
            {...props}
          />
        }
      >
        <CloseIcon size="md" aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  );
}

const layoutIcons: Record<ChatWindowLayout, ReactNode> = {
  drawer: <SidebarRightIcon size="md" aria-hidden="true" />,
  page: <MaximizeIcon size="md" aria-hidden="true" />,
  window: <WindowIcon size="md" aria-hidden="true" />,
};

export interface ChatWindowLayoutMenuLabels {
  trigger: string;
  heading: string;
  drawer: string;
  page: string;
  window: string;
  minimize: string;
}

const defaultLabels: ChatWindowLayoutMenuLabels = {
  trigger: 'Switch layout',
  heading: 'Switch layout',
  drawer: 'Side drawer',
  page: 'Full page',
  window: 'Window',
  minimize: 'Minimize',
};

export interface ChatWindowLayoutMenuProps {
  layouts?: readonly ChatWindowLayout[];
  showMinimize?: boolean;
  labels?: Partial<ChatWindowLayoutMenuLabels>;
  className?: string;
}

export function ChatWindowLayoutMenu({
  layouts = chatWindowLayoutNames,
  showMinimize = true,
  labels: labelOverrides,
  className,
}: ChatWindowLayoutMenuProps) {
  const { layout, setLayout, close } = useChatWindow('ChatWindowLayoutMenu');
  const labels = { ...defaultLabels, ...labelOverrides };
  const minimizing = useRef(false);
  return (
    <DropdownMenu
      onOpenChangeComplete={open => {
        if (open || !minimizing.current) return;
        minimizing.current = false;
        close();
      }}
    >
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              data-slot="chat-window-layout-trigger"
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`${labels.trigger}, ${labels[layout]}`}
                  className={className}
                />
              }
            />
          }
        >
          {layoutIcons[layout]}
        </TooltipTrigger>
        <TooltipContent side="bottom">{labels.trigger}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent
        size="menu"
        align="end"
        data-slot="chat-window-layout-menu"
        className="sprout-chat-window-layout-menu"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel>{labels.heading}</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={layout} onValueChange={value => setLayout(value as ChatWindowLayout)}>
            {layouts.map(option => (
              <DropdownMenuRadioItem key={option} value={option} closeOnClick data-layout-option={option}>
                {layoutIcons[option]}
                {labels[option]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuGroup>
        {showMinimize && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              data-layout-option="minimize"
              onClick={() => {
                minimizing.current = true;
              }}
            >
              <MinusIcon size="md" aria-hidden="true" />
              {labels.minimize}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
