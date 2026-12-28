import { Extension, type Editor, type Range } from '@tiptap/core';
import { PluginKey } from '@tiptap/pm/state';
import Suggestion, { exitSuggestion, type SuggestionKeyDownProps, type SuggestionProps } from '@tiptap/suggestion';
import type { ReactNode } from 'react';

export interface ChatMenuItem {
  key: string;
  label: string;
  description?: string | undefined;
  media?: ReactNode;
  trailing?: ReactNode;
  run: (editor: Editor, range: Range) => void;
}

export interface ChatMenuSection {
  id: string;
  label: string;
  load: (query: string, signal: AbortSignal) => ChatMenuItem[] | Promise<ChatMenuItem[]>;
}

export interface ChatMenuState {
  char: string;
  query: string;
  groups: { id: string; label: string; items: ChatMenuItem[] }[];
  items: ChatMenuItem[];
  active: number;
  loading: string[];
  failed: string[];
  retry: () => void;
  select: (index: number) => void;
  dismiss: () => void;
  clear: () => void;
}

interface Entry {
  section: ChatMenuSection;
  items: ChatMenuItem[];
  pending: boolean;
  failed: boolean;
}

const searchDelay = 250;
const loadingDelay = 300;
const laterTrigger = /\s[@#/]/u;

export const matchesQuery = (item: { label: string; description?: string | undefined }, query: string) =>
  `${item.label} ${item.description ?? ''}`.toLowerCase().includes(query.trim().toLowerCase());

export function chatMenuExtension({
  char,
  sections,
  onState,
}: {
  char: string;
  sections: () => ChatMenuSection[];
  onState: (state: ChatMenuState | null) => void;
}) {
  const key = new PluginKey(`chatMenu-${char}`);
  return Extension.create({
    name: `chatMenu-${char}`,
    addProseMirrorPlugins() {
      return [
        Suggestion({
          editor: this.editor,
          pluginKey: key,
          char,
          allowSpaces: true,
          minQueryLength: Number.POSITIVE_INFINITY,
          allow: ({ state, range }) => {
            const query = state.doc.textBetween(range.from + char.length, range.to);
            return !/^\s/u.test(query) && !laterTrigger.test(query);
          },
          items: () => [],
          command: () => {},
          render: () => {
            const remote = new Set<string>();
            let current: SuggestionProps | null = null;
            let entries: Entry[] = [];
            let request = new AbortController();
            let searchTimer: ReturnType<typeof setTimeout> | undefined;
            let loadingTimer: ReturnType<typeof setTimeout> | undefined;
            let slow = false;
            let shown = false;
            let active: string | undefined;
            let exhausted: string | null = null;

            const items = () => entries.flatMap(entry => entry.items);
            const stop = () => {
              request.abort();
              clearTimeout(searchTimer);
              clearTimeout(loadingTimer);
            };
            const hide = () => {
              shown = false;
              onState(null);
            };
            const publish = () => {
              if (!current) return;
              const { editor, query } = current;
              const all = items();
              const pending = entries.some(entry => entry.pending);
              const failed = entries.filter(entry => entry.failed).map(entry => entry.section.label);
              if (!all.length && !failed.length) {
                if (pending && !slow) return shown ? undefined : hide();
                if (!pending && /\s/u.test(query)) return hide();
              }
              shown = true;
              onState({
                char,
                query,
                groups: entries
                  .filter(entry => entry.items.length)
                  .map(entry => ({ id: entry.section.id, label: entry.section.label, items: entry.items })),
                items: all,
                active: Math.max(
                  0,
                  all.findIndex(item => item.key === active),
                ),
                loading: entries
                  .filter(entry => entry.pending && !entry.items.length && slow)
                  .map(entry => entry.section.label),
                failed,
                retry: () => {
                  slow = true;
                  for (const entry of entries) if (entry.failed) run(entry, query.trim());
                  publish();
                },
                select: index => current && all[index]?.run(current.editor, current.range),
                dismiss: () => exitSuggestion(editor.view, key),
                clear: () => current?.editor.chain().focus().deleteRange(current.range).run(),
              });
            };
            const settle = (query: string) => {
              if (entries.every(entry => !entry.pending && !entry.failed) && !items().length) exhausted = query;
            };
            const run = (entry: Entry, query: string) => {
              const { signal } = request;
              const finish = (result: ChatMenuItem[] | null) => {
                if (signal.aborted) return;
                entry.pending = false;
                entry.failed = !result;
                entry.items = result ?? [];
                settle(query);
              };
              entry.failed = false;
              try {
                const result = entry.section.load(query, signal);
                if (Array.isArray(result)) return finish(result);
                remote.add(entry.section.id);
                entry.pending = true;
                result
                  .then(finish, () => finish(null))
                  .then(() => {
                    if (!signal.aborted) publish();
                  });
              } catch {
                finish(null);
              }
            };
            const load = (raw: string) => {
              stop();
              const query = raw.trim();
              if (/\s/u.test(raw) && exhausted !== null && query.startsWith(exhausted)) {
                entries = [];
                return hide();
              }
              exhausted = null;
              request = new AbortController();
              slow = false;
              const previous = new Map(entries.map(entry => [entry.section.id, entry.items]));
              entries = sections().map(section => ({
                section,
                items: (previous.get(section.id) ?? []).filter(item => matchesQuery(item, query)),
                pending: remote.has(section.id),
                failed: false,
              }));
              const waiting = entries.filter(entry => entry.pending);
              for (const entry of entries) if (!entry.pending) run(entry, query);
              if (waiting.length)
                searchTimer = setTimeout(() => {
                  for (const entry of waiting) run(entry, query);
                  publish();
                }, searchDelay);
              if (entries.some(entry => entry.pending))
                loadingTimer = setTimeout(
                  () => {
                    slow = true;
                    publish();
                  },
                  waiting.length ? searchDelay + loadingDelay : loadingDelay,
                );
              publish();
            };

            return {
              onStart: props => {
                current = props;
                active = undefined;
                load(props.query);
              },
              onUpdate: props => {
                const changed = props.query !== current?.query;
                current = props;
                if (!changed) return publish();
                active = undefined;
                load(props.query);
              },
              onKeyDown: ({ event, view }: SuggestionKeyDownProps) => {
                if (!current || !shown) return false;
                if (event.key === 'Escape') {
                  exitSuggestion(view, key);
                  return true;
                }
                const all = items();
                const confirms = (event.key === 'Enter' && !event.shiftKey) || event.key === 'Tab';
                if (!all.length) return confirms && entries.some(entry => entry.pending);
                const index = Math.max(
                  0,
                  all.findIndex(item => item.key === active),
                );
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  active = all[(index + (event.key === 'ArrowDown' ? 1 : all.length - 1)) % all.length]!.key;
                  publish();
                  return true;
                }
                if (!confirms) return false;
                all[index]!.run(current.editor, current.range);
                return true;
              },
              onExit: () => {
                stop();
                current = null;
                entries = [];
                exhausted = null;
                remote.clear();
                hide();
              },
            };
          },
        }),
      ];
    },
  });
}
