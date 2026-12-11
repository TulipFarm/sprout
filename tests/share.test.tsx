import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { renderToString } from 'react-dom/server';
import {
  AccessList,
  AccessListRow,
  AudienceAvatar,
  AudiencePicker,
  GeneralAccess,
  readRecentAudiences,
  recordRecentAudience,
} from '../packages/sprout/src/components/share.js';
import * as sprout from '../packages/sprout/src/index.js';

const root = new URL('../packages/sprout/', import.meta.url);

describe('AudienceAvatar', () => {
  it('renders EntityAvatar for people and an icon badge for teams with forwarded props', () => {
    const personHtml = renderToString(
      <AudienceAvatar kind="person" id="u1" name="Ada Lovelace" size="sm" data-testid="person-avatar" />,
    );
    expect(personHtml).toContain('data-slot="entity-avatar"');
    expect(personHtml).toContain('data-kind="person"');
    expect(personHtml).toContain('data-size="sm"');
    expect(personHtml).toContain('aria-hidden="true"');
    expect(personHtml).toContain('data-testid="person-avatar"');

    const teamHtml = renderToString(
      <AudienceAvatar kind="team" id="t1" name="Engineering" size="md" data-testid="team-avatar" />,
    );
    expect(teamHtml).toContain('data-slot="audience-avatar"');
    expect(teamHtml).toContain('data-kind="team"');
    expect(teamHtml).toContain('aria-hidden="true"');
    expect(teamHtml).toContain('data-testid="team-avatar"');
    expect(teamHtml).toContain('sprout-audience-avatar-team');
  });
});

describe('AudiencePicker', () => {
  it('renders a searchable combobox input with accessible label', () => {
    const html = renderToString(
      <AudiencePicker
        id="share-picker"
        options={[
          { key: 'person:u1', kind: 'person', id: 'u1', label: 'Ada Lovelace', subtitle: 'ada@example.com' },
          { key: 'team:t1', kind: 'team', id: 't1', label: 'Engineering' },
        ]}
        onSelect={() => {}}
      />,
    );
    expect(html).toContain('data-slot="audience-picker"');
    expect(html).toContain('aria-label="Add people and teams"');
    expect(html).toContain('placeholder="Add people and teams"');
  });

  it('safely handles recent audience storage when window is unavailable', () => {
    expect(readRecentAudiences('')).toEqual([]);
    expect(recordRecentAudience('', 'person:u1')).toEqual(['person:u1']);
  });
});

describe('GeneralAccess', () => {
  it('renders restricted and everyone modes with optional role selector', () => {
    const restricted = renderToString(
      <GeneralAccess
        mode="restricted"
        onModeChange={() => {}}
        restrictedDescription="Only people and teams with access can open."
        everyoneDescription="Anyone in this workspace can open."
      />,
    );
    expect(restricted).toContain('data-slot="general-access"');
    expect(restricted).toContain('data-mode="restricted"');
    expect(restricted).toContain('Only people and teams with access can open.');

    const everyone = renderToString(
      <GeneralAccess
        mode="everyone"
        onModeChange={() => {}}
        restrictedDescription="Restricted."
        everyoneDescription="Anyone in this workspace can open."
        role="viewer"
        roles={[
          { value: 'viewer', label: 'Viewer' },
          { value: 'editor', label: 'Editor' },
        ]}
        onRoleChange={() => {}}
      />,
    );
    expect(everyone).toContain('data-mode="everyone"');
    expect(everyone).toContain('Viewer');
  });
});

describe('AccessList', () => {
  it('renders rows with avatars, subtitles, and actions, and hides filter below threshold', () => {
    const html = renderToString(
      <AccessList count={1} onFilterQueryChange={() => {}}>
        <AccessListRow
          kind="person"
          entityId="u1"
          name="Ada Lovelace"
          subtitle="ada@example.com"
          action={<span>Editor</span>}
        />
      </AccessList>,
    );
    expect(html).toContain('data-slot="access-list"');
    expect(html).toContain('data-slot="access-list-row"');
    expect(html).toContain('Ada Lovelace');
    expect(html).toContain('ada@example.com');
    expect(html).toContain('Editor');
    expect(html).not.toContain('Filter people and teams');
  });

  it('shows the filter input when count exceeds threshold and renders empty state when zero', () => {
    const filtered = renderToString(
      <AccessList count={6} filterThreshold={5} onFilterQueryChange={() => {}}>
        <AccessListRow kind="team" entityId="t1" name="Engineering" subtitle="Team" />
      </AccessList>,
    );
    expect(filtered).toContain('Filter people and teams');

    const empty = renderToString(<AccessList count={0} empty="Only you have access." />);
    expect(empty).toContain('data-slot="access-list-empty"');
    expect(empty).toContain('Only you have access.');
  });

  it('is exported from the root and its own subpath with CSS', () => {
    expect(sprout.AudienceAvatar).toBe(AudienceAvatar);
    expect(sprout.AudiencePicker).toBe(AudiencePicker);
    expect(sprout.GeneralAccess).toBe(GeneralAccess);
    expect(sprout.AccessList).toBe(AccessList);
    expect(sprout.AccessListRow).toBe(AccessListRow);
    const manifest = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
    expect(manifest.exports['./share']).toEqual({
      types: './dist/components/share.d.ts',
      import: './dist/components/share.js',
    });
    expect(readFileSync(new URL('src/styles/index.css', root), 'utf8')).toContain("@import './share.css';");
  });
});
