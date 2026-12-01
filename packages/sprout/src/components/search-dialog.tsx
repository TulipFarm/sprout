'use client';

import { Children, Fragment, isValidElement, type ReactElement, type ReactNode, type Ref } from 'react';
import { CloseIcon } from './icons.js';
import { cn } from '../internal/classes.js';
import { Button } from './button.js';
import { Kbd } from './kbd.js';
import { Toggle } from './toggle.js';
import { Command, CommandGroup, CommandInput, CommandItem, CommandList } from './command.js';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  type DialogContentProps,
} from './dialog.js';

export interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  className?: string;
  container?: DialogContentProps['container'];
  children: ReactNode;
}

export function SearchDialog({
  open,
  onOpenChange,
  title,
  description,
  className,
  container,
  children,
}: SearchDialogProps) {
  return (
    <Dialog open={open} onOpenChange={next => onOpenChange(next)}>
      <DialogContent
        data-slot="search-dialog"
        placement="top"
        showCloseButton={false}
        container={container}
        className={cn('sprout-search-dialog', className)}
      >
        <DialogTitle className="sprout-command-sr-only">{title}</DialogTitle>
        <DialogDescription className="sprout-command-sr-only">{description}</DialogDescription>
        <Command shouldFilter={false} loop label={title} className="sprout-search-command">
          {children}
        </Command>
      </DialogContent>
    </Dialog>
  );
}

export interface SearchInputProps {
  ref?: Ref<HTMLInputElement>;
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  label: string;
  closeLabel?: string;
}

export function SearchInput({
  ref,
  value,
  onValueChange,
  placeholder,
  label,
  closeLabel = 'Close search',
}: SearchInputProps) {
  return (
    <div data-slot="search-input" className="sprout-search-input">
      <CommandInput
        ref={ref}
        value={value}
        onValueChange={onValueChange}
        placeholder={placeholder}
        aria-label={label}
      />
      <DialogClose render={<Button variant="ghost" size="icon-sm" aria-label={closeLabel} />}>
        <CloseIcon size="md" aria-hidden="true" />
      </DialogClose>
    </div>
  );
}

export interface SearchFiltersProps {
  label: string;
  children: ReactNode;
}

export function SearchFilters({ label, children }: SearchFiltersProps) {
  return (
    <div data-slot="search-filters" role="group" aria-label={label} className="sprout-search-filters">
      {children}
    </div>
  );
}

export interface SearchFilterProps {
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
  icon?: ReactNode;
  children: ReactNode;
}

export function SearchFilter({ pressed, onPressedChange, icon, children }: SearchFilterProps) {
  return (
    <Toggle
      data-slot="search-filter"
      variant="outline"
      size="sm"
      pressed={pressed}
      onPressedChange={next => onPressedChange(next)}
    >
      {icon}
      {children}
    </Toggle>
  );
}

export interface SearchListProps {
  label: string;
  children: ReactNode;
}

export function SearchList({ label, children }: SearchListProps) {
  return (
    <CommandList aria-label={label} className="sprout-search-list">
      {children}
    </CommandList>
  );
}

export interface SearchGroupProps {
  heading: string;
  count: number;
  children: ReactNode;
}

export function SearchGroup({ heading, count, children }: SearchGroupProps) {
  if (count === 0) return null;
  return (
    <CommandGroup
      className="sprout-search-group"
      heading={
        <span className="sprout-search-group-heading">
          {heading}{' '}
          <span data-slot="search-group-count" className="sprout-search-group-count">
            {count}
          </span>
        </span>
      }
    >
      {children}
    </CommandGroup>
  );
}

export interface SearchItemIconProps {
  children: ReactNode;
}

export function SearchItemIcon({ children }: SearchItemIconProps) {
  return (
    <span data-slot="search-item-icon" className="sprout-search-item-icon">
      {children}
    </span>
  );
}

export interface SearchItemProps {
  value: string;
  onSelect: () => void;
  media: ReactNode;
  title: string;
  meta?: string | undefined;
  detail?: string | undefined;
  trailing?: ReactNode;
}

export function SearchItem({ value, onSelect, media, title, meta, detail, trailing }: SearchItemProps) {
  return (
    <CommandItem value={value} onSelect={() => onSelect()} className="sprout-search-item">
      <span data-slot="search-item-media" className="sprout-search-item-media">
        {media}
      </span>
      <span className="sprout-search-item-text">
        <span className="sprout-search-item-line">
          <span data-slot="search-item-title" className="sprout-search-item-title">
            {title}
          </span>
          {meta && (
            <>
              <span aria-hidden="true" className="sprout-search-item-dot">
                ·
              </span>
              <span data-slot="search-item-meta" className="sprout-search-item-meta">
                {meta}
              </span>
            </>
          )}
        </span>
        {detail && (
          <span data-slot="search-item-detail" className="sprout-search-item-detail">
            {detail}
          </span>
        )}
      </span>
      {trailing && (
        <span data-slot="search-item-trailing" className="sprout-search-item-trailing">
          {trailing}
        </span>
      )}
      <Kbd variant="outline" aria-hidden="true" className="sprout-search-item-enter">
        ↵
      </Kbd>
    </CommandItem>
  );
}

function tiles(media: ReactNode) {
  const nodes =
    isValidElement(media) && media.type === Fragment
      ? (media as ReactElement<{ children?: ReactNode }>).props.children
      : media;
  return Children.toArray(nodes).map((node, index) => (
    <span key={index} data-slot="search-empty-tile" className="sprout-search-empty-tile">
      {node}
    </span>
  ));
}

export interface SearchEmptyProps {
  media?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function SearchEmpty({ media, title, description, action }: SearchEmptyProps) {
  return (
    <div data-slot="search-empty" role="status" className="sprout-search-empty">
      {media && (
        <div aria-hidden="true" className="sprout-search-empty-media">
          <span className="sprout-search-empty-tiles">{tiles(media)}</span>
        </div>
      )}
      <div className="sprout-search-empty-text">
        <p className="sprout-search-empty-title">{title}</p>
        <p className="sprout-search-empty-description">{description}</p>
      </div>
      {action}
    </div>
  );
}

export interface SearchFooterProps {
  children: ReactNode;
}

export function SearchFooter({ children }: SearchFooterProps) {
  return (
    <footer data-slot="search-footer" className="sprout-search-footer">
      {children}
    </footer>
  );
}

export interface SearchHintProps {
  keys: string;
  children: ReactNode;
}

export function SearchHint({ keys, children }: SearchHintProps) {
  return (
    <span data-slot="search-hint" className="sprout-search-hint">
      <Kbd variant="outline">{keys}</Kbd>
      {children}
    </span>
  );
}
