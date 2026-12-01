'use client';

import { useRef, type KeyboardEvent } from 'react';
import { CloseIcon, SearchIcon } from './icons.js';
import { cn } from '../internal/classes.js';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from './input-group.js';

export interface SearchFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string | undefined;
  maxLength?: number | undefined;
  id?: string | undefined;
  className?: string | undefined;
}

export function SearchField({ label, value, onChange, placeholder, maxLength, id, className }: SearchFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Escape' || !value) return;
    event.preventDefault();
    event.stopPropagation();
    onChange('');
  };
  return (
    <InputGroup data-slot="search-field" className={cn('sprout-search-field', className)}>
      <InputGroupAddon>
        <SearchIcon size="md" aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        ref={input}
        id={id}
        type="search"
        aria-label={label}
        maxLength={maxLength}
        value={value}
        placeholder={placeholder ?? label}
        autoComplete="off"
        spellCheck={false}
        onChange={event => onChange(event.currentTarget.value)}
        onKeyDown={onKeyDown}
      />
      {value && (
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            data-slot="search-field-clear"
            size="icon"
            aria-label="Clear search"
            className="sprout-search-field-clear"
            onClick={() => {
              onChange('');
              input.current?.focus();
            }}
          >
            <CloseIcon size="sm" aria-hidden="true" />
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  );
}
