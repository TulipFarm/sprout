'use client';

import { useMemo, useState, type ComponentProps, type ReactNode } from 'react';
import { cn } from '../internal/classes.js';
import { EntityAvatar, type AvatarSize } from './avatar.js';
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
} from './combobox.js';
import { GlobeIcon } from './icons/globe.js';
import { LockIcon } from './icons/lock.js';
import { UsersIcon } from './icons/users.js';
import { SearchField } from './search-field.js';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select.js';

export type AudienceKind = 'person' | 'team';

export interface AudienceOption {
  key: string;
  kind: AudienceKind;
  id: string;
  label: string;
  subtitle?: string | null | undefined;
  image?: string | null | undefined;
}

export interface AudienceAvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  kind: AudienceKind;
  id?: string;
  seed?: string;
  name: string;
  image?: string | null | undefined;
  size?: AvatarSize;
}

export function AudienceAvatar({ kind, id, seed, name, image, size = 'md', className, ...props }: AudienceAvatarProps) {
  if (kind === 'team') {
    return (
      <span
        data-slot="audience-avatar"
        data-kind="team"
        data-size={size}
        aria-hidden="true"
        className={cn('sprout-audience-avatar-team', className)}
        {...props}
      >
        <UsersIcon className="sprout-audience-avatar-team-icon" />
      </span>
    );
  }
  return (
    <EntityAvatar
      data-kind="person"
      aria-hidden="true"
      seed={seed ?? id ?? name}
      name={name}
      image={image}
      size={size}
      className={className}
      {...props}
    />
  );
}

const maxStoredRecent = 20;

export function readRecentAudiences(storageKey: string): string[] {
  if (!storageKey || typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function recordRecentAudience(storageKey: string, key: string): string[] {
  const next = [key, ...readRecentAudiences(storageKey).filter(item => item !== key)].slice(0, maxStoredRecent);
  if (storageKey && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      return next;
    }
  }
  return next;
}

type AudienceGroupKind = 'recommended' | 'teams' | 'people';

interface AudienceGroup {
  kind: AudienceGroupKind;
  value: string;
  items: AudienceOption[];
}

export interface AudiencePickerProps {
  id?: string;
  label?: string;
  placeholder?: string;
  emptyText?: string;
  loadingText?: string;
  options: readonly AudienceOption[];
  value?: AudienceOption | null | undefined;
  onSelect?: (option: AudienceOption) => void;
  onChange?: (option: AudienceOption | null) => void;
  onQueryChange?: (query: string) => void;
  totalCount?: number;
  recentKeys?: readonly string[];
  storageKey?: string;
  maxRecommended?: number;
  maxVisible?: number;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
}

function matchesAudience(option: AudienceOption, query: string) {
  if (!query) return true;
  const hay = `${option.label} ${option.subtitle ?? ''}`.toLowerCase();
  return hay.includes(query);
}

function isRenderable(value: ReactNode) {
  return value != null && value !== false && value !== '';
}

export function AudiencePicker({
  id,
  label = 'Add people and teams',
  placeholder = 'Add people and teams',
  emptyText = 'No people or teams match.',
  loadingText = 'Searching…',
  options,
  value,
  onSelect,
  onChange,
  onQueryChange,
  totalCount,
  recentKeys,
  storageKey,
  maxRecommended = 3,
  maxVisible = 20,
  loading = false,
  disabled = false,
  className,
}: AudiencePickerProps) {
  const controlledValue = value !== undefined;
  const [open, setOpen] = useState(false);
  const [draftQuery, setDraftQuery] = useState<string | null>(null);
  const [storedRecent, setStoredRecent] = useState<string[]>(() => (storageKey ? readRecentAudiences(storageKey) : []));

  const effectiveRecent = recentKeys ?? storedRecent;
  const recentSet = useMemo(() => new Set(effectiveRecent), [effectiveRecent]);
  const query = draftQuery ?? '';
  const inputValue = controlledValue ? (draftQuery ?? value?.label ?? '') : query;

  const { groups, totalMatches, shownCount } = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const matched = onQueryChange ? [...options] : options.filter(option => matchesAudience(option, trimmed));
    const result: AudienceGroup[] = [];
    const seen = new Set<string>();
    let shown = 0;

    if (!trimmed && effectiveRecent.length > 0 && maxRecommended > 0) {
      const recommended: AudienceOption[] = [];
      for (const key of effectiveRecent) {
        const hit = matched.find(option => option.key === key);
        if (hit && !seen.has(hit.key)) {
          recommended.push(hit);
          seen.add(hit.key);
          if (recommended.length >= maxRecommended) break;
        }
      }
      if (recommended.length) {
        result.push({ kind: 'recommended', value: 'Recommended', items: recommended });
        shown += recommended.length;
      }
    }

    const remaining = Math.max(0, maxVisible - shown);
    const allTeams = matched.filter(option => option.kind === 'team' && !seen.has(option.key));
    const allPeople = matched.filter(option => option.kind === 'person' && !seen.has(option.key));
    const teamTarget =
      allPeople.length === 0
        ? remaining
        : Math.min(allTeams.length, Math.max(Math.floor(remaining / 2), remaining - allPeople.length));
    const teams = allTeams.slice(0, teamTarget);
    if (teams.length) {
      result.push({ kind: 'teams', value: 'Teams', items: teams });
      shown += teams.length;
    }

    const people = allPeople.slice(0, Math.max(0, remaining - teams.length));
    if (people.length) {
      result.push({ kind: 'people', value: 'People', items: people });
      shown += people.length;
    }

    const total = onQueryChange && totalCount !== undefined ? Math.max(totalCount, matched.length) : matched.length;
    return { groups: result, totalMatches: total, shownCount: shown };
  }, [effectiveRecent, maxRecommended, maxVisible, onQueryChange, options, query, totalCount]);

  const updateQuery = (next: string | null) => {
    setDraftQuery(next);
    onQueryChange?.(next ?? '');
  };

  return (
    <div data-slot="audience-picker" className={cn('sprout-audience-picker', className)}>
      <Combobox
        items={groups}
        value={controlledValue ? value : null}
        open={open}
        onOpenChange={nextOpen => {
          setOpen(nextOpen);
          if (!nextOpen && controlledValue) {
            updateQuery(null);
          }
        }}
        inputValue={inputValue}
        onInputValueChange={(nextValue, details) => {
          if (details.reason === 'item-press') return;
          if (details.reason === 'input-clear') {
            updateQuery(controlledValue ? '' : null);
            if (controlledValue) onChange?.(null);
            return;
          }
          updateQuery(nextValue);
        }}
        filter={null}
        autoHighlight
        disabled={disabled}
        itemToStringLabel={option => option?.label ?? ''}
        isItemEqualToValue={(item, selectedItem) => item.key === selectedItem.key}
        onValueChange={option => {
          if (!option) {
            updateQuery(null);
            if (controlledValue) onChange?.(null);
            return;
          }
          if (storageKey) {
            setStoredRecent(recordRecentAudience(storageKey, option.key));
          }
          updateQuery(null);
          setOpen(false);
          onSelect?.(option);
          onChange?.(option);
        }}
      >
        <ComboboxInput
          id={id}
          aria-label={label}
          placeholder={placeholder}
          disabled={disabled}
          showClear={controlledValue ? Boolean(value) || inputValue.length > 0 : inputValue.length > 0}
          onClick={() => {
            if (!disabled) setOpen(true);
          }}
        />
        <ComboboxContent>
          <ComboboxEmpty>{loading ? loadingText : emptyText}</ComboboxEmpty>
          <ComboboxList>
            {(group: AudienceGroup, index: number) => (
              <ComboboxGroup key={group.value} items={group.items}>
                {index > 0 && <ComboboxSeparator />}
                <ComboboxLabel>{group.value}</ComboboxLabel>
                <ComboboxCollection>
                  {(option: AudienceOption) => {
                    const meta = option.kind === 'team' ? 'Team' : (option.subtitle ?? 'Person');
                    const hint =
                      group.kind === 'recommended' && recentSet.has(option.key) ? `Recently shared · ${meta}` : meta;
                    return (
                      <ComboboxItem key={option.key} value={option}>
                        <span className="sprout-audience-picker-option">
                          <AudienceAvatar
                            kind={option.kind}
                            id={option.id}
                            name={option.label}
                            image={option.image}
                            size="sm"
                          />
                          <span className="sprout-audience-picker-option-text">
                            <span className="sprout-audience-picker-option-label">{option.label}</span>
                            <span className="sprout-audience-picker-option-hint">{hint}</span>
                          </span>
                        </span>
                      </ComboboxItem>
                    );
                  }}
                </ComboboxCollection>
              </ComboboxGroup>
            )}
          </ComboboxList>
          {totalMatches > shownCount && (
            <p className="sprout-audience-picker-overflow">
              Showing {shownCount} of {totalMatches} matches. Type to narrow.
            </p>
          )}
        </ComboboxContent>
      </Combobox>
    </div>
  );
}

export type GeneralAccessMode = 'restricted' | 'everyone';

export interface GeneralAccessRoleOption<R extends string = string> {
  value: R;
  label: string;
}

export interface GeneralAccessProps<R extends string = string> {
  id?: string;
  title?: string;
  mode: GeneralAccessMode;
  onModeChange: (mode: GeneralAccessMode) => void;
  restrictedLabel?: string;
  everyoneLabel?: string;
  restrictedDescription: string;
  everyoneDescription: string;
  role?: R;
  roles?: readonly GeneralAccessRoleOption<R>[];
  onRoleChange?: (role: R) => void;
  roleLabel?: string;
  disabled?: boolean;
  className?: string;
}

export function GeneralAccess<R extends string = string>({
  id,
  title = 'General access',
  mode,
  onModeChange,
  restrictedLabel = 'Restricted',
  everyoneLabel = 'Everyone',
  restrictedDescription,
  everyoneDescription,
  role,
  roles,
  onRoleChange,
  roleLabel = 'Default role',
  disabled = false,
  className,
}: GeneralAccessProps<R>) {
  const modeLabel = mode === 'everyone' ? everyoneLabel : restrictedLabel;
  const description = mode === 'everyone' ? everyoneDescription : restrictedDescription;
  const activeRoleLabel = roles?.find(item => item.value === role)?.label ?? role ?? '';

  return (
    <div data-slot="general-access" className={cn('sprout-general-access', className)}>
      <p className="sprout-general-access-title">{title}</p>
      <div className="sprout-general-access-row">
        <span
          data-slot="general-access-icon"
          data-mode={mode}
          aria-hidden="true"
          className="sprout-general-access-icon"
        >
          {mode === 'everyone' ? <GlobeIcon /> : <LockIcon />}
        </span>
        <div className="sprout-general-access-body">
          <div className="sprout-general-access-mode">
            <Select
              value={mode}
              disabled={disabled}
              onValueChange={next => {
                if (next === 'restricted' || next === 'everyone') onModeChange(next);
              }}
            >
              <SelectTrigger id={id} aria-label={title} size="sm" width="fit">
                <SelectValue>{modeLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="restricted">{restrictedLabel}</SelectItem>
                <SelectItem value="everyone">{everyoneLabel}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <p className="sprout-general-access-description">{description}</p>
        </div>
        {mode === 'everyone' && roles && roles.length > 0 && role !== undefined && onRoleChange && (
          <div className="sprout-general-access-role">
            <Select
              value={role}
              disabled={disabled}
              onValueChange={next => {
                if (next) onRoleChange(next as R);
              }}
            >
              <SelectTrigger aria-label={roleLabel} size="sm" width="fit">
                <SelectValue>{activeRoleLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {roles.map(item => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    </div>
  );
}

export interface AccessListProps extends Omit<ComponentProps<'div'>, 'title'> {
  title?: ReactNode;
  count?: number;
  filterQuery?: string;
  onFilterQueryChange?: (value: string) => void;
  filterThreshold?: number;
  filterLabel?: string;
  filterPlaceholder?: string;
  empty?: ReactNode;
}

export function AccessList({
  title = 'People and teams with access',
  count,
  filterQuery = '',
  onFilterQueryChange,
  filterThreshold = 5,
  filterLabel = 'Filter people and teams',
  filterPlaceholder = 'Filter people and teams',
  empty,
  className,
  children,
  ...props
}: AccessListProps) {
  const showFilter = Boolean(onFilterQueryChange) && ((count ?? 0) > filterThreshold || filterQuery.length > 0);
  const hasItems = count === undefined ? Boolean(children) : count > 0;

  return (
    <div data-slot="access-list" className={cn('sprout-access-list', className)} {...props}>
      {isRenderable(title) && <p className="sprout-access-list-title">{title}</p>}
      {showFilter && onFilterQueryChange && (
        <SearchField
          label={filterLabel}
          placeholder={filterPlaceholder}
          value={filterQuery}
          onChange={onFilterQueryChange}
        />
      )}
      {hasItems ? (
        <ul data-slot="access-list-items" className="sprout-access-list-items">
          {children}
        </ul>
      ) : (
        isRenderable(empty) && (
          <div data-slot="access-list-empty" className="sprout-access-list-empty">
            {empty}
          </div>
        )
      )}
    </div>
  );
}

export interface AccessListRowProps extends Omit<ComponentProps<'li'>, 'id'> {
  kind: AudienceKind;
  entityId?: string;
  name: string;
  subtitle?: ReactNode;
  image?: string | null | undefined;
  action?: ReactNode;
}

export function AccessListRow({
  kind,
  entityId,
  name,
  subtitle,
  image,
  action,
  className,
  ...props
}: AccessListRowProps) {
  return (
    <li data-slot="access-list-row" className={cn('sprout-access-list-row', className)} {...props}>
      <div className="sprout-access-list-row-identity">
        <AudienceAvatar kind={kind} id={entityId} name={name} image={image} size="md" />
        <div className="sprout-access-list-row-text">
          <span className="sprout-access-list-row-name">{name}</span>
          {isRenderable(subtitle) && <span className="sprout-access-list-row-subtitle">{subtitle}</span>}
        </div>
      </div>
      {isRenderable(action) && (
        <div data-slot="access-list-row-action" className="sprout-access-list-row-action">
          {action}
        </div>
      )}
    </li>
  );
}
