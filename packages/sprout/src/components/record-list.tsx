'use client';

import {
  useCallback,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { cn } from '../internal/classes.js';
import { Button } from './button.js';
import { Skeleton, SkeletonGroup } from './skeleton.js';
import { StatePanel } from '../internal/state-panel.js';

export const recordListStatusNames = ['ready', 'loading', 'error'] as const;
export const recordListDensityNames = ['md', 'sm'] as const;

export type RecordListStatus = (typeof recordListStatusNames)[number];
export type RecordListDensity = (typeof recordListDensityNames)[number];

export const recordListMaxValues = 4;

export interface RecordListItem {
  id: string;
  title: string;
}

export interface RecordListValue {
  label: string;
  value: ReactNode;
  text?: string | undefined;
}

export interface RecordListHandle {
  focusFirst: () => void;
}

export interface RecordListProps<T extends RecordListItem> {
  items: T[];
  label: string;
  renderTitle?: ((item: T) => ReactNode) | undefined;
  values?: ((item: T) => RecordListValue[]) | undefined;
  badges?: ((item: T) => ReactNode) | undefined;
  renderActions?: ((item: T) => ReactNode) | undefined;
  onItemOpen?: ((item: T) => void) | undefined;
  status?: RecordListStatus | undefined;
  error?: ReactNode;
  onRetry?: (() => void) | undefined;
  empty?: ReactNode;
  footer?: ReactNode;
  density?: RecordListDensity | undefined;
  ref?: Ref<RecordListHandle> | undefined;
  className?: string | undefined;
}

const SKELETON_ROWS = 5;
const ROW = 'data-record-list-row';
const SAVED_TAB = 'data-record-list-tabindex';
const FOCUSABLE =
  'a[href], area[href], button, input, select, textarea, iframe, summary, [contenteditable=""], [contenteditable="true"], [tabindex]';

const rowsName = (label: string, count: number) => `${label}, ${count} ${count === 1 ? 'row' : 'rows'}`;
const hint = (entry: RecordListValue) =>
  entry.text ?? (typeof entry.value === 'string' || typeof entry.value === 'number' ? String(entry.value) : undefined);

function syncTabStops(list: HTMLElement) {
  for (const row of list.querySelectorAll<HTMLElement>(`[${ROW}]`)) {
    const active = row.tabIndex === 0;
    for (const control of row.querySelectorAll<HTMLElement>(FOCUSABLE)) {
      if (active) {
        const saved = control.getAttribute(SAVED_TAB);
        if (saved === null) continue;
        if (saved === '') control.removeAttribute('tabindex');
        else control.setAttribute('tabindex', saved);
        control.removeAttribute(SAVED_TAB);
      } else if (!control.hasAttribute(SAVED_TAB) && control.tabIndex >= 0) {
        control.setAttribute(SAVED_TAB, control.getAttribute('tabindex') ?? '');
        control.setAttribute('tabindex', '-1');
      }
    }
  }
}

function SkeletonRows() {
  return (
    <SkeletonGroup
      label="Loading rows"
      gap="sm"
      className="sprout-record-list-skeleton"
      data-slot="record-list-skeleton"
    >
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div key={index} className="sprout-record-list-skeleton-row">
          <div className="sprout-record-list-skeleton-main">
            <Skeleton className="sprout-record-list-skeleton-title" />
            <Skeleton className="sprout-record-list-skeleton-values" />
          </div>
          <Skeleton shape="action" />
        </div>
      ))}
    </SkeletonGroup>
  );
}

export function RecordList<T extends RecordListItem>({
  items,
  label,
  renderTitle,
  values,
  badges,
  renderActions,
  onItemOpen,
  status = 'ready',
  error,
  onRetry,
  empty,
  footer,
  density = 'md',
  ref,
  className,
}: RecordListProps<T>) {
  const id = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const stateRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const loading = status === 'loading';
  const showRows = status !== 'error' && items.length > 0;
  const current = items.some(item => item.id === activeId) ? activeId : (items[0]?.id ?? null);

  const rowOf = useCallback(
    (itemId: string) =>
      [...(listRef.current?.querySelectorAll<HTMLElement>(`[${ROW}]`) ?? [])].find(
        row => row.dataset.recordListRow === itemId,
      ),
    [],
  );

  const flushFocus = useCallback(() => {
    if (!pendingFocus.current || loading) return;
    pendingFocus.current = false;
    if (showRows && items[0]) {
      setActiveId(items[0].id);
      rowOf(items[0].id)?.focus();
    } else stateRef.current?.focus();
  }, [items, loading, rowOf, showRows]);

  const latestFlush = useRef(flushFocus);
  useLayoutEffect(() => {
    latestFlush.current = flushFocus;
    flushFocus();
  });

  useImperativeHandle(
    ref,
    () => ({
      focusFirst() {
        pendingFocus.current = true;
        setTimeout(() => latestFlush.current());
      },
    }),
    [],
  );

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    syncTabStops(list);
    const observer = new MutationObserver(() => syncTabStops(list));
    observer.observe(list, { childList: true, subtree: true });
    return () => observer.disconnect();
  });

  const move = (event: KeyboardEvent<HTMLUListElement>) => {
    const row = event.target as HTMLElement;
    if (!row.hasAttribute(ROW) || event.altKey || event.ctrlKey || event.metaKey) return;
    const index = items.findIndex(item => item.id === row.dataset.recordListRow);
    const item = items[index];
    if (!item) return;
    if (event.key === 'Enter') {
      if (!onItemOpen || event.repeat) return;
      event.preventDefault();
      onItemOpen(item);
      return;
    }
    const target =
      event.key === 'ArrowDown'
        ? items[Math.min(index + 1, items.length - 1)]
        : event.key === 'ArrowUp'
          ? items[Math.max(index - 1, 0)]
          : event.key === 'Home'
            ? items[0]
            : event.key === 'End'
              ? items.at(-1)
              : undefined;
    if (!target || event.shiftKey) return;
    event.preventDefault();
    setActiveId(target.id);
    rowOf(target.id)?.focus();
  };

  const open = (event: MouseEvent<HTMLElement>, item: T) => {
    const target = event.target as HTMLElement;
    const row = event.currentTarget;
    if (!onItemOpen || !row.contains(target)) return;
    const control = target.closest(FOCUSABLE);
    if (control && control !== row && row.contains(control)) return;
    if (target.closest('[data-slot="record-list-actions"]')) return;
    if (window.getSelection()?.toString()) return;
    onItemOpen(item);
  };

  const emptyContent =
    empty === undefined ? (
      <StatePanel
        kind="empty"
        heading="h3"
        title="No rows to show"
        description="Rows show here when they are added or match the search and filters."
      />
    ) : typeof empty === 'string' ? (
      <p className="sprout-record-list-empty-text">{empty}</p>
    ) : (
      empty
    );

  return (
    <div
      data-slot="record-list"
      data-density={density}
      data-status={status}
      className={cn('sprout-record-list', className)}
    >
      {status === 'error' ? (
        <div ref={stateRef} tabIndex={-1} data-slot="record-list-state" className="sprout-record-list-state">
          <StatePanel
            kind="error"
            heading="h3"
            title="Rows did not load"
            description={error ?? 'Something went wrong while loading the rows.'}
          >
            {onRetry ? (
              <Button variant="outline" onClick={onRetry}>
                Try again
              </Button>
            ) : null}
          </StatePanel>
        </div>
      ) : showRows ? (
        <>
          <ul
            ref={listRef}
            aria-label={rowsName(label, items.length)}
            aria-busy={loading || undefined}
            data-slot="record-list-items"
            className="sprout-record-list-items"
            onKeyDown={move}
          >
            {items.map((item, index) => {
              const shown = values?.(item).slice(0, recordListMaxValues) ?? [];
              const badgeContent = badges?.(item);
              const hasBadges = badgeContent != null && badgeContent !== false;
              const actions = renderActions?.(item);
              const valuesId = `${id}-${index}-values`;
              const badgesId = `${id}-${index}-badges`;
              const described = [shown.length > 0 && valuesId, hasBadges && badgesId].filter(Boolean).join(' ');
              return (
                <li
                  key={item.id}
                  data-record-list-row={item.id}
                  tabIndex={item.id === current ? 0 : -1}
                  aria-label={item.title}
                  aria-describedby={described || undefined}
                  data-slot="record-list-item"
                  data-openable={onItemOpen ? '' : undefined}
                  className="sprout-record-list-item"
                  onFocus={event => {
                    if (event.currentTarget.contains(event.target)) setActiveId(item.id);
                  }}
                  onClick={event => open(event, item)}
                >
                  <div data-slot="record-list-title" className="sprout-record-list-title" title={item.title}>
                    {renderTitle ? renderTitle(item) : item.title}
                  </div>
                  {shown.length > 0 && (
                    <dl id={valuesId} data-slot="record-list-values" className="sprout-record-list-values">
                      {shown.map((entry, position) => (
                        <div key={`${entry.label}-${position}`} className="sprout-record-list-value">
                          <dt>{entry.label}</dt>
                          <dd title={hint(entry)}>{entry.value}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  {hasBadges && (
                    <div id={badgesId} data-slot="record-list-badges" className="sprout-record-list-badges">
                      {badgeContent}
                    </div>
                  )}
                  {actions != null && actions !== false && (
                    <div data-slot="record-list-actions" className="sprout-record-list-actions">
                      {actions}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <span role="status" className="sprout-record-list-sr-only">
            {loading ? 'Loading rows…' : ''}
          </span>
        </>
      ) : (
        <div ref={stateRef} tabIndex={-1} data-slot="record-list-state" className="sprout-record-list-state">
          {loading ? <SkeletonRows /> : emptyContent}
        </div>
      )}
      {footer != null && footer !== false && (
        <div data-slot="record-list-footer" className="sprout-record-list-footer">
          {footer}
        </div>
      )}
    </div>
  );
}
