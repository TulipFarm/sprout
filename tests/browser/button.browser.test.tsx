import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import { Button, buttonSizeNames, buttonVariantNames } from '../../packages/sprout/src/components/button.js';
import { Input } from '../../packages/sprout/src/components/input.js';
import { axeViolations, emulate, focusWidth, setTheme, settle, size, themes } from './support.js';

const Plus = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M8 2v12M2 8h12" stroke="currentColor" />
  </svg>
);

function Gallery() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: 16 }}>
      {buttonVariantNames.map(variant => (
        <Button key={variant} variant={variant}>
          {variant}
        </Button>
      ))}
      <Button disabled>Disabled</Button>
      <Button state={{ kind: 'busy' }} pendingLabel="Saving…">
        Save
      </Button>
      <Button state={{ kind: 'blocked', reason: 'Choose an owner first.' }}>Publish</Button>
    </div>
  );
}

describe('Button in a real browser', () => {
  it.each(themes)('%s %s passes axe and paints a filled primary', async (theme, mode) => {
    setTheme(theme, mode);
    const screen = await render(<Gallery />);
    await settle();
    const primary = screen.getByRole('button', {
      name: 'default',
      exact: true,
    });
    expect(getComputedStyle(primary.element()).backgroundColor).not.toBe('rgba(0, 0, 0, 0)');
    expect(await axeViolations(screen.container)).toEqual([]);
  });

  it('every size renders with its documented geometry', async () => {
    const expected: Record<string, [number | null, number]> = {
      md: [null, 32],
      sm: [null, 28],
      lg: [null, 36],
      icon: [32, 32],
      'icon-xs': [24, 24],
      'icon-sm': [28, 28],
      'icon-lg': [36, 36],
    };
    const screen = await render(
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {buttonSizeNames.map(name => (
          <Button key={name} size={name} aria-label={name}>
            {name.startsWith('icon') ? (
              <Plus />
            ) : (
              <>
                <Plus />
                {name}
              </>
            )}
          </Button>
        ))}
      </div>,
    );
    const node = (name: string) => screen.container.querySelector(`[data-size="${name}"]`)!;
    for (const [name, [width, height]] of Object.entries(expected)) {
      const [w, h] = size(node(name));
      if (width !== null) expect(w, name).toBe(width);
      expect(h, name).toBe(height);
    }
    expect(getComputedStyle(node('icon-xs').querySelector('svg')!).width).toBe('12px');
  });

  it('pill rounds every variant and size, makes icon sizes circles, and keeps the focus ring', async () => {
    const screen = await render(
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {buttonVariantNames.map(variant =>
          buttonSizeNames.map(name => (
            <Button
              key={`${variant}-${name}`}
              variant={variant}
              size={name}
              shape="pill"
              aria-label={`${variant} ${name}`}
            >
              {name.startsWith('icon') ? <Plus /> : name}
            </Button>
          )),
        )}
        <Button size="sm" aria-label="square">
          sm
        </Button>
      </div>,
    );
    for (const button of screen.container.querySelectorAll<HTMLElement>('[data-shape="pill"]')) {
      const [w, h] = size(button);
      expect(parseFloat(getComputedStyle(button).borderTopLeftRadius), button.ariaLabel!).toBeGreaterThanOrEqual(h / 2);
      if (button.dataset.size!.startsWith('icon')) expect(w, button.ariaLabel!).toBe(h);
    }
    const md = screen.getByRole('button', { name: 'ghost md' }).element();
    expect(getComputedStyle(md).paddingLeft).toBe('14px');
    expect(size(md)[1]).toBe(32);
    expect(getComputedStyle(screen.getByRole('button', { name: 'square' }).element()).borderRadius).not.toBe('9999px');
    expect(await axeViolations(screen.container)).toEqual([]);
    await screen.rerender(
      <Button variant="ghost" size="icon-sm" shape="pill" aria-label="Add">
        <Plus />
      </Button>,
    );
    const icon = screen.getByRole('button', { name: 'Add' });
    await userEvent.tab();
    await expect.element(icon).toHaveFocus();
    const ring = getComputedStyle(icon.element());
    expect(ring.outlineStyle).toBe('solid');
    expect(ring.outlineWidth).toBe(focusWidth());
    expect(ring.borderRadius).toBe('9999px');
  });

  it('keyboard activates, shows a focus ring, and busy stops the spinner', async () => {
    await emulate({ reducedMotion: true });
    let clicks = 0;
    const screen = await render(
      <>
        <Button onClick={() => clicks++}>Add item</Button>
        <Button state={{ kind: 'busy' }} pendingLabel="Saving…">
          Save
        </Button>
      </>,
    );
    const add = screen.getByRole('button', { name: 'Add item' });
    await expect.element(add).toHaveAttribute('type', 'button');
    await userEvent.tab();
    await expect.element(add).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(clicks).toBe(2);
    const ring = getComputedStyle(add.element());
    expect(ring.outlineStyle).toBe('solid');
    expect(ring.outlineWidth).toBe(focusWidth());

    const busy = screen.getByRole('button', { name: 'Saving…' });
    await expect.element(busy).toHaveAttribute('aria-busy', 'true');
    expect(getComputedStyle(busy.element()).opacity).toBe('0.5');
    expect(getComputedStyle(busy.element().querySelector('svg')!).animationName).toBe('none');
  });

  it('blocked buttons stay focusable and describe the reason', async () => {
    const screen = await render(<Button state={{ kind: 'blocked', reason: 'Choose an owner first.' }}>Publish</Button>);
    const publish = screen.getByRole('button', { name: 'Publish' });
    await userEvent.tab();
    await expect.element(publish).toHaveFocus();
    await expect.element(publish).toHaveAccessibleDescription('Choose an owner first.');
  });

  it('disabled links are inert', async () => {
    const screen = await render(
      <Button nativeButton={false} disabled render={<a href="#elsewhere">Unavailable link</a>} />,
    );
    const link = screen.getByText('Unavailable link');
    await expect.element(link).toHaveAttribute('aria-disabled', 'true');
    expect(getComputedStyle(link.element()).pointerEvents).toBe('none');
  });

  it('default Button and Input share --sprout-control-height; sm and lg step 4px from it', async () => {
    const screen = await render(
      <div style={{ display: 'flex', gap: 8 }}>
        <Input aria-label="Name" />
        <Button size="sm">sm</Button>
        <Button>default</Button>
        <Button size="lg">lg</Button>
      </div>,
    );
    const height = (element: Element) => element.getBoundingClientRect().height;
    const input = height(screen.getByRole('textbox').element());
    expect(input).toBe(32);
    expect(height(screen.getByRole('button', { name: 'default' }).element())).toBe(input);
    expect(height(screen.getByRole('button', { name: 'sm' }).element())).toBe(input - 4);
    expect(height(screen.getByRole('button', { name: 'lg' }).element())).toBe(input + 4);
  });

  it('link variant has no inline padding or border so text aligns flush with siblings', async () => {
    const screen = await render(
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', padding: 16 }}>
        <span>Heading</span>
        <Button variant="link" size="sm">
          Edit cap
        </Button>
        <Button variant="link" size="md">
          View details
        </Button>
        <Button variant="link" size="sm">
          <span data-icon="inline-start">
            <Plus />
          </span>
          With icon
        </Button>
      </div>,
    );
    const headingLeft = screen.getByText('Heading').element().getBoundingClientRect().left;
    for (const name of ['Edit cap', 'View details', 'With icon']) {
      const button = screen.getByRole('button', { name }).element();
      const style = getComputedStyle(button);
      expect(style.paddingLeft, name).toBe('0px');
      expect(style.paddingRight, name).toBe('0px');
      expect(style.borderLeftWidth, name).toBe('0px');
      expect(button.getBoundingClientRect().left, name).toBeCloseTo(headingLeft, 1);
    }
  });

  it('does not overflow a 320px viewport', async () => {
    await page.viewport(320, 640);
    await render(<Gallery />);
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(320);
  });
});
