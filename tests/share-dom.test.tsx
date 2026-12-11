// @vitest-environment jsdom
import { cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { AudiencePicker, type AudienceOption } from '../packages/sprout/src/components/share.js';

afterEach(cleanup);

describe('AudiencePicker DOM', () => {
  it('splits visible slots between teams and people when teams alone exceed maxVisible', () => {
    const teams: AudienceOption[] = Array.from({ length: 25 }, (_, i) => ({
      key: `team:t${i}`,
      kind: 'team',
      id: `t${i}`,
      label: `Team ${i}`,
    }));
    const people: AudienceOption[] = Array.from({ length: 25 }, (_, i) => ({
      key: `person:u${i}`,
      kind: 'person',
      id: `u${i}`,
      label: `Person ${i}`,
      subtitle: `p${i}@example.com`,
    }));

    const view = render(<AudiencePicker options={[...teams, ...people]} maxVisible={10} onSelect={() => {}} />);
    fireEvent.click(view.getByLabelText('Add people and teams'));

    expect(document.body.textContent).toContain('Teams');
    expect(document.body.textContent).toContain('People');
    expect(document.body.textContent).toContain('Team 0');
    expect(document.body.textContent).toContain('Person 0');
    expect(document.body.textContent).toContain('Showing 10 of 50 matches. Type to narrow.');
  });

  it('uses totalCount for overflow notice in async mode', () => {
    const page: AudienceOption[] = Array.from({ length: 20 }, (_, i) => ({
      key: `person:u${i}`,
      kind: 'person',
      id: `u${i}`,
      label: `User ${i}`,
    }));

    const view = render(
      <AudiencePicker options={page} totalCount={400} maxVisible={20} onQueryChange={() => {}} onSelect={() => {}} />,
    );
    fireEvent.click(view.getByLabelText('Add people and teams'));

    expect(document.body.textContent).toContain('Showing 20 of 400 matches. Type to narrow.');
  });
});
