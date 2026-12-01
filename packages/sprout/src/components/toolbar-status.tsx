'use client';

import { Children, type ReactNode } from 'react';
import { Button } from './button.js';
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from './popover.js';

export interface ToolbarStatusProps {
  label: string;
  message: string;
  error?: boolean;
  children?: ReactNode;
  defaultOpen?: boolean;
}

export function ToolbarStatus({ label, message, error = false, children, defaultOpen = false }: ToolbarStatusProps) {
  const tone = error ? 'error' : 'success';
  const hasActions = Children.toArray(children).length > 0;
  return (
    <Popover defaultOpen={defaultOpen}>
      <span
        data-slot="toolbar-status-message"
        role={error ? 'alert' : 'status'}
        className="sprout-toolbar-status-message"
      >
        {message}
      </span>
      <PopoverTrigger
        data-slot="toolbar-status-trigger"
        data-status={tone}
        className="sprout-toolbar-status-trigger"
        render={<Button variant={error ? 'destructive' : 'outline'} size="sm" />}
      >
        <span className="sprout-toolbar-status-label">{label}</span>
      </PopoverTrigger>
      <PopoverContent
        data-slot="toolbar-status-content"
        data-status={tone}
        align="end"
        className="sprout-toolbar-status-content"
      >
        <div className="sprout-toolbar-status-header">
          <PopoverTitle className="sprout-toolbar-status-title">{label}</PopoverTitle>
          <PopoverDescription>{message}</PopoverDescription>
        </div>
        {hasActions && (
          <div data-slot="toolbar-status-actions" className="sprout-toolbar-status-actions">
            {children}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
