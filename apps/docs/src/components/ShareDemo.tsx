'use client';

import { useMemo, useState } from 'react';
import {
  AccessList,
  AccessListRow,
  AudiencePicker,
  GeneralAccess,
  type AudienceOption,
  type GeneralAccessMode,
} from '@tulipfarm/sprout/share';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@tulipfarm/sprout/select';

type Role = 'viewer' | 'editor' | 'manager';

const roleLabels: Record<Role, string> = {
  viewer: 'Viewer',
  editor: 'Editor',
  manager: 'Manager',
};

const directory: AudienceOption[] = [
  { key: 'person:u1', kind: 'person', id: 'u1', label: 'Ada Lovelace', subtitle: 'ada@example.com' },
  { key: 'person:u2', kind: 'person', id: 'u2', label: 'Grace Hopper', subtitle: 'grace@example.com' },
  { key: 'person:u3', kind: 'person', id: 'u3', label: 'Alan Turing', subtitle: 'alan@example.com' },
  { key: 'team:t1', kind: 'team', id: 't1', label: 'Engineering' },
  { key: 'team:t2', kind: 'team', id: 't2', label: 'Design' },
];

export function SharePlayground() {
  const [grants, setGrants] = useState<{ option: AudienceOption; role: Role }[]>([
    { option: directory[0]!, role: 'editor' },
    { option: directory[3]!, role: 'viewer' },
  ]);
  const [recentKeys, setRecentKeys] = useState<string[]>(['person:u2', 'team:t2']);
  const [filterQuery, setFilterQuery] = useState('');
  const [mode, setMode] = useState<GeneralAccessMode>('restricted');
  const [defaultRole, setDefaultRole] = useState<Role>('viewer');

  const grantedKeys = useMemo(() => new Set(grants.map(item => item.option.key)), [grants]);
  const candidates = useMemo(() => directory.filter(item => !grantedKeys.has(item.key)), [grantedKeys]);
  const filteredGrants = useMemo(() => {
    const query = filterQuery.trim().toLowerCase();
    if (!query) return grants;
    return grants.filter(item => `${item.option.label} ${item.option.subtitle ?? ''}`.toLowerCase().includes(query));
  }, [filterQuery, grants]);

  return (
    <div className="mx-auto grid max-w-lg gap-5 rounded-[var(--sprout-radius-panel)] border border-[var(--sprout-line)] bg-[var(--sprout-surface)] p-5">
      <AudiencePicker
        options={candidates}
        recentKeys={recentKeys}
        onSelect={option => {
          setGrants(current => [...current, { option, role: 'viewer' }]);
          setRecentKeys(current => [option.key, ...current.filter(key => key !== option.key)]);
        }}
      />
      <AccessList
        count={grants.length}
        filterQuery={filterQuery}
        onFilterQueryChange={setFilterQuery}
        empty="Only you have access."
      >
        {filteredGrants.map(({ option, role }) => (
          <AccessListRow
            key={option.key}
            kind={option.kind}
            entityId={option.id}
            name={option.label}
            subtitle={option.kind === 'team' ? 'Team' : option.subtitle}
            image={option.image}
            action={
              <Select<Role | '__remove__'>
                value={role}
                onValueChange={next => {
                  if (next === '__remove__') {
                    setGrants(current => current.filter(item => item.option.key !== option.key));
                    return;
                  }
                  if (next) {
                    setGrants(current =>
                      current.map(item => (item.option.key === option.key ? { ...item, role: next } : item)),
                    );
                  }
                }}
              >
                <SelectTrigger aria-label={`Role for ${option.label}`} size="sm" width="fit">
                  <SelectValue>{roleLabels[role]}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">Viewer</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectSeparator />
                  <SelectItem value="__remove__">Remove access</SelectItem>
                </SelectContent>
              </Select>
            }
          />
        ))}
      </AccessList>
      <GeneralAccess
        mode={mode}
        onModeChange={setMode}
        restrictedDescription="Only people and teams with access can open."
        everyoneDescription="Anyone in this workspace can open."
        role={defaultRole}
        roles={[
          { value: 'viewer', label: 'Viewer' },
          { value: 'editor', label: 'Editor' },
        ]}
        onRoleChange={setDefaultRole}
      />
    </div>
  );
}
