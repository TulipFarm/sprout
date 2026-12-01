'use client';

import { useState, type ComponentProps } from 'react';
import { DangerIcon, GlobeIcon } from './icons.js';
import { cn } from '../internal/classes.js';

export type WebSourceIcon = (url: string) => string | null | undefined;

function webUrl(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed : null;
  } catch {
    return null;
  }
}

export const webSourceIcon: WebSourceIcon = url => {
  const host = webUrl(url)?.hostname;
  return host ? `https://icon.horse/icon/${encodeURIComponent(host)}` : null;
};

function WebSourceFavicon({ src, letter }: { src: string | null; letter: string | null }) {
  const [state, setState] = useState<{ src: string | null; status: 'loading' | 'loaded' | 'failed' }>({
    src,
    status: 'loading',
  });
  const status = state.src === src ? state.status : 'loading';
  return (
    <span
      data-slot="source-favicon"
      data-status={src ? status : 'failed'}
      aria-hidden="true"
      className="sprout-web-source-favicon"
    >
      {(!src || status === 'failed') &&
        (letter ? <span className="sprout-web-source-letter">{letter}</span> : <GlobeIcon size="md" />)}
      {src && status !== 'failed' && (
        <img
          src={src}
          alt=""
          width={16}
          height={16}
          ref={img => {
            if (img?.complete && status === 'loading') {
              setState({ src, status: img.naturalWidth > 0 ? 'loaded' : 'failed' });
            }
          }}
          crossOrigin="anonymous"
          referrerPolicy="no-referrer"
          onLoad={() => setState({ src, status: 'loaded' })}
          onError={() => setState({ src, status: 'failed' })}
        />
      )}
    </span>
  );
}

export interface WebSourceProps extends Omit<ComponentProps<'a'>, 'href' | 'title' | 'children'> {
  url: string;
  title?: string | null | undefined;
  icon?: WebSourceIcon | undefined;
  failed?: boolean | undefined;
  variant?: 'block' | 'inline' | undefined;
  size?: 'default' | 'sm' | undefined;
}

export function WebSource({
  url,
  title,
  icon = webSourceIcon,
  failed = false,
  variant = 'block',
  size = 'default',
  className,
  ...props
}: WebSourceProps) {
  const page = webUrl(url);
  const href = page?.href ?? null;
  const letter =
    page?.hostname
      .replace(/^www\./, '')
      .charAt(0)
      .toUpperCase() || null;
  const label = title?.trim() || url.replace(/^https?:\/\/(?:www\.)?/, '');
  const content = (
    <>
      <WebSourceFavicon src={(href && icon(url)) || null} letter={letter} />
      <span className="sprout-web-source-title">{label}</span>
      {failed && (
        <>
          <DangerIcon size="sm" aria-hidden="true" className="sprout-web-source-failed" />
          <span className="sprout-web-source-sr-only">Page unavailable. Retry or paste the text.</span>
        </>
      )}
    </>
  );
  const shared = {
    'data-slot': 'source-chip',
    'data-failed': failed || undefined,
    'data-variant': variant,
    'data-size': variant === 'block' && size === 'sm' ? 'sm' : undefined,
    title: `${label}\n${url}`,
    className: cn('sprout-web-source', className),
  };
  return href ? (
    <a {...props} {...shared} href={href} target="_blank" rel="noopener noreferrer">
      {content}
    </a>
  ) : (
    <span {...(props as ComponentProps<'span'>)} {...shared}>
      {content}
    </span>
  );
}
