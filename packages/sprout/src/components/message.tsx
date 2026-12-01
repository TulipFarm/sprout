import type { ComponentProps, ReactNode } from 'react';
import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cn } from '../internal/classes.js';

export const messageAlignNames = ['start', 'end'] as const;
export const messageBubbleVariantNames = [
  'default',
  'secondary',
  'muted',
  'tinted',
  'outline',
  'ghost',
  'destructive',
] as const;
export const messageReactionsSideNames = ['top', 'bottom'] as const;

export type MessageAlign = (typeof messageAlignNames)[number];
export type MessageBubbleVariant = (typeof messageBubbleVariantNames)[number];
export type MessageReactionsSide = (typeof messageReactionsSideNames)[number];

export type MessageGroupProps = ComponentProps<'div'>;

export function MessageGroup({ className, ...props }: MessageGroupProps) {
  return <div data-slot="message-group" className={cn('sprout-message-group', className)} {...props} />;
}

export interface MessageProps extends ComponentProps<'div'> {
  align?: MessageAlign;
}

export function Message({ align = 'start', className, ...props }: MessageProps) {
  return <div data-slot="message" data-align={align} className={cn('sprout-message', className)} {...props} />;
}

export type MessageAvatarProps = ComponentProps<'div'>;

export function MessageAvatar({ className, ...props }: MessageAvatarProps) {
  return <div data-slot="message-avatar" className={cn('sprout-message-avatar', className)} {...props} />;
}

export type MessageContentProps = ComponentProps<'div'>;

export function MessageContent({ className, ...props }: MessageContentProps) {
  return <div data-slot="message-content" className={cn('sprout-message-content', className)} {...props} />;
}

export type MessageHeaderProps = ComponentProps<'div'>;

export function MessageHeader({ className, ...props }: MessageHeaderProps) {
  return <div data-slot="message-header" className={cn('sprout-message-header', className)} {...props} />;
}

export type MessageFooterProps = ComponentProps<'div'>;

export function MessageFooter({ className, ...props }: MessageFooterProps) {
  return <div data-slot="message-footer" className={cn('sprout-message-footer', className)} {...props} />;
}

export interface MessageBubbleState extends Record<string, unknown> {
  slot: 'message-bubble';
  variant: MessageBubbleVariant;
}

export type MessageBubbleProps = useRender.ComponentProps<'div', MessageBubbleState> & {
  variant?: MessageBubbleVariant | undefined;
  reactions?: ReactNode;
};

export function MessageBubble({
  variant = 'default',
  reactions,
  className,
  render,
  ref,
  ...props
}: MessageBubbleProps) {
  const bubble = useRender({
    defaultTagName: 'div',
    ref,
    render,
    props: mergeProps<'div'>(
      {
        className: cn('sprout-message-bubble', `sprout-message-bubble-${variant}`, className),
      },
      props,
    ),
    state: { slot: 'message-bubble', variant },
  });
  if (reactions == null || reactions === false) return bubble;
  return (
    <div data-slot="message-bubble-frame" data-variant={variant} className="sprout-message-bubble-frame">
      {bubble}
      {reactions}
    </div>
  );
}

export interface MessageReactionsProps extends ComponentProps<'div'> {
  side?: MessageReactionsSide | undefined;
  align?: MessageAlign | undefined;
}

export function MessageReactions({ side = 'bottom', align = 'end', className, ...props }: MessageReactionsProps) {
  return (
    <div
      data-slot="message-reactions"
      data-align={align}
      data-side={side}
      className={cn('sprout-message-reactions', className)}
      {...props}
    />
  );
}
