'use client';

import { useId, type ComponentProps, type CSSProperties, type ReactNode } from 'react';
import { ArrowRightIcon } from './icons.js';
import { cn } from '../internal/classes.js';
import { BrandStack, type BrandStackItem } from './brand-icon.js';

export interface PromptListItem {
  id: string;
  label: string;
  icon: ReactNode;
  brands?: readonly BrandStackItem[] | undefined;
}

export interface PromptListProps extends Omit<ComponentProps<'section'>, 'title' | 'children' | 'onSelect'> {
  title: string;
  showTitle?: boolean | undefined;
  items: readonly PromptListItem[];
  onSelect: (id: string) => void;
  disabled?: boolean | undefined;
}

export function PromptList({
  title,
  showTitle = true,
  items,
  onSelect,
  disabled = false,
  className,
  ...props
}: PromptListProps) {
  const heading = useId();
  return (
    <section
      data-slot="prompt-list"
      data-disabled={disabled || undefined}
      {...props}
      aria-labelledby={showTitle ? heading : undefined}
      aria-label={showTitle ? undefined : title}
      className={cn('sprout-prompt-list', className)}
    >
      {showTitle && (
        <h3 id={heading} className="sprout-prompt-list-title">
          {title}
        </h3>
      )}
      <ul className="sprout-prompt-list-items">
        {items.map((item, index) => (
          <li
            key={item.id}
            data-slot="prompt-list-item"
            className="sprout-prompt-list-item"
            style={{ '--sprout-prompt-index': index } as CSSProperties}
          >
            <span aria-hidden="true" className="sprout-prompt-list-icon">
              {item.icon}
            </span>
            <button
              type="button"
              disabled={disabled}
              title={item.label}
              onClick={() => onSelect(item.id)}
              className="sprout-prompt-list-button"
            >
              {item.label}
            </button>
            {!!item.brands?.length && <BrandStack brands={item.brands} className="sprout-prompt-list-brands" />}
            <ArrowRightIcon aria-hidden="true" className="sprout-prompt-list-arrow" />
          </li>
        ))}
      </ul>
    </section>
  );
}
