'use client';

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Extension, Node, mergeAttributes, type Extensions } from '@tiptap/core';
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from '@tiptap/react';
import { AddIcon, ArrowUpIcon, ChevronDownIcon, CloseIcon, FolderIcon } from './icons.js';
import { chatReferenceChars } from '../internal/chat-reference.js';
import {
  chatMenuExtension,
  matchesQuery,
  type ChatMenuItem,
  type ChatMenuSection,
  type ChatMenuState,
} from '../internal/chat-suggestions.js';
import { cn } from '../internal/classes.js';
import {
  ReferenceChip,
  ReferenceHintBody,
  ReferencePeek,
  referenceDetail,
  referenceHover,
  type ChatReferenceDetail,
  type ChatReferenceResolved,
} from '../internal/reference-hint.js';
import { FileAttachment, type AttachmentFile } from './attachment.js';
import { FileViewer, type ViewableFile } from './file-viewer.js';
import { HoverCard } from './hover-card.js';
import { Button } from './button.js';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from './command.js';
import { InputGroup, InputGroupAddon, InputGroupButton } from './input-group.js';
import { MentionGroup, MentionList, MentionOption, MentionStatus } from './mention-list.js';
import { ModelSelector, type ModelSelectorModel } from './model-selector.js';
import { Popover, PopoverContent, PopoverTrigger } from './popover.js';
import {
  RichTextEditor,
  type RichTextEditorHandle,
  type RichTextKeyword,
  type RichTextValue,
} from './rich-text-editor.js';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js';

export const chatInputReferenceKindNames = ['agent', 'member', 'skill', 'file'] as const;
export const chatInputStatusNames = ['idle', 'streaming'] as const;

export type ChatInputReferenceKind = (typeof chatInputReferenceKindNames)[number];
export type ChatInputStatus = (typeof chatInputStatusNames)[number];
export type ChatInputReference = ChatReferenceDetail;
export type ChatInputResolvedReference = ChatReferenceResolved;

export interface ChatInputSuggestion {
  id: string;
  label: string;
  description?: string | undefined;
  media?: ReactNode;
  file?: ViewableFile | undefined;
  source?: ChatInputSuggestionSource | undefined;
}

export interface ChatInputSuggestionSource {
  label: string;
  icon: ReactNode;
}

export type ChatInputSource = (
  query: string,
  signal: AbortSignal,
) => ChatInputSuggestion[] | Promise<ChatInputSuggestion[]>;

export interface ChatInputAction {
  id: string;
  label: string;
  description?: string | undefined;
  icon?: ReactNode;
  onSelect: () => void;
}

export interface ChatInputOption {
  id: string;
  label: string;
  description?: string | undefined;
  icon?: ReactNode;
  color?: string | undefined;
}

export type ChatInputIntegration = RichTextKeyword;

export type ChatInputModel = ModelSelectorModel;

export interface ChatInputPrompt {
  id: string;
  label: string;
  icon?: ReactNode;
  prompt?: string | undefined;
}

export interface ChatInputProps {
  value: RichTextValue;
  onValueChange: (value: RichTextValue) => void;
  onSend: () => void;
  onStop?: (() => void) | undefined;
  status?: ChatInputStatus | undefined;
  placeholder?: string | undefined;
  streamingPlaceholder?: string | undefined;
  minRows?: number | undefined;
  disabled?: boolean | undefined;
  label?: string | undefined;
  agents?: ChatInputSource | undefined;
  members?: ChatInputSource | undefined;
  skills?: ChatInputSource | undefined;
  files?: ChatInputSource | undefined;
  integrations?: readonly ChatInputIntegration[] | undefined;
  resolveReference?: ((reference: ChatInputReference) => ChatInputResolvedReference | undefined) | undefined;
  onConnectIntegration?: ((integration: ChatInputIntegration) => void) | undefined;
  onIntegrationAccountChange?:
    | ((integration: ChatInputIntegration, accountId: string) => void | Promise<unknown>)
    | undefined;
  attachments?: AttachmentFile[] | undefined;
  onRemoveAttachment?: ((id: string) => void) | undefined;
  attachActions?: ChatInputAction[] | undefined;
  commands?: ChatInputAction[] | undefined;
  modes?: ChatInputOption[] | undefined;
  mode?: string | null | undefined;
  onModeChange?: ((mode: string | null) => void) | undefined;
  projects?: ChatInputOption[] | undefined;
  project?: string | undefined;
  onProjectChange?: ((project: string) => void) | undefined;
  models?: ChatInputModel[] | undefined;
  model?: string | undefined;
  onModelChange?: ((model: string) => void) | undefined;
  prompts?: ChatInputPrompt[] | undefined;
  onPromptSelect?: ((prompt: ChatInputPrompt) => void) | undefined;
  className?: string | undefined;
}

const narrowWidth = 480;
const defaultPlaceholder = 'What would you like to get done?';
const referenceSections = {
  agent: 'Agents',
  member: 'Members',
  skill: 'Skills',
  file: 'Files',
} as const satisfies Record<ChatInputReferenceKind, string>;

const lowerList = (labels: readonly string[]) => labels.map(label => label.toLowerCase()).join(' or ');

const referenceNode = Node.create({
  name: 'chatReference',
  inline: true,
  group: 'inline',
  atom: true,
  selectable: true,
  addAttributes() {
    return {
      kind: {
        default: 'file',
        rendered: false,
        parseHTML: el => el.getAttribute('data-chat-reference'),
      },
      id: {
        default: '',
        rendered: false,
        parseHTML: el => el.getAttribute('data-id'),
      },
      label: {
        default: '',
        rendered: false,
        parseHTML: el => el.getAttribute('data-label'),
      },
      description: {
        default: null,
        rendered: false,
        parseHTML: el => el.getAttribute('data-description'),
      },
    };
  },
  parseHTML() {
    return [{ tag: 'span[data-chat-reference]' }];
  },
  renderHTML({ node, HTMLAttributes }) {
    const kind = node.attrs.kind as ChatInputReferenceKind;
    return [
      'span',
      mergeAttributes(HTMLAttributes, {
        'data-chat-reference': kind,
        'data-id': node.attrs.id,
        'data-label': node.attrs.label,
        'data-description': node.attrs.description ?? undefined,
        class: 'sprout-chat-input-reference',
      }),
      `${chatReferenceChars[kind] ?? ''}${node.attrs.label}`,
    ];
  },
  addNodeView() {
    return ReactNodeViewRenderer(ReferenceNode, { as: 'span' });
  },
  renderText({ node }) {
    const kind = node.attrs.kind as ChatInputReferenceKind;
    return `${chatReferenceChars[kind] ?? ''}${node.attrs.label}`;
  },
});

const linkShortcut = Extension.create({
  name: 'chatInputLinkShortcut',
  addKeyboardShortcuts() {
    return {
      'Mod-k': ({ editor }) => {
        if (editor.isActive('link')) return editor.chain().focus().unsetLink().run();
        const { from, to } = editor.state.selection;
        const text = editor.state.doc.textBetween(from, to).trim();
        const href = /^\S+@\S+\.\S+$/.test(text)
          ? `mailto:${text}`
          : /^(https?:\/\/|www\.)\S+$/i.test(text)
            ? text.startsWith('www.')
              ? `https://${text}`
              : text
            : null;
        if (!href) return false;
        return editor.chain().focus().setLink({ href }).run();
      },
    };
  },
});

const ReferenceResolver = createContext<
  ((reference: ChatReferenceDetail) => ChatReferenceResolved | undefined) | undefined
>(undefined);

function ReferenceNode({ node }: NodeViewProps) {
  const resolve = useContext(ReferenceResolver);
  const reference = referenceDetail(node.attrs);
  return (
    <NodeViewWrapper as="span">
      <ReferenceChip reference={reference} media={resolve?.(reference)?.media} />
    </NodeViewWrapper>
  );
}

function useNarrow(target: { current: HTMLElement | null }) {
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const element = target.current;
    if (!element || typeof ResizeObserver !== 'function') return;
    const update = () => setNarrow(element.clientWidth > 0 && element.clientWidth < narrowWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return narrow;
}

function firstLine(element: HTMLElement) {
  return { getBoundingClientRect: () => element.getClientRects()[0] ?? element.getBoundingClientRect() };
}

function hasContent(node: RichTextValue): boolean {
  if (node.type === 'chatReference') return true;
  if (node.text?.trim()) return true;
  return node.content?.some(hasContent) ?? false;
}

function textDoc(text: string): RichTextValue {
  return {
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
  };
}

function OptionPicker({
  label,
  search,
  options,
  value,
  onChange,
  disabled,
  icon,
}: {
  label: string;
  search: string;
  options: ChatInputOption[];
  value: string | undefined;
  onChange: (id: string) => void;
  disabled: boolean;
  icon: (option: ChatInputOption | undefined) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find(option => option.id === value);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <InputGroupButton
            aria-label={`${label}: ${selected?.label ?? 'None'}`}
            disabled={disabled}
            className="sprout-chat-input-picker"
          />
        }
      >
        {icon(selected)}
        <span className="sprout-chat-input-picker-label">{selected?.label ?? label}</span>
        <ChevronDownIcon size="xs" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent size="picker" side="top" align="start" sideOffset={8} className="sprout-chat-input-menu">
        <Command>
          <CommandInput aria-label={search} placeholder={`${search}…`} />
          <CommandList>
            <CommandEmpty>No matches.</CommandEmpty>
            <CommandGroup heading={label}>
              {options.map(option => (
                <CommandItem
                  key={option.id}
                  value={`${option.label} ${option.description ?? ''}`}
                  data-checked={option.id === value}
                  onSelect={() => {
                    onChange(option.id);
                    setOpen(false);
                  }}
                >
                  {icon(option)}
                  <span className="sprout-chat-input-option-text">
                    <span>{option.label}</span>
                    {option.description && (
                      <span className="sprout-chat-input-option-description">{option.description}</span>
                    )}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export function ChatInput({
  value,
  onValueChange,
  onSend,
  onStop,
  status = 'idle',
  placeholder,
  streamingPlaceholder = 'Working on your request…',
  minRows,
  disabled = false,
  label = 'Message',
  agents,
  members,
  skills,
  files,
  integrations,
  resolveReference,
  onConnectIntegration,
  onIntegrationAccountChange,
  attachments = [],
  onRemoveAttachment,
  attachActions,
  commands,
  modes,
  mode = null,
  onModeChange,
  projects,
  project,
  onProjectChange,
  models,
  model,
  onModelChange,
  prompts,
  onPromptSelect,
  className,
}: ChatInputProps) {
  const editor = useRef<RichTextEditorHandle>(null);
  const form = useRef<HTMLFormElement>(null);
  const narrow = useNarrow(form);
  const listId = useId();
  const [panel, setPanel] = useState<ChatMenuState | null>(null);
  const [panelBelow, setPanelBelow] = useState(false);
  const picked = useRef(new Map<string, ChatInputSuggestion>()).current;
  const resolve = useMemo(
    () => (reference: ChatReferenceDetail) =>
      picked.get(`${reference.kind}:${reference.id}`) ?? resolveReference?.(reference),
    [resolveReference],
  );
  type ReferenceHint = {
    anchor: HTMLElement;
    reference: ChatReferenceDetail;
    resolved: ChatReferenceResolved | undefined;
  };
  const [referenceHint, setReferenceHint] = useState<ReferenceHint | null>(null);
  const [viewing, setViewing] = useState<{ file: ViewableFile; open: boolean } | null>(null);
  const referenceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(referenceTimer.current), []);
  const referenceAt = (target: EventTarget | null): ReferenceHint | null => {
    const anchor =
      target instanceof Element
        ? target.closest<HTMLElement>('.sprout-rich-text-editor-content .sprout-chat-input-reference')
        : null;
    if (!anchor) return null;
    const reference = referenceDetail({
      kind: anchor.dataset.chatReference,
      id: anchor.dataset.id,
      label: anchor.dataset.label,
      description: anchor.dataset.description,
    });
    const resolved = resolve(reference);
    if (reference.kind === 'file') anchor.toggleAttribute('data-openable', !!resolved?.file);
    return { anchor, reference, resolved };
  };
  const hoverReference = (target: EventTarget | null) => {
    const next = referenceAt(target);
    clearTimeout(referenceTimer.current);
    if (next && referenceHover(next.reference, next.resolved)) {
      const show = () => setReferenceHint(current => (current?.anchor === next.anchor ? current : next));
      if (referenceHover(next.reference, next.resolved) === 'peek' && referenceHint?.anchor !== next.anchor)
        referenceTimer.current = setTimeout(show, 300);
      else show();
    } else referenceTimer.current = setTimeout(() => setReferenceHint(null), 80);
  };
  const openReference = (target: EventTarget | null) => {
    const file = referenceAt(target)?.resolved?.file;
    if (!file) return;
    clearTimeout(referenceTimer.current);
    setReferenceHint(null);
    setViewing({ file, open: true });
  };
  const referenceSection = (kind: ChatInputReferenceKind, source: ChatInputSource | undefined): ChatMenuSection[] => {
    if (!source) return [];
    const toItem = (item: ChatInputSuggestion): ChatMenuItem => ({
      key: `${kind}:${item.id}`,
      label: item.label,
      description: item.description,
      media: item.media,
      trailing: item.source && (
        <span role="img" aria-label={item.source.label} title={item.source.label} className="sprout-chat-input-source">
          {item.source.icon}
        </span>
      ),
      run: (target, range) => {
        picked.set(`${kind}:${item.id}`, item);
        target
          .chain()
          .focus()
          .insertContentAt(range, [
            {
              type: 'chatReference',
              attrs: { kind, id: item.id, label: item.label, description: item.description ?? null },
            },
            { type: 'text', text: ' ' },
          ])
          .run();
      },
    });
    return [
      {
        id: kind,
        label: referenceSections[kind],
        load: (query, signal) => {
          const result = source(query, signal);
          return Array.isArray(result) ? result.map(toItem) : result.then(items => items.map(toItem));
        },
      },
    ];
  };
  const actionSection = (id: string, title: string, actions: ChatInputAction[]): ChatMenuSection[] =>
    actions.length
      ? [
          {
            id,
            label: title,
            load: query =>
              actions
                .filter(action => matchesQuery(action, query))
                .map(action => ({
                  key: `${id}:${action.id}`,
                  label: action.label,
                  description: action.description,
                  media: action.icon,
                  run: (target, range) => {
                    target.chain().focus().deleteRange(range).run();
                    action.onSelect();
                  },
                })),
          },
        ]
      : [];
  const mentionLabel = [agents && 'Agents', members && 'Members'].filter(Boolean).join(' and ');
  const mentionHint = lowerList([...(agents ? ['agents'] : []), ...(members ? ['people'] : [])]);
  const menus = [
    {
      char: chatReferenceChars.skill,
      name: 'commands',
      label: 'Commands',
      hint: 'commands',
      sections: [
        ...actionSection('add', 'Add', attachActions ?? []),
        ...actionSection('commands', 'Commands', [
          ...(commands ?? []),
          ...(modes ?? []).map(option => ({
            id: `mode-${option.id}`,
            label: option.label,
            description: option.id === mode ? 'On' : option.description,
            icon: option.color ? (
              <span className="sprout-chat-input-mode-icon" style={{ color: option.color }}>
                {option.icon}
              </span>
            ) : (
              option.icon
            ),
            onSelect: () => onModeChange?.(option.id === mode ? null : option.id),
          })),
        ]),
        ...referenceSection('skill', skills),
      ],
    },
    {
      char: chatReferenceChars.file,
      name: 'files',
      label: 'Files',
      hint: 'files',
      sections: referenceSection('file', files),
    },
    {
      char: chatReferenceChars.agent,
      name: 'mentions',
      label: mentionLabel,
      hint: mentionHint,
      sections: [...referenceSection('agent', agents), ...referenceSection('member', members)],
    },
  ].filter(menu => menu.sections.length);
  const latestMenus = useRef(menus);
  latestMenus.current = menus;
  const enabled = menus.map(menu => menu.char).join('');
  const extensions = useMemo<Extensions>(
    () => [
      referenceNode,
      linkShortcut,
      ...[...enabled].map(char =>
        chatMenuExtension({
          char,
          sections: () => latestMenus.current.find(menu => menu.char === char)?.sections ?? [],
          onState: next => setPanel(current => (next || current?.char === char ? next : current)),
        }),
      ),
    ],
    [enabled],
  );
  const triggerHints = menus.map(menu => `${menu.char} for ${menu.hint}`);
  const idlePlaceholder =
    placeholder ??
    (narrow || !triggerHints.length ? defaultPlaceholder : `${defaultPlaceholder} ${triggerHints.join(', ')}`);
  const streaming = status === 'streaming';
  const filled = hasContent(value) || attachments.length > 0;
  const canSend = filled && !disabled && !streaming;
  const activeMode = modes?.find(option => option.id === mode);
  const optionId = (index: number) => `${listId}-option-${index}`;
  const panelOpen = !!panel;

  useLayoutEffect(() => {
    const bounds = form.current?.getBoundingClientRect();
    if (panel && bounds) setPanelBelow(bounds.top < 320 && window.innerHeight - bounds.bottom > bounds.top);
  }, [panelOpen]);

  useEffect(() => {
    if (!panel) return;
    const dismiss = (event: PointerEvent) => {
      if (!form.current?.contains(event.target as Element)) panel.dismiss();
    };
    document.addEventListener('pointerdown', dismiss, true);
    return () => document.removeEventListener('pointerdown', dismiss, true);
  }, [panel]);

  const commandsOpen = panel?.char === '/';
  const toggleCommands = () => {
    if (commandsOpen) return panel.clear();
    const target = editor.current?.editor();
    if (!target) return;
    const { $to, to } = target.state.selection;
    const before = $to.parent.textBetween(0, $to.parentOffset, undefined, '\n').at(-1);
    target
      .chain()
      .focus()
      .setTextSelection(to)
      .insertContent({ type: 'text', text: before && !/\s/u.test(before) ? ' /' : '/' })
      .run();
  };
  const send = () => {
    if (canSend) onSend();
  };
  const fill = (prompt: ChatInputPrompt) => {
    editor.current?.setContent(textDoc(prompt.prompt ?? prompt.label));
    editor.current?.editor()?.commands.focus('end');
    onPromptSelect?.(prompt);
  };

  const addLabel = attachActions?.length ? 'Add files or run commands' : 'Run commands';
  const scopePicker = projects && projects.length > 0 && (
    <OptionPicker
      label="Project"
      search="Search projects"
      options={projects}
      value={project}
      onChange={id => onProjectChange?.(id)}
      disabled={disabled}
      icon={option => option?.icon ?? <FolderIcon size="md" aria-hidden="true" />}
    />
  );
  const modelPicker = models && models.length > 0 && (
    <ModelSelector
      models={models}
      value={model}
      onValueChange={id => onModelChange?.(id)}
      disabled={disabled}
      side="top"
      align="end"
      render={<InputGroupButton className="sprout-chat-input-picker" />}
    />
  );
  const shell = !narrow && !!scopePicker;
  const openMenu = menus.find(menu => menu.char === panel?.char);
  const panelLabel = openMenu?.label ?? '';
  let optionIndex = 0;

  return (
    <div
      data-slot="chat-input"
      data-narrow={narrow ? '' : undefined}
      data-status={status}
      data-mode-color={activeMode?.color ? '' : undefined}
      style={
        activeMode?.color
          ? ({
              '--sprout-chat-input-mode': activeMode.color,
            } as CSSProperties)
          : undefined
      }
      className={cn('sprout-chat-input', className)}
    >
      <form
        ref={form}
        aria-label={label}
        className="sprout-chat-input-form"
        onPointerOver={event => hoverReference(event.target)}
        onClick={event => openReference(event.target)}
        onPointerLeave={() => hoverReference(null)}
        onSubmit={event => {
          event.preventDefault();
          send();
        }}
      >
        <div className={shell ? 'sprout-chat-input-shell' : undefined}>
          {shell && <div className="sprout-chat-input-shell-bar">{scopePicker}</div>}
          <InputGroup variant="composer" className="sprout-chat-input-box">
            {attachments.length > 0 && (
              <InputGroupAddon align="block-start" className="sprout-chat-input-attachments">
                {attachments.map(file => (
                  <FileAttachment
                    key={file.id}
                    file={file}
                    variant="chip"
                    viewable
                    preview
                    onRemove={onRemoveAttachment && !disabled ? () => onRemoveAttachment(file.id) : undefined}
                  />
                ))}
              </InputGroupAddon>
            )}
            <ReferenceResolver.Provider value={resolve}>
              <RichTextEditor
                ref={editor}
                minRows={minRows}
                value={value}
                onChange={next => {
                  setReferenceHint(null);
                  onValueChange(next);
                }}
                onSend={send}
                extensions={extensions}
                keywords={integrations}
                onKeywordConnect={onConnectIntegration}
                onKeywordAccountChange={onIntegrationAccountChange}
                placeholder={streaming ? streamingPlaceholder : idlePlaceholder}
                disabled={disabled}
                ariaLabel={label}
                ariaExpanded={!!panel}
                ariaControls={panel ? listId : undefined}
                ariaActiveDescendant={panel?.items.length ? optionId(panel.active) : undefined}
                className="sprout-chat-input-editor"
                toolbarAddon={
                  <div className="sprout-chat-input-bar">
                    <div className="sprout-chat-input-bar-start">
                      {enabled.includes('/') && (
                        <Tooltip>
                          <TooltipTrigger
                            render={
                              <InputGroupButton
                                size="icon"
                                aria-label={addLabel}
                                aria-expanded={commandsOpen}
                                aria-controls={commandsOpen ? listId : undefined}
                                disabled={disabled}
                                onMouseDown={event => event.preventDefault()}
                                onClick={toggleCommands}
                              />
                            }
                          >
                            <AddIcon size="md" aria-hidden="true" />
                          </TooltipTrigger>
                          <TooltipContent>{addLabel} (/)</TooltipContent>
                        </Tooltip>
                      )}
                      {activeMode && (
                        <InputGroupButton
                          variant="secondary"
                          className="sprout-chat-input-mode"
                          aria-label={`Turn off ${activeMode.label}`}
                          disabled={disabled}
                          onClick={() => onModeChange?.(null)}
                        >
                          {activeMode.icon}
                          <span className="sprout-chat-input-picker-label">{activeMode.label}</span>
                          <CloseIcon size="xs" aria-hidden="true" />
                        </InputGroupButton>
                      )}
                    </div>
                    <div className="sprout-chat-input-bar-end">
                      {!narrow && modelPicker}
                      {streaming ? (
                        <InputGroupButton
                          size="icon"
                          variant="default"
                          className="sprout-chat-input-send"
                          aria-label="Stop"
                          onClick={onStop}
                        >
                          <span className="sprout-chat-input-stop" aria-hidden="true" />
                        </InputGroupButton>
                      ) : (
                        <InputGroupButton
                          type="submit"
                          size="icon"
                          variant={canSend ? 'default' : 'ghost'}
                          className="sprout-chat-input-send"
                          aria-label="Send message"
                          disabled={!canSend}
                        >
                          <ArrowUpIcon size="md" aria-hidden="true" />
                        </InputGroupButton>
                      )}
                    </div>
                  </div>
                }
              />
            </ReferenceResolver.Provider>
          </InputGroup>
        </div>
        {narrow && (scopePicker || modelPicker) && (
          <div className="sprout-chat-input-footer">
            <div className="sprout-chat-input-footer-start">{scopePicker}</div>
            {modelPicker}
          </div>
        )}
        {panel && (
          <div className="sprout-chat-input-panel" data-side={panelBelow ? 'bottom' : 'top'} data-menu={openMenu?.name}>
            <MentionList
              id={listId}
              label={panelLabel}
              announcement={
                panel.items.length
                  ? `${panel.items.length} ${panel.items.length === 1 ? 'option' : 'options'}. Use Up and Down to choose, Enter to select, Escape to close.`
                  : undefined
              }
              status={
                <>
                  {panel.loading.length > 0 && (
                    <MentionStatus tone="loading">
                      {panel.query.trim() ? 'Searching' : 'Loading'} {lowerList(panel.loading)}…
                    </MentionStatus>
                  )}
                  {panel.failed.length > 0 && (
                    <MentionStatus tone="error" action={{ label: 'Try again', onAction: panel.retry }}>
                      Couldn’t load {lowerList(panel.failed)}.
                    </MentionStatus>
                  )}
                  {!panel.items.length && !panel.loading.length && !panel.failed.length && (
                    <MentionStatus tone="empty">
                      No {panelLabel.toLowerCase().replace(' and ', ' or ')} match.
                    </MentionStatus>
                  )}
                </>
              }
            >
              {panel.groups.map(group => (
                <MentionGroup key={group.id} label={group.label}>
                  {group.items.map(item => {
                    const index = optionIndex++;
                    return (
                      <MentionOption
                        key={item.key}
                        id={optionId(index)}
                        active={index === panel.active}
                        onSelect={() => panel.select(index)}
                        media={item.media}
                        title={item.label}
                        description={item.description}
                        trailing={item.trailing}
                      />
                    );
                  })}
                </MentionGroup>
              ))}
            </MentionList>
          </div>
        )}
      </form>
      <HoverCard
        open={
          !!referenceHint?.resolved?.file && referenceHover(referenceHint.reference, referenceHint.resolved) === 'peek'
        }
        onOpenChange={open => !open && setReferenceHint(null)}
      >
        {referenceHint?.resolved?.file && (
          <ReferencePeek
            file={referenceHint.resolved.file}
            anchor={firstLine(referenceHint.anchor)}
            onPointerEnter={() => clearTimeout(referenceTimer.current)}
            onPointerLeave={() => hoverReference(null)}
          />
        )}
      </HoverCard>
      {viewing && (
        <FileViewer
          file={viewing.file}
          open={viewing.open}
          onOpenChange={open => setViewing(current => current && { ...current, open })}
        />
      )}
      <Tooltip
        open={!!referenceHint && referenceHover(referenceHint.reference, referenceHint.resolved) === 'hint'}
        onOpenChange={open => !open && setReferenceHint(null)}
      >
        {referenceHint && referenceHover(referenceHint.reference, referenceHint.resolved) === 'hint' && (
          <TooltipContent
            anchor={referenceHint.anchor}
            className="sprout-message-rich-text-hint"
            data-slot="chat-input-reference-hint"
            onPointerEnter={() => clearTimeout(referenceTimer.current)}
            onPointerLeave={() => hoverReference(null)}
          >
            <ReferenceHintBody reference={referenceHint.reference} media={referenceHint.resolved?.media} />
          </TooltipContent>
        )}
      </Tooltip>
      {prompts && prompts.length > 0 && !filled && !streaming && (
        <div role="group" aria-label="Suggested prompts" className="sprout-chat-input-prompts">
          {prompts.map(prompt => (
            <Button
              key={prompt.id}
              size="sm"
              variant="outline"
              disabled={disabled}
              className="sprout-chat-input-prompt"
              onClick={() => fill(prompt)}
            >
              {prompt.icon}
              {prompt.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
