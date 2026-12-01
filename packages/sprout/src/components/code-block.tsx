'use client';

import { Fragment, useEffect, useMemo, useRef, useState, type HTMLAttributes } from 'react';
import { CheckIcon, CopyIcon } from './icons.js';
import { cn } from '../internal/classes.js';
import { codeLanguageIds, codeLanguageNames, type CodeLanguage } from '../internal/languages.js';
import { tokenClass, useCodeTokens } from '../internal/code-tokens.js';
import { languageForFilename, loadCodeLanguage, resolveCodeLanguage } from '../internal/syntax.js';
import { Button } from './button.js';

export type { CodeLanguage };
export { languageForFilename };

export const codeBlockVariantNames = ['inline', 'file', 'preview'] as const;
export type CodeBlockVariant = (typeof codeBlockVariantNames)[number];

export const codeBlockLanguages = codeLanguageIds;

export type CodeBlockCopyState = 'idle' | 'copying' | 'copied' | 'error';

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  code: string;
  language?: string | undefined;
  filename?: string | undefined;
  lineNumbers?: boolean | undefined;
  wrap?: boolean | undefined;
  variant?: CodeBlockVariant | undefined;
}

const copiedResetMs = 2000;

export function isHighlightedLanguage(language: string) {
  return resolveCodeLanguage(language) !== null;
}

export function codeLanguageName(language: string) {
  const resolved = resolveCodeLanguage(language);
  return resolved ? codeLanguageNames[resolved] : 'Plain text';
}

export async function preloadCodeLanguages(...languages: string[]) {
  await Promise.all(
    languages.flatMap(language => {
      const resolved = resolveCodeLanguage(language);
      return resolved ? [loadCodeLanguage(resolved)] : [];
    }),
  );
}

export function CodeBlock({
  code,
  language,
  filename,
  lineNumbers = true,
  wrap = false,
  variant = 'inline',
  className,
  ...props
}: CodeBlockProps) {
  const [copyState, setCopyState] = useState<CodeBlockCopyState>('idle');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const resolved = resolveCodeLanguage(language, filename);
  const tokens = useCodeTokens(code, resolved);
  const lineCount = useMemo(() => code.split('\n').length, [code]);

  const copy = async () => {
    clearTimeout(timer.current);
    setCopyState('copying');
    try {
      await navigator.clipboard.writeText(code);
      setCopyState('copied');
      timer.current = setTimeout(() => setCopyState('idle'), copiedResetMs);
    } catch {
      setCopyState('error');
    }
  };

  const languageLabel = resolved ? codeLanguageNames[resolved] : 'Plain text';
  const label = filename ?? languageLabel;
  const copied = copyState === 'copied';
  const preview = variant === 'preview';
  return (
    <div
      data-slot="code-block"
      data-variant={variant}
      data-language={resolved ?? 'text'}
      data-highlighted={tokens ? '' : undefined}
      data-wrap={wrap ? '' : undefined}
      data-copy-state={copyState}
      {...props}
      className={cn('sprout-code-block', className)}
    >
      {!preview && (
        <div className="sprout-code-block-header">
          <span className="sprout-code-block-label">{label}</span>
          <Button
            variant="ghost"
            size="sm"
            focusableWhenDisabled
            disabled={copyState === 'copying'}
            onClick={() => void copy()}
            aria-label={`Copy ${filename ?? 'code'}`}
            className="sprout-code-block-copy"
          >
            <span className="sprout-code-block-icon" aria-hidden="true">
              {copied ? <CheckIcon size="sm" /> : <CopyIcon size="sm" />}
            </span>
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
      )}
      <div
        className="sprout-code-block-viewport"
        {...(preview
          ? {}
          : {
              tabIndex: 0,
              role: 'region',
              'aria-label': filename ?? `${languageLabel} code`,
            })}
      >
        {lineNumbers && !wrap && (
          <pre aria-hidden="true" className="sprout-code-block-gutter">
            {Array.from({ length: lineCount }, (_, index) => index + 1).join('\n')}
          </pre>
        )}
        <pre className="sprout-code-block-pre">
          {tokens ? (
            <code className="sprout-code-block-syntax">
              {tokens.map((line, row) => (
                <Fragment key={row}>
                  {row > 0 && '\n'}
                  {line.map((token, index) => (
                    <span key={index} className={tokenClass(token)}>
                      {token.content}
                    </span>
                  ))}
                </Fragment>
              ))}
            </code>
          ) : (
            <code>{code}</code>
          )}
        </pre>
      </div>
      {copyState === 'error' && (
        <p role="alert" className="sprout-code-block-error">
          Clipboard unavailable. Select the code to copy it, or try Copy again.
        </p>
      )}
      {!preview && (
        <span className="sprout-code-block-sr-only" role="status">
          {copied ? 'Code copied to clipboard.' : ''}
        </span>
      )}
    </div>
  );
}
