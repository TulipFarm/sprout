'use client';

import type { ReactNode } from 'react';
import { Toast as ToastPrimitive } from '@base-ui/react/toast';
import { CheckCircleIcon, CloseCircleIcon, CloseIcon, DangerIcon, InfoIcon } from './icons.js';
import { stateClassName } from '../internal/classes.js';
import { Button } from './button.js';
import { Spinner } from './spinner.js';

export const toastTypeNames = ['success', 'error', 'warning', 'info', 'loading'] as const;

export type ToastType = (typeof toastTypeNames)[number];

export type ToastManager = ReturnType<typeof ToastPrimitive.createToastManager>;

export const createToastManager = ToastPrimitive.createToastManager;

export const useToastManager = ToastPrimitive.useToastManager;

export const toast: ToastManager = createToastManager();

export type ToastProviderProps = ToastPrimitive.Provider.Props;

export function ToastProvider(props: ToastProviderProps) {
  return <ToastPrimitive.Provider {...props} />;
}

export type ToastPortalProps = ToastPrimitive.Portal.Props;

export function ToastPortal(props: ToastPortalProps) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />;
}

export type ToastViewportProps = ToastPrimitive.Viewport.Props;

export function ToastViewport({ className, ...props }: ToastViewportProps) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      {...props}
      className={stateClassName<ToastPrimitive.Viewport.State>('sprout-toast-viewport', className)}
    />
  );
}

export type ToastProps = ToastPrimitive.Root.Props;

export function Toast({ className, ...props }: ToastProps) {
  return (
    <ToastPrimitive.Root
      data-slot="toast"
      {...props}
      className={stateClassName<ToastPrimitive.Root.State>('sprout-toast', className)}
    />
  );
}

export type ToastContentProps = ToastPrimitive.Content.Props;

export function ToastContent({ className, ...props }: ToastContentProps) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      {...props}
      className={stateClassName<ToastPrimitive.Content.State>('sprout-toast-content', className)}
    />
  );
}

export type ToastTitleProps = ToastPrimitive.Title.Props;

export function ToastTitle({ className, ...props }: ToastTitleProps) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      {...props}
      className={stateClassName<ToastPrimitive.Title.State>('sprout-toast-title', className)}
    />
  );
}

export type ToastDescriptionProps = ToastPrimitive.Description.Props;

export function ToastDescription({ className, ...props }: ToastDescriptionProps) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      {...props}
      className={stateClassName<ToastPrimitive.Description.State>('sprout-toast-description', className)}
    />
  );
}

export type ToastActionProps = ToastPrimitive.Action.Props;

export function ToastAction({
  className,
  render = <Button variant="outline" size="sm" />,
  ...props
}: ToastActionProps) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      {...props}
      className={stateClassName<ToastPrimitive.Action.State>('sprout-toast-action', className)}
    />
  );
}

export type ToastCloseProps = ToastPrimitive.Close.Props;

export function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-sm" />,
  ...props
}: ToastCloseProps) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      {...props}
      className={stateClassName<ToastPrimitive.Close.State>('sprout-toast-close', className)}
    >
      {children ?? <CloseIcon aria-hidden="true" />}
    </ToastPrimitive.Close>
  );
}

const toastIcons: Record<ToastType, ReactNode> = {
  success: <CheckCircleIcon aria-hidden="true" />,
  info: <InfoIcon aria-hidden="true" />,
  warning: <DangerIcon aria-hidden="true" />,
  error: <CloseCircleIcon aria-hidden="true" />,
  loading: <Spinner aria-hidden="true" />,
};

function ToastIcon({ type }: { type: string | undefined }) {
  const icon = type && type in toastIcons ? toastIcons[type as ToastType] : null;
  if (!icon) return null;
  return (
    <span data-slot="toast-icon" data-type={type} className="sprout-toast-icon">
      {icon}
    </span>
  );
}

function ToastList() {
  const { toasts } = useToastManager();
  return toasts.map(item => (
    <Toast key={item.id} toast={item}>
      <ToastContent>
        <ToastIcon type={item.type} />
        <div className="sprout-toast-text">
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastAction />
        <ToastClose />
      </ToastContent>
    </Toast>
  ));
}

export interface ToasterProps extends ToastProviderProps {
  toastManager?: ToastProviderProps['toastManager'];
}

export function Toaster({ children, toastManager = toast, ...props }: ToasterProps) {
  return (
    <ToastProvider toastManager={toastManager} {...props}>
      {children}
      <ToastPortal>
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  );
}
