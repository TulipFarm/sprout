'use client';

import type { CSSProperties, ComponentProps } from 'react';
import { cn } from '../internal/classes.js';
import { useFieldControl } from './field.js';

export const textareaVariantNames = ['default', 'embedded'] as const;

export type TextareaVariant = (typeof textareaVariantNames)[number];

export interface TextareaProps extends ComponentProps<'textarea'> {
  variant?: TextareaVariant | null;
}

export function Textarea({ variant, rows, className, style, ...rest }: TextareaProps) {
  const props = useFieldControl(rest);
  const kind = variant ?? 'default';
  return (
    <textarea
      data-slot="textarea"
      data-variant={kind}
      rows={rows}
      {...props}
      style={rows ? ({ '--sprout-textarea-rows': rows, ...style } as CSSProperties) : style}
      className={cn('sprout-textarea', `sprout-textarea-variant-${kind}`, className)}
    />
  );
}
