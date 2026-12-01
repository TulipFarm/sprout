import type { ReactNode } from 'react';
import { BookOpenIcon, DocumentTextIcon, UserIcon } from '../components/icons.js';
import { FilePreview, isPreviewableFile, type ViewableFile } from '../components/file-viewer.js';
import { HoverCardContent, type HoverCardContentProps } from '../components/hover-card.js';
import type { ChatReferenceKind } from './chat-reference.js';

export interface ChatReferenceDetail {
  kind: ChatReferenceKind;
  id: string;
  label: string;
  description?: string | undefined;
}

export interface ChatReferenceResolved {
  media?: ReactNode;
  file?: ViewableFile | undefined;
}

const fallbackIcons = { agent: UserIcon, skill: BookOpenIcon } as const;

export function ReferenceHintBody({ reference, media }: { reference: ChatReferenceDetail; media?: ReactNode }) {
  const Fallback = reference.kind === 'file' ? DocumentTextIcon : fallbackIcons[reference.kind];
  return (
    <>
      <span className="sprout-rich-text-keyword-hint-icon" aria-hidden="true">
        {media ?? <Fallback size={16} />}
      </span>
      <span className="sprout-rich-text-keyword-hint-label">{reference.label}</span>
      {reference.description && <span className="sprout-rich-text-keyword-hint-account">{reference.description}</span>}
    </>
  );
}

export function ReferencePeek({
  file,
  anchor,
  ...props
}: { file: ViewableFile; anchor?: HoverCardContentProps['anchor'] } & {
  onPointerEnter?: () => void;
  onPointerLeave?: () => void;
}) {
  return (
    <HoverCardContent
      side="top"
      align="start"
      anchor={anchor}
      className="sprout-file-attachment-peek"
      data-slot="chat-reference-peek"
      {...props}
    >
      <FilePreview file={file} />
    </HoverCardContent>
  );
}

export function referenceHover(reference: ChatReferenceDetail, resolved: ChatReferenceResolved | undefined) {
  if (reference.kind !== 'file') return 'hint';
  return resolved?.file && isPreviewableFile(resolved.file) ? 'peek' : null;
}

export function referenceDetail(attrs: Record<string, unknown> | undefined): ChatReferenceDetail {
  const kind = String(attrs?.kind ?? 'file') as ChatReferenceKind;
  return {
    kind,
    id: String(attrs?.id ?? ''),
    label: String(attrs?.label ?? ''),
    description: attrs?.description ? String(attrs.description) : undefined,
  };
}
