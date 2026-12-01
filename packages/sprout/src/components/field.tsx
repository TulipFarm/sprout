'use client';

import { createContext, useContext, useId, type AriaAttributes, type ReactElement, type ReactNode } from 'react';
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { CheckIcon } from './icons.js';
import { cn } from '../internal/classes.js';
import { Badge } from './badge.js';
import { RadioGroup, RadioGroupItem } from './radio-group.js';
import { Separator, type SeparatorLabelProps } from './separator.js';

export const fieldLabelVisibilityNames = ['visible', 'screen-reader'] as const;
export const choiceGroupTypeNames = ['checkbox', 'radio'] as const;
export const choiceGroupLayoutNames = ['list', 'columns'] as const;
export const checkboxFieldVariantNames = ['default', 'neutral'] as const;

export type FieldLabelVisibility = (typeof fieldLabelVisibilityNames)[number];
export type ChoiceGroupType = (typeof choiceGroupTypeNames)[number];
export type ChoiceGroupLayout = (typeof choiceGroupLayoutNames)[number];
export type CheckboxFieldVariant = (typeof checkboxFieldVariantNames)[number];

export type Requirement = { required: true; optional?: never } | { optional: true; required?: never };

export const FieldsDisabled = createContext(false);

interface FieldControl {
  id: string;
  describedBy: string | undefined;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

const FieldControlContext = createContext<FieldControl | null>(null);

export interface FieldControlProps {
  id?: string | undefined;
  disabled?: boolean | undefined;
  'aria-describedby'?: string | undefined;
  'aria-invalid'?: AriaAttributes['aria-invalid'];
  'aria-required'?: AriaAttributes['aria-required'];
  'aria-label'?: string | undefined;
  'aria-labelledby'?: string | undefined;
}

export function useFieldControl<P extends FieldControlProps>(props: P): P {
  const field = useContext(FieldControlContext);
  if (!field || props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined) return props;
  return {
    ...props,
    id: field.id,
    disabled: field.disabled || props.disabled,
    'aria-describedby': ids(field.describedBy, props['aria-describedby']),
    'aria-invalid': field.invalid || props['aria-invalid'],
    'aria-required': field.required || props['aria-required'],
  };
}

function ids(...values: (string | false | undefined)[]) {
  const tokens = values.flatMap(value => (value ? value.split(/\s+/) : []));
  return [...new Set(tokens.filter(Boolean))].join(' ') || undefined;
}

function RequirementMarker({ required, id }: { required: boolean; id: string | undefined }) {
  if (!required) return null;
  return (
    <>
      <span aria-hidden data-slot="requirement" className="sprout-field-requirement">
        *
      </span>
      {id && (
        <span id={id} className="sprout-field-sr-only">
          Required
        </span>
      )}
    </>
  );
}

export type FieldProps = Requirement & {
  label: string;
  labelVisibility?: FieldLabelVisibility | undefined;
  helper?: ReactNode;
  error?: string | undefined;
  counter?: string | undefined;
  id?: string | undefined;
  disabled?: boolean | undefined;
  className?: string | undefined;
  children: ReactElement;
};

export function Field({
  label,
  labelVisibility = 'visible',
  helper,
  error,
  counter,
  id,
  disabled,
  required,
  className,
  children,
}: FieldProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const locked = useContext(FieldsDisabled) || disabled === true;
  const lineId = error ? `${controlId}-error` : helper ? `${controlId}-helper` : undefined;
  const counterId = counter ? `${controlId}-counter` : undefined;
  const control: FieldControl = {
    id: controlId,
    describedBy: ids(lineId, counterId),
    invalid: Boolean(error),
    required: required === true,
    disabled: locked,
  };
  return (
    <div
      data-slot="field"
      data-disabled={locked || undefined}
      data-invalid={error ? true : undefined}
      className={cn('sprout-field', className)}
    >
      <div
        data-slot="field-header"
        className={labelVisibility === 'screen-reader' ? 'sprout-field-sr-only' : 'sprout-field-header'}
      >
        <div className="sprout-field-heading">
          <label data-slot="label" htmlFor={controlId} className="sprout-field-label">
            {label}
          </label>
          <RequirementMarker required={required === true} id={undefined} />
        </div>
        {counter && (
          <p id={counterId} data-slot="field-counter" className="sprout-field-counter">
            {counter}
          </p>
        )}
      </div>
      <FieldControlContext value={control}>{children}</FieldControlContext>
      {error ? (
        <p id={lineId} data-slot="field-error" className="sprout-field-message sprout-field-error">
          {error}
        </p>
      ) : helper ? (
        <p id={lineId} data-slot="field-helper" className="sprout-field-message">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

function FieldCheckbox({
  variant = 'default',
  className,
  ...props
}: BaseCheckbox.Root.Props & { variant?: CheckboxFieldVariant | undefined }) {
  return (
    <BaseCheckbox.Root
      data-slot="checkbox"
      data-variant={variant}
      className={cn('sprout-field-checkbox', className)}
      {...props}
    >
      <BaseCheckbox.Indicator data-slot="checkbox-indicator" className="sprout-field-checkbox-indicator">
        <CheckIcon aria-hidden="true" />
      </BaseCheckbox.Indicator>
    </BaseCheckbox.Root>
  );
}

export interface ChoiceOption<V extends string> {
  value: V;
  label: string;
  description?: string | undefined;
  disabled?: boolean | undefined;
}

export type ChoiceGroupProps<V extends string> = Requirement & {
  legend: string;
  legendVisibility?: FieldLabelVisibility | undefined;
  helper?: ReactNode;
  error?: string | undefined;
  warning?: string | undefined;
  options: readonly ChoiceOption<V>[];
  layout?: ChoiceGroupLayout | undefined;
  disabled?: boolean | undefined;
  id?: string | undefined;
  className?: string | undefined;
} & (
    | {
        type: 'checkbox';
        value: readonly V[];
        onValueChange: (value: V[]) => void;
      }
    | { type: 'radio'; value: V; onValueChange: (value: V) => void }
  );

export function ChoiceGroup<V extends string>(props: ChoiceGroupProps<V>) {
  const {
    legend,
    legendVisibility = 'visible',
    helper,
    error,
    warning,
    options,
    layout = 'list',
    required,
    className,
  } = props;
  const generatedId = useId();
  const groupId = props.id ?? generatedId;
  const locked = useContext(FieldsDisabled) || props.disabled === true;
  const radio = props.type === 'radio';
  const legendId = `${groupId}-legend`;
  const errorId = error ? `${groupId}-error` : undefined;
  const helperId = helper ? `${groupId}-helper` : undefined;
  const markerId = !radio && required ? `${groupId}-requirement` : undefined;
  const labelling = {
    id: groupId,
    'aria-labelledby': legendId,
    'aria-describedby': ids(errorId, helperId, markerId),
  };

  const rows = options.map((option, index) => {
    const checked = props.type === 'checkbox' ? props.value.includes(option.value) : props.value === option.value;
    const disabled = locked || option.disabled === true;
    const descriptionId = option.description ? `${groupId}-option-${index}-description` : undefined;
    let control: ReactElement;
    if (props.type === 'checkbox') {
      const { value, onValueChange } = props;
      control = (
        <FieldCheckbox
          checked={checked}
          disabled={disabled}
          aria-describedby={descriptionId}
          aria-invalid={error ? true : undefined}
          onCheckedChange={next =>
            onValueChange(next ? [...value, option.value] : value.filter(item => item !== option.value))
          }
        />
      );
    } else {
      control = (
        <RadioGroupItem
          className="sprout-field-radio"
          value={option.value}
          disabled={disabled}
          aria-describedby={descriptionId}
        />
      );
    }
    return (
      <div
        key={option.value}
        data-slot="choice-option"
        data-checked={checked || undefined}
        data-disabled={disabled || undefined}
        className="sprout-choice-option"
      >
        <label className="sprout-choice-option-label">
          {control}
          <span className="sprout-choice-option-text">{option.label}</span>
        </label>
        {option.description && (
          <p id={descriptionId} className="sprout-choice-option-description">
            {option.description}
          </p>
        )}
      </div>
    );
  });

  const content = (
    <>
      <div className={legendVisibility === 'screen-reader' ? 'sprout-field-sr-only' : 'sprout-choice-group-legend'}>
        <p id={legendId} className="sprout-choice-group-legend-text">
          {legend}
        </p>
        <RequirementMarker required={required === true} id={markerId} />
        {warning && <Badge variant="warning">{warning}</Badge>}
      </div>
      {helper && (
        <p id={helperId} className="sprout-field-message">
          {helper}
        </p>
      )}
      <div data-slot="choice-group-options" data-layout={layout} className="sprout-choice-group-options">
        {rows}
      </div>
      {error && (
        <p id={errorId} className="sprout-field-message sprout-field-error">
          {error}
        </p>
      )}
    </>
  );

  const classes = cn('sprout-choice-group', className);
  if (props.type === 'radio') {
    const { onValueChange } = props;
    return (
      <RadioGroup
        data-slot="choice-group"
        data-type="radio"
        className={classes}
        value={props.value}
        disabled={locked}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        {...labelling}
        onValueChange={next => {
          const option = options.find(item => item.value === next);
          if (option) onValueChange(option.value);
        }}
      >
        {content}
      </RadioGroup>
    );
  }
  return (
    <div
      role="group"
      data-slot="choice-group"
      data-type="checkbox"
      data-disabled={locked || undefined}
      className={classes}
      {...labelling}
    >
      {content}
    </div>
  );
}

export interface CheckboxFieldProps {
  label: string;
  helper?: ReactNode;
  error?: string | undefined;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean | undefined;
  variant?: CheckboxFieldVariant | undefined;
  id?: string | undefined;
  className?: string | undefined;
}

export function CheckboxField({
  label,
  helper,
  error,
  checked,
  onCheckedChange,
  disabled,
  id,
  variant,
  className,
}: CheckboxFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const locked = useContext(FieldsDisabled) || disabled === true;
  const lineId = error ? `${fieldId}-error` : helper ? `${fieldId}-helper` : undefined;
  return (
    <div
      id={fieldId}
      data-slot="checkbox-field"
      data-disabled={locked || undefined}
      className={cn('sprout-checkbox-field', className)}
    >
      <label className="sprout-checkbox-field-label">
        <FieldCheckbox
          variant={variant}
          checked={checked}
          disabled={locked}
          aria-describedby={lineId}
          aria-invalid={error ? true : undefined}
          onCheckedChange={next => onCheckedChange(next)}
        />
        <span className="sprout-checkbox-field-text">{label}</span>
      </label>
      {error ? (
        <p id={lineId} className="sprout-field-message sprout-field-error sprout-checkbox-field-message">
          {error}
        </p>
      ) : helper ? (
        <p id={lineId} className="sprout-field-message sprout-checkbox-field-message">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

export type FieldSeparatorProps = Omit<SeparatorLabelProps, 'variant' | 'children'> & {
  children?: SeparatorLabelProps['children'];
};

export function FieldSeparator({ className, children = null, ...props }: FieldSeparatorProps) {
  return (
    <Separator data-slot="field-separator" className={cn('sprout-field-separator', className)} {...props}>
      {children}
    </Separator>
  );
}
