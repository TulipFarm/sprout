import { useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react';
import { cn } from '../internal/classes.js';
import { Button } from './button.js';
import { Spinner } from './spinner.js';

export const mentionStatusToneNames = ['loading', 'empty', 'error'] as const;

export type MentionStatusTone = (typeof mentionStatusToneNames)[number];

export interface MentionListProps extends Omit<ComponentProps<'div'>, 'id' | 'children'> {
  id: string;
  label: string;
  status?: ReactNode;
  announcement?: string | undefined;
  children?: ReactNode;
}

export function MentionList({ id, label, status, announcement, children, className, ...props }: MentionListProps) {
  return (
    <div data-slot="mention-list" className={cn('sprout-mention-list', className)} {...props}>
      <ul id={id} role="listbox" aria-label={label} className="sprout-mention-list-options">
        {children}
      </ul>
      {status}
      <p role="status" className="sprout-mention-list-announcement">
        {announcement}
      </p>
    </div>
  );
}

export interface MentionOptionProps extends Omit<ComponentProps<'li'>, 'id' | 'title' | 'children' | 'onSelect'> {
  id: string;
  active: boolean;
  onSelect: () => void;
  media?: ReactNode;
  title: string;
  description?: string | undefined;
  trailing?: ReactNode;
}

export function MentionOption({
  id,
  active,
  onSelect,
  media,
  title,
  description,
  trailing,
  className,
  ...props
}: MentionOptionProps) {
  const option = useRef<HTMLLIElement>(null);
  useEffect(() => {
    const el = option.current;
    const list = el?.closest<HTMLElement>('.sprout-mention-list-options');
    if (!active || !el || !list) return;
    const item = el.getBoundingClientRect();
    const view = list.getBoundingClientRect();
    if (item.top < view.top + 4) list.scrollTop -= view.top + 4 - item.top;
    else if (item.bottom > view.bottom - 4) list.scrollTop += item.bottom - view.bottom + 4;
  }, [active]);
  return (
    <li
      ref={option}
      id={id}
      role="option"
      aria-selected={active}
      data-slot="mention-option"
      data-active={active ? '' : undefined}
      className={cn('sprout-mention-option', className)}
      {...props}
      onMouseDown={event => event.preventDefault()}
      onClick={onSelect}
    >
      {media != null && media !== false && (
        <span data-slot="mention-option-media" className="sprout-mention-option-media">
          {media}
        </span>
      )}
      <span className="sprout-mention-option-text">
        <span className="sprout-mention-option-title" title={title}>
          {title}
        </span>
        {description && <span className="sprout-mention-option-description">{description}</span>}
      </span>
      {trailing != null && trailing !== false && (
        <span data-slot="mention-option-trailing" className="sprout-mention-option-trailing">
          {trailing}
        </span>
      )}
    </li>
  );
}

export interface MentionGroupProps {
  label: string;
  children: ReactNode;
}

export function MentionGroup({ label, children }: MentionGroupProps) {
  const id = useId();
  return (
    <li role="presentation" data-slot="mention-group" className="sprout-mention-group">
      <span id={id} aria-hidden="true" className="sprout-mention-group-label">
        {label}
      </span>
      <ul role="group" aria-labelledby={id} className="sprout-mention-group-options">
        {children}
      </ul>
    </li>
  );
}

export interface MentionStatusAction {
  label: string;
  onAction: () => void;
}

export interface MentionStatusProps {
  tone: MentionStatusTone;
  children: ReactNode;
  action?: MentionStatusAction | undefined;
}

export function MentionStatus({ tone, children, action }: MentionStatusProps) {
  return (
    <div
      data-slot="mention-status"
      data-tone={tone}
      role={tone === 'error' ? 'alert' : 'status'}
      className="sprout-mention-status"
    >
      {tone === 'loading' && <Spinner aria-hidden="true" />}
      <span className="sprout-mention-status-text">{children}</span>
      {action && (
        <Button
          size="sm"
          variant="outline"
          className="sprout-mention-status-action"
          onMouseDown={event => event.preventDefault()}
          onClick={action.onAction}
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}
