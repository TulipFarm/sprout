// @vitest-environment jsdom
import { Editor } from '../packages/sprout/node_modules/@tiptap/core/dist/index.js';
import StarterKit from '../packages/sprout/node_modules/@tiptap/starter-kit/dist/index.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  chatMenuExtension,
  type ChatMenuItem,
  type ChatMenuSection,
  type ChatMenuState,
} from '../packages/sprout/src/internal/chat-suggestions.js';

const ran = vi.fn();
const item = (label: string): ChatMenuItem => ({ key: label, label, run: () => ran(label) });

let editor: Editor;
let state: ChatMenuState | null;
let states: (ChatMenuState | null)[];

const open = (...sections: ChatMenuSection[]) => {
  editor = new Editor({
    element: document.body.appendChild(document.createElement('div')),
    extensions: [
      StarterKit,
      chatMenuExtension({
        char: '#',
        sections: () => sections,
        onState: next => {
          state = next;
          states.push(next);
        },
      }),
    ],
  });
};

const type = async (text: string) => {
  for (const char of text) editor.commands.insertContent({ type: 'text', text: char });
  await vi.advanceTimersByTimeAsync(0);
};

const press = (key: string, shiftKey = false) => {
  const event = new KeyboardEvent('keydown', { key, shiftKey, cancelable: true });
  return Boolean(editor.view.someProp('handleKeyDown', handle => handle(editor.view, event)));
};

const labels = () => state?.items.map(entry => entry.label);

const remote = (id = 'files') => {
  const requests: {
    query: string;
    signal: AbortSignal;
    resolve: (items: ChatMenuItem[]) => void;
    reject: () => void;
  }[] = [];
  const section: ChatMenuSection = {
    id,
    label: id,
    load: (query, signal) =>
      new Promise((resolve, reject) => {
        requests.push({ query, signal, resolve, reject: () => reject(new Error('offline')) });
      }),
  };
  return { requests, section };
};

const answer = async (settle: () => void) => {
  settle();
  await vi.advanceTimersByTimeAsync(0);
};

beforeEach(() => {
  vi.useFakeTimers();
  ran.mockClear();
  state = null;
  states = [];
});

afterEach(() => {
  editor.destroy();
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('chat menu searches', () => {
  it('sends one request for the last query after typing stops', async () => {
    const { requests, section } = remote();
    open(section);
    await type('#');
    await answer(() => requests[0]!.resolve([item('Budget'), item('Roadmap')]));
    await type('bud');
    expect(labels()).toEqual(['Budget']);
    await vi.advanceTimersByTimeAsync(249);
    expect(requests).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(requests.map(request => request.query)).toEqual(['', 'bud']);
  });

  it('ignores an older response that arrives after a newer one', async () => {
    const { requests, section } = remote();
    open(section);
    await type('#');
    await type('b');
    await vi.advanceTimersByTimeAsync(250);
    await answer(() => requests[1]!.resolve([item('Budget')]));
    expect(requests[0]!.signal.aborted).toBe(true);
    await answer(() => requests[0]!.resolve([item('Stale')]));
    expect(labels()).toEqual(['Budget']);
  });

  it('stays closed when a response arrives after Escape', async () => {
    const { requests, section } = remote();
    open({ id: 'local', label: 'Local', load: () => [item('Budget')] }, section);
    await type('#');
    expect(press('Escape')).toBe(true);
    await vi.advanceTimersByTimeAsync(0);
    expect(state).toBeNull();
    await answer(() => requests[0]!.resolve([item('Late')]));
    await vi.advanceTimersByTimeAsync(1000);
    expect(state).toBeNull();
    press('Enter');
    expect(ran).not.toHaveBeenCalled();
  });

  it('shows loading only for a slow search and holds Enter while it runs', async () => {
    const { requests, section } = remote();
    open(section);
    await type('#');
    await vi.advanceTimersByTimeAsync(299);
    expect(states.every(entry => entry === null)).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(state?.loading).toEqual(['files']);
    expect(press('Enter')).toBe(true);
    expect(press('ArrowDown')).toBe(false);
    expect(ran).not.toHaveBeenCalled();
    await answer(() => requests[0]!.resolve([item('Budget')]));
    expect(state?.loading).toEqual([]);
    expect(labels()).toEqual(['Budget']);
  });

  it('keeps working sources when one fails, then retries only the failed one', async () => {
    const working = vi.fn(() => [item('Budget')]);
    const { requests, section } = remote('drive');
    open({ id: 'local', label: 'Local', load: working }, section);
    await type('#');
    await answer(() => requests[0]!.reject());
    expect(labels()).toEqual(['Budget']);
    expect(state?.failed).toEqual(['drive']);
    state!.retry();
    expect(state?.failed).toEqual([]);
    expect(state?.loading).toEqual(['drive']);
    await answer(() => requests[1]!.resolve([item('Roadmap')]));
    expect(labels()).toEqual(['Budget', 'Roadmap']);
    expect(working).toHaveBeenCalledTimes(1);
  });

  it('reports a source that throws instead of breaking the editor', async () => {
    open({
      id: 'local',
      label: 'Local',
      load: () => {
        throw new Error('broken');
      },
    });
    await type('#');
    expect(state?.failed).toEqual(['Local']);
  });
});

describe('chat menu keys and text', () => {
  const local: ChatMenuSection = {
    id: 'local',
    label: 'Local',
    load: query => ['Alpha', 'Beta', 'Gamma'].filter(label => label.toLowerCase().includes(query)).map(item),
  };

  it('wraps around the list and runs the active item', async () => {
    open(local);
    await type('#');
    press('ArrowUp');
    expect(state?.active).toBe(2);
    press('ArrowDown');
    expect(state?.active).toBe(0);
    press('ArrowDown');
    expect(press('Tab')).toBe(true);
    expect(ran).toHaveBeenCalledExactlyOnceWith('Beta');
    state!.select(2);
    expect(ran).toHaveBeenLastCalledWith('Gamma');
    press('Enter', true);
    expect(ran).toHaveBeenCalledTimes(2);
  });

  it('gets out of the way once the text after the trigger matches nothing', async () => {
    const load = vi.fn(local.load);
    open({ ...local, load });
    await type('#zz');
    expect(state?.items).toEqual([]);
    await type(' ');
    expect(state).toBeNull();
    const calls = load.mock.calls.length;
    await type('top');
    expect(state).toBeNull();
    expect(load).toHaveBeenCalledTimes(calls);
    press('Enter');
    expect(ran).not.toHaveBeenCalled();
  });

  it('does not treat a heading marker or a later trigger as a search', async () => {
    open(local);
    await type('x # a');
    expect(state).toBeNull();
    editor.commands.clearContent();
    await type('#a /');
    expect(state).toBeNull();
  });

  it('clears the typed trigger and query', async () => {
    open(local);
    await type('see #al');
    state!.clear();
    expect(editor.getText()).toBe('see ');
  });
});
