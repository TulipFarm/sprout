import axe from 'axe-core';
import { cdp, page, userEvent } from 'vitest/browser';

export type Theme = 'neutral' | 'tulipfarm';
export type Mode = 'light' | 'dark';

export const themes = [
  ['neutral', 'light'],
  ['neutral', 'dark'],
  ['tulipfarm', 'light'],
  ['tulipfarm', 'dark'],
] as const satisfies ReadonlyArray<readonly [Theme, Mode]>;

export function setTheme(theme: Theme, mode: Mode) {
  const root = document.documentElement;
  root.setAttribute('data-sprout-theme', theme);
  root.classList.toggle('dark', mode === 'dark');
  root.classList.toggle('light', mode === 'light');
}

export async function axeViolations(node: Element = document.body) {
  const context = { include: [node], exclude: ['[data-base-ui-focus-guard]'] };
  const { violations } = await axe.run(context, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'],
  });
  return violations.flatMap(violation => violation.nodes.map(n => `${violation.id}: ${n.target.join(' ')}`));
}

export async function settle() {
  await document.fonts.ready;
  await new Promise(requestAnimationFrame);
  await new Promise(requestAnimationFrame);
  const running = () =>
    document
      .getAnimations()
      .filter(
        animation =>
          animation.playState !== 'finished' && animation.effect?.getComputedTiming().iterations !== Infinity,
      );
  while (running().length) await Promise.allSettled(running().map(animation => animation.finished));
}

const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;

export function srgb(color: string) {
  pixel.clearRect(0, 0, 1, 1);
  pixel.fillStyle = color;
  pixel.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data;
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${Math.round((a! / 255) * 100) / 100})`;
}

export function focusWidth() {
  const probe = document.createElement('span');
  probe.style.outline = 'var(--sprout-focus-width) solid';
  document.body.append(probe);
  const width = getComputedStyle(probe).outlineWidth;
  probe.remove();
  return width;
}

export function size(node: Element) {
  const box = node.getBoundingClientRect();
  return [Math.round(box.width), Math.round(box.height)] as const;
}

export async function parkPointer() {
  const corner = document.createElement('div');
  corner.style.cssText = 'position:fixed;right:0;bottom:0;width:4px;height:4px;z-index:9999';
  document.body.append(corner);
  await userEvent.hover(page.elementLocator(corner));
  corner.remove();
}

let emulated = false;
const startsReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function emulate({ reducedMotion = startsReduced }: { reducedMotion?: boolean }) {
  emulated = reducedMotion !== startsReduced;
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [
      {
        name: 'prefers-reduced-motion',
        value: reducedMotion ? 'reduce' : '',
      },
    ],
  });
}

export async function resetEmulation() {
  if (emulated) await emulate({});
}
