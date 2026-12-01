'use client';

import { Input as BaseInput } from '@base-ui/react/input';
import { cn, stateClassName } from '../internal/classes.js';
import { useFieldControl } from './field.js';

export const inputScaleNames = ['md', 'sm', 'lg'] as const;

export type InputScale = (typeof inputScaleNames)[number];
export type InputState = BaseInput.State;

export interface InputProps extends BaseInput.Props {
  scale?: InputScale | null;
}

export function Input({ scale, className, ...rest }: InputProps) {
  const props = useFieldControl(rest);
  const size = scale ?? 'md';
  return (
    <BaseInput
      data-slot="input"
      data-scale={size}
      {...props}
      className={stateClassName<InputState>(cn('sprout-input', `sprout-input-scale-${size}`), className)}
    />
  );
}
