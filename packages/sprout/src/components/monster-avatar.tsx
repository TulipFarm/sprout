'use client';

import { useEffect, useRef, type CSSProperties, type HTMLAttributes } from 'react';
import { hash } from '../internal/hash.js';
import {
  bodies,
  bodyGeometry,
  bodyTexture,
  colors,
  defaultHand,
  earParts,
  ears,
  eyeParts,
  eyes,
  hatParts,
  hats,
  ink,
  itemParts,
  items,
  mouthParts,
  mouths,
  palettes,
  patterns,
  type MonsterBody,
  type MonsterColor,
  type MonsterEars,
  type MonsterEyes,
  type MonsterHat,
  type MonsterItem,
  type MonsterMouth,
  type MonsterPattern,
} from '../internal/monster-avatar-parts.js';
import { presets } from '../internal/monster-avatar-presets.js';
import { cn } from '../internal/classes.js';

export type {
  MonsterBody,
  MonsterColor,
  MonsterEars,
  MonsterEyes,
  MonsterHat,
  MonsterItem,
  MonsterMouth,
  MonsterPattern,
};

export interface MonsterAvatarConfig {
  body: MonsterBody;
  color: MonsterColor;
  pattern: MonsterPattern;
  ears: MonsterEars;
  eyes: MonsterEyes;
  mouth: MonsterMouth;
  hat: MonsterHat;
  item: MonsterItem;
}

export const monsterAvatarParts = {
  body: bodies,
  color: colors,
  pattern: patterns,
  ears,
  eyes,
  mouth: mouths,
  hat: hats,
  item: items,
} as const;

export const monsterAvatarPresets: readonly { name: string; config: MonsterAvatarConfig }[] = presets;

const pick = <T,>(list: readonly T[], value: number) => list[value % list.length]!;

export function monsterAvatar(agentId: string): MonsterAvatarConfig {
  const h = hash(agentId);
  const h2 = hash(`${agentId}:monster`);
  return {
    body: pick(bodies, h),
    color: pick(colors, h >>> 4),
    pattern: pick(patterns, h2 >>> 23),
    ears: pick(ears, h >>> 9),
    eyes: pick(eyes, h >>> 14),
    mouth: pick(mouths, h >>> 19),
    hat: h2 % 3 === 0 ? pick(hats, h2 >>> 3) : 'none',
    item: pick(items.slice(1), h2 >>> 11),
  };
}

export type MonsterAvatarVariant = 'full' | 'portrait';
export type MonsterAvatarShape = 'circle' | 'square';

interface ViewBox {
  x: number;
  y: number;
  size: number;
}

const fullBox: ViewBox = { x: -4, y: -8, size: 136 };
const percent = (value: number, start: number, size: number) => `${Math.round(((value - start) / size) * 1000) / 10}%`;
const origin = (x: number, y: number, viewBox: ViewBox = fullBox) =>
  `${percent(x, viewBox.x, viewBox.size)} ${percent(y, viewBox.y, viewBox.size)}`;
const strokeAttrs = (color: string, width: number) =>
  `stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
const fullStrokes = strokeAttrs(ink, 2.6);

interface Layers {
  viewBox: ViewBox;
  strokes: string;
  bg: string;
  bgDark: string;
  back: string;
  body: string;
  eyes: string;
  hat: string;
  item: string;
  wave: string;
  waveOrigin: string;
  eyeOrigin: string;
  hatOrigin: string;
  itemOrigin: string;
  hatSway: boolean;
  itemMotion: string;
}

const cache = new Map<string, Layers>();

function layers(config: MonsterAvatarConfig, variant: MonsterAvatarVariant = 'full'): Layers {
  const key = `${variant}:${Object.values(config).join('/')}`;
  let result = cache.get(key);
  if (result) return result;
  const palette = palettes[config.color];
  const body = bodyGeometry(config.body);
  if (!palette || !(config.ears in earParts) || !(config.eyes in eyeParts) || !(config.mouth in mouthParts)) {
    throw new Error(`Unknown monster avatar: ${key}`);
  }
  const hat = hatParts[config.hat];
  const item = itemParts[config.item];
  if (!hat || !item) throw new Error(`Unknown monster avatar: ${key}`);
  const dy = body.top - 30;
  const [fx, fy] = body.face;
  const head = `transform="translate(${body.cx} ${dy}) scale(${body.sx} 1) translate(-64 0)"`;
  const face = `transform="translate(${fx} ${fy})"`;

  if (variant === 'portrait') {
    const hasHat = config.hat !== 'none';
    const size = hasHat ? 94 : 86;
    const viewBox: ViewBox = {
      x: 64 + fx - size / 2,
      y: body.top - (hasHat ? 25 : 18),
      size,
    };
    const bodyStroke = strokeAttrs(palette.shade, 1.8);
    const faceStroke = strokeAttrs(ink, 2);
    result = {
      viewBox,
      strokes: faceStroke,
      bg: palette.light,
      bgDark: palette.bgDark,
      back: `<g ${bodyStroke}><g ${head}>${earParts[config.ears](palette)}</g></g>`,
      wave: '',
      waveOrigin: '',
      body:
        `<g ${bodyStroke}><path d="${body.path}" fill="${palette.body}" stroke-width="2"/></g>` +
        `<g transform="translate(${fx} ${fy + 2})">${mouthParts[config.mouth](palette)}</g>`,
      eyes: `<g ${face}>${eyeParts[config.eyes](palette)}</g>`,
      hat: hasHat ? `<g ${strokeAttrs(ink, 1.8)}><g ${head}>${hat.art(palette)}</g></g>` : '',
      item: '',
      eyeOrigin: origin(64 + fx, 60 + fy, viewBox),
      hatOrigin: origin(body.cx, body.top, viewBox),
      itemOrigin: '',
      hatSway: hat.sway === true,
      itemMotion: 'bob',
    };
    cache.set(key, result);
    return result;
  }

  const holding = config.item !== 'none';
  const [ix, iy] = body.item;
  const paw = (x: number, y: number) =>
    `<ellipse cx="${x}" cy="${y}" rx="5.5" ry="5" fill="${palette.body}"/>` +
    `<path d="M${x - 1.8} ${y + 1.6}v2.2M${x + 1.6} ${y + 1.6}v2.2" stroke-width="1.5"/>`;
  const hand = item.hand ?? defaultHand;
  const motion = item.motion ?? 'bob';

  result = {
    viewBox: fullBox,
    strokes: fullStrokes,
    bg: palette.light,
    bgDark: palette.bgDark,
    back:
      `<g ${head}>${earParts[config.ears](palette)}</g>` + (body.wave && !holding ? body.armRight(palette.body) : ''),
    wave: body.wave ? body.wave.art(palette.body) : '',
    waveOrigin: body.wave ? origin(...body.wave.shoulder) : '',
    body:
      `<path d="${body.path}" fill="${palette.body}" stroke-width="3"/>` +
      body.toes +
      bodyTexture(config.body, config.pattern, palette.shade) +
      body.arm(palette.body) +
      (body.wave || holding ? '' : body.armRight(palette.body)) +
      `<g transform="translate(${fx} ${fy + 2})">${mouthParts[config.mouth](palette)}</g>`,
    eyes: `<g ${face}>${eyeParts[config.eyes](palette)}</g>`,
    hat: `<g ${head}>${hat.art(palette)}</g>`,
    item: holding
      ? `<g transform="translate(${ix} ${iy})">${item.art}${body.paw ? paw(hand[0], hand[1]) : ''}</g>`
      : '',
    eyeOrigin: origin(64 + fx, 60 + fy),
    hatOrigin: origin(body.cx, body.top),
    itemOrigin: motion === 'pulse' || !body.paw ? origin(ix + 20, iy + 20) : origin(ix + hand[0], iy + hand[1]),
    hatSway: hat.sway === true,
    itemMotion: motion,
  };
  cache.set(key, result);
  return result;
}

const svg = (content: string, viewBox: ViewBox, strokesAttr: string, background?: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.x} ${viewBox.y} ${viewBox.size} ${viewBox.size}">` +
  (background
    ? `<rect x="${viewBox.x}" y="${viewBox.y}" width="${viewBox.size}" height="${viewBox.size}" fill="${background}"/>`
    : '') +
  `<g ${strokesAttr}>${content}</g></svg>`;

export function monsterAvatarSvg(config: MonsterAvatarConfig, variant: MonsterAvatarVariant = 'full') {
  const l = layers(config, variant);
  return svg(
    l.back + l.wave + l.body + l.eyes + l.hat + l.item,
    l.viewBox,
    l.strokes,
    variant === 'portrait' ? l.bg : undefined,
  );
}

export function monsterAvatarSrc(config: MonsterAvatarConfig, variant: MonsterAvatarVariant = 'full') {
  return `data:image/svg+xml,${encodeURIComponent(monsterAvatarSvg(config, variant))}`;
}

let observer: IntersectionObserver | undefined;

function watch(element: Element) {
  if (typeof IntersectionObserver === 'undefined') return () => {};
  observer ??= new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.toggleAttribute('data-offscreen', !entry.isIntersecting);
  });
  observer.observe(element);
  return () => observer?.unobserve(element);
}

export interface MonsterAvatarProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children' | 'color'>, Partial<MonsterAvatarConfig> {
  agentId?: string | undefined;
  config?: MonsterAvatarConfig | undefined;
  size?: number | undefined;
  variant?: MonsterAvatarVariant | undefined;
  shape?: MonsterAvatarShape | undefined;
  animated?: boolean | undefined;
  label?: string | undefined;
}

const layerClass = 'sprout-monster-layer';

export function MonsterAvatar({
  agentId,
  config,
  body,
  color,
  pattern,
  ears: earsProp,
  eyes: eyesProp,
  mouth,
  hat,
  item,
  size = 64,
  variant,
  shape = 'circle',
  animated = true,
  label,
  className,
  style,
  ...props
}: MonsterAvatarProps) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => (animated && ref.current ? watch(ref.current) : undefined), [animated]);

  const resolvedVariant: MonsterAvatarVariant = variant ?? (size <= 36 ? 'portrait' : 'full');
  const base = config ?? monsterAvatar(agentId ?? 'monster');
  const resolved: MonsterAvatarConfig = {
    body: body ?? base.body,
    color: color ?? base.color,
    pattern: pattern ?? base.pattern,
    ears: earsProp ?? base.ears,
    eyes: eyesProp ?? base.eyes,
    mouth: mouth ?? base.mouth,
    hat: hat ?? base.hat,
    item: item ?? base.item,
  };
  const l = layers(resolved, resolvedVariant);
  const seed = hash(agentId ?? Object.values(resolved).join('/'));
  const viewBoxAttr = `${l.viewBox.x} ${l.viewBox.y} ${l.viewBox.size} ${l.viewBox.size}`;
  const layer = (content: string, extra?: { className?: string; style?: CSSProperties; motion?: string }) =>
    content && (
      <svg
        className={cn(layerClass, extra?.className)}
        viewBox={viewBoxAttr}
        style={extra?.style}
        data-motion={extra?.motion}
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: `<g ${l.strokes}>${content}</g>` }}
      />
    );

  return (
    <span
      ref={ref}
      data-slot="monster-avatar"
      data-variant={resolvedVariant}
      data-shape={resolvedVariant === 'portrait' ? shape : undefined}
      data-animated={animated ? '' : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('sprout-monster', className)}
      style={
        {
          '--sprout-monster-size': `${size}px`,
          ...(resolvedVariant === 'portrait' ? { '--sm-bg': l.bg, '--sm-bg-dark': l.bgDark } : {}),
          '--sm-delay': `-${(seed % 5000) / 1000}s`,
          '--sm-blink': `${4 + ((seed >>> 13) % 30) / 10}s`,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <span className="sprout-monster-figure">
        {layer(l.back)}
        {layer(l.wave, { motion: 'wave', style: { transformOrigin: l.waveOrigin } })}
        {layer(l.body)}
        {layer(l.eyes, { className: 'sprout-monster-eyes', style: { transformOrigin: l.eyeOrigin } })}
        {layer(l.hat, { motion: l.hatSway ? 'sway' : undefined, style: { transformOrigin: l.hatOrigin } })}
        {layer(l.item, {
          className: 'sprout-monster-item',
          motion: l.itemMotion,
          style: { transformOrigin: l.itemOrigin },
        })}
      </span>
    </span>
  );
}
