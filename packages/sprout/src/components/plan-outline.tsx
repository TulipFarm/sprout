'use client';

import { Collapsible } from '@base-ui/react/collapsible';
import { createContext, useContext, useId, type ComponentProps, type ReactNode } from 'react';
import {
  BanIcon,
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  HelpCircleIcon,
  LockIcon,
  UserIcon,
  WarningIcon,
} from './icons.js';
import { cn } from '../internal/classes.js';
import { Badge, type BadgeVariant } from './badge.js';
import { Spinner } from './spinner.js';

export const planOutlineMarkNames = [
  'pending',
  'running',
  'attention',
  'blocked',
  'done',
  'failed',
  'cancelled',
] as const;

export type PlanOutlineMark = (typeof planOutlineMarkNames)[number];

export const planOutlineToneNames = ['active', 'attention', 'done', 'failed', 'neutral'] as const;

export type PlanOutlineTone = (typeof planOutlineToneNames)[number];

export type PlanOutlineDependency = {
  id: string;
  title: string;
  label: string;
};

export type PlanOutlineTask = {
  id: string;
  title: string;
  mark: PlanOutlineMark;
  label: string;
  typeIcon?: { icon: ReactNode; label: string } | undefined;
  assignee?: string | undefined;
  brief?: string | undefined;
  criteria?: readonly string[] | undefined;
  dependencies?: readonly PlanOutlineDependency[] | undefined;
  reason?: string | undefined;
  action?: ReactNode;
  children?: readonly PlanOutlineTask[] | undefined;
};

export interface PlanOutlineProps extends Omit<ComponentProps<'section'>, 'title' | 'children'> {
  title: string;
  brief?: string | undefined;
  status: string;
  tone: PlanOutlineTone;
  progress: string;
  notice?: ReactNode;
  tasks: readonly PlanOutlineTask[];
  stale?: ReactNode;
}

const markIcons: Record<Exclude<PlanOutlineMark, 'running'>, ReactNode> = {
  pending: <ClockIcon size="sm" />,
  attention: <HelpCircleIcon size="sm" />,
  blocked: <LockIcon size="sm" />,
  done: <CheckIcon size="sm" />,
  failed: <WarningIcon size="sm" />,
  cancelled: <BanIcon size="sm" />,
};

const toneBadges: Record<PlanOutlineTone, BadgeVariant> = {
  active: 'info',
  attention: 'warning',
  done: 'success',
  failed: 'destructive',
  neutral: 'secondary',
};

function leaves(tasks: readonly PlanOutlineTask[]): PlanOutlineTask[] {
  return tasks.flatMap(task => (task.children ? leaves(task.children) : task.mark === 'cancelled' ? [] : [task]));
}

const Scope = createContext('plan');

function useTaskId() {
  const scope = useContext(Scope);
  return (id: string) => `${scope}-task-${id}`;
}

export function PlanOutline({
  title,
  brief,
  status,
  tone,
  progress,
  notice,
  tasks,
  stale,
  className,
  ...props
}: PlanOutlineProps) {
  const scope = `plan-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const work = leaves(tasks);
  return (
    <Scope value={scope}>
      <section data-slot="plan-outline" aria-label={title} {...props} className={cn('sprout-plan-outline', className)}>
        <header className="sprout-plan-outline-header">
          <div className="sprout-plan-outline-heading">
            <h3 className="sprout-plan-outline-title">{title}</h3>
            <Badge variant={toneBadges[tone]} data-tone={tone} className="sprout-plan-outline-status">
              {status}
            </Badge>
          </div>
          {brief && <p className="sprout-plan-outline-brief">{brief}</p>}
          <div className="sprout-plan-outline-progress">
            {work.length > 0 && (
              <div aria-hidden="true" data-slot="plan-outline-rail" className="sprout-plan-outline-rail">
                {work.map(task => (
                  <span key={task.id} data-mark={task.mark} className="sprout-plan-outline-segment" />
                ))}
              </div>
            )}
            <p className="sprout-plan-outline-progress-text">{progress}</p>
          </div>
          {notice}
          {stale}
        </header>
        {tasks.length === 0 ? (
          <p className="sprout-plan-outline-empty">No tasks have been added yet.</p>
        ) : (
          <TaskList tasks={tasks} label="Tasks" level={0} />
        )}
      </section>
    </Scope>
  );
}

function TaskList({ tasks, label, level }: { tasks: readonly PlanOutlineTask[]; label: string; level: number }) {
  return (
    <ol
      aria-label={label}
      data-level={level}
      className={level === 0 ? 'sprout-plan-outline-list' : 'sprout-plan-outline-list sprout-plan-outline-sublist'}
    >
      {tasks.map(task => (
        <TaskRow key={task.id} task={task} level={level} />
      ))}
    </ol>
  );
}

function Mark({ mark }: { mark: PlanOutlineMark }) {
  return (
    <span aria-hidden="true" className="sprout-plan-outline-mark">
      {mark === 'running' ? <Spinner aria-hidden="true" /> : markIcons[mark]}
    </span>
  );
}

function TaskRow({ task, level }: { task: PlanOutlineTask; level: number }) {
  const taskId = useTaskId();
  const group = !!task.children;
  const hasDetail =
    group || !!(task.brief || task.criteria?.length || task.dependencies?.length || task.reason || task.action);
  const head = (
    <>
      <Mark mark={task.mark} />
      {task.typeIcon && (
        <span
          data-slot="plan-outline-type-icon"
          className="sprout-plan-outline-type-icon"
          role="img"
          aria-label={task.typeIcon.label}
          title={task.typeIcon.label}
        >
          <span aria-hidden="true">{task.typeIcon.icon}</span>
        </span>
      )}
      <span className="sprout-plan-outline-text">
        <span className="sprout-plan-outline-task-title">{task.title}</span>
        {task.assignee && (
          <span className="sprout-plan-outline-assignee">
            <UserIcon size="xs" aria-hidden="true" />
            <span>{task.assignee}</span>
          </span>
        )}
      </span>
      <span className="sprout-plan-outline-label">{task.label}</span>
      {hasDetail && <ChevronRightIcon size="sm" aria-hidden="true" className="sprout-plan-outline-chevron" />}
    </>
  );
  const rowProps = {
    id: taskId(task.id),
    tabIndex: -1,
    'data-slot': 'plan-outline-task',
    'data-kind': group ? 'group' : 'task',
    'data-mark': task.mark,
    'data-level': level,
    className: 'sprout-plan-outline-task',
  } as const;
  if (!hasDetail)
    return (
      <li {...rowProps}>
        <div className="sprout-plan-outline-row">{head}</div>
      </li>
    );
  return (
    <Collapsible.Root defaultOpen={group} render={<li {...rowProps} />}>
      <Collapsible.Trigger className="sprout-plan-outline-row sprout-plan-outline-trigger">{head}</Collapsible.Trigger>
      <Collapsible.Panel hiddenUntilFound={group} data-slot="plan-outline-panel" className="sprout-plan-outline-panel">
        {group ? (
          <>
            {task.brief && <p className="sprout-plan-outline-group-brief">{task.brief}</p>}
            {task.children!.length ? (
              <TaskList tasks={task.children!} label={`${task.title} tasks`} level={level + 1} />
            ) : (
              <p className="sprout-plan-outline-group-empty">This group has no tasks yet.</p>
            )}
          </>
        ) : (
          <TaskDetail task={task} />
        )}
      </Collapsible.Panel>
    </Collapsible.Root>
  );
}

function followDependency(target: string) {
  requestAnimationFrame(() => document.getElementById(target)?.focus({ preventScroll: true }));
}

function TaskDetail({ task }: { task: PlanOutlineTask }) {
  const taskId = useTaskId();
  return (
    <div data-slot="plan-outline-detail" className="sprout-plan-outline-detail">
      {task.reason && <p className="sprout-plan-outline-reason">{task.reason}</p>}
      {task.brief && <p className="sprout-plan-outline-task-brief">{task.brief}</p>}
      {!!task.criteria?.length && (
        <div className="sprout-plan-outline-field">
          <p className="sprout-plan-outline-field-title">Done when</p>
          <ul className="sprout-plan-outline-criteria">
            {task.criteria.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      )}
      {!!task.dependencies?.length && (
        <div className="sprout-plan-outline-field">
          <p className="sprout-plan-outline-field-title">Starts after</p>
          <ul className="sprout-plan-outline-dependencies">
            {task.dependencies.map(dependency => (
              <li key={dependency.id}>
                <a
                  href={`#${taskId(dependency.id)}`}
                  onClick={() => followDependency(taskId(dependency.id))}
                  className="sprout-plan-outline-link"
                >
                  {dependency.title}
                </a>
                <span className="sprout-plan-outline-dependency-label">{dependency.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {task.action && <div className="sprout-plan-outline-action">{task.action}</div>}
    </div>
  );
}
