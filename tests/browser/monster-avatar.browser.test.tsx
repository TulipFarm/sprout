import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { Button } from '../../packages/sprout/src/components/button.js';
import { MonsterAvatar, monsterAvatarPresets } from '../../packages/sprout/src/components/monster-avatar.js';
import { size } from './support.js';

const bud = monsterAvatarPresets.find(preset => preset.name === 'Bud')?.config;

describe('MonsterAvatar in a real browser', () => {
  it('keeps SVG layers full-size and aligned inside buttons', async () => {
    const screen = await render(
      <div style={{ display: 'flex', gap: 12, padding: 16 }}>
        <Button variant="outline" size="lg" shape="pill">
          <MonsterAvatar config={bud} size={32} animated={false} data-testid="portrait-32" />
          Quick chat
        </Button>
        <Button variant="ghost" size="sm">
          <MonsterAvatar config={bud} size={24} animated={false} data-testid="portrait-24" />
          Bud
        </Button>
        <Button variant="outline" size="lg">
          <MonsterAvatar config={bud} size={40} animated={false} data-testid="full-40" />
          Assistant
        </Button>
      </div>,
    );

    for (const [id, px] of [
      ['portrait-32', 32],
      ['portrait-24', 24],
      ['full-40', 40],
    ] as const) {
      const avatar = screen.getByTestId(id).element();
      const box = avatar.getBoundingClientRect();
      expect(size(avatar), id).toEqual([px, px]);
      const layers = [...avatar.querySelectorAll('svg.sprout-monster-layer')];
      expect(layers.length, id).toBeGreaterThan(0);
      for (const layer of layers) {
        const rect = layer.getBoundingClientRect();
        expect(size(layer), id).toEqual([px, px]);
        expect(Math.round(rect.x - box.x), id).toBe(0);
        expect(Math.round(rect.y - box.y), id).toBe(0);
      }
    }
  });
});
