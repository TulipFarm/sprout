import { MonsterAvatar } from '../../components/monster-avatar.js';
import { UsersIcon } from '../../components/icons.js';
import { SampleList, SampleWindow } from '../../components/state-sample.js';
import { badge, type StatePanelSampleProps } from './shared.js';

const agent = (id: string) => <MonsterAvatar agentId={id} size={24} animated={false} />;

export function AgentsSample(props: StatePanelSampleProps) {
  return (
    <SampleWindow {...props} icon={UsersIcon} trail={['Agents']}>
      <SampleList
        items={[
          {
            leading: agent('sample-collections'),
            title: 'Collections assistant',
            detail: 'Follows up on overdue invoices',
            trailing: badge('success', 'Active'),
          },
          {
            leading: agent('sample-onboarding'),
            title: 'Onboarding guide',
            detail: 'Welcomes new customers and books kickoffs',
            trailing: badge('success', 'Active'),
          },
          {
            leading: agent('sample-inventory'),
            title: 'Inventory watcher',
            detail: 'Flags products below reorder level',
            trailing: badge('secondary', 'Draft'),
          },
          {
            leading: agent('sample-support'),
            title: 'Support triage',
            detail: 'Routes new tickets to the right team',
            trailing: badge('success', 'Active'),
          },
          {
            leading: agent('sample-reports'),
            title: 'Weekly reporter',
            detail: 'Posts pipeline numbers every Monday',
            trailing: badge('secondary', 'Draft'),
          },
        ]}
      />
    </SampleWindow>
  );
}
