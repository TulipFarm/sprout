'use client';

import {
  createContext,
  useContext,
  useId,
  useMemo,
  type ComponentProps,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
} from 'react';
import {
  Legend,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  type BarShapeProps,
  type DefaultLegendContentProps,
  type DefaultTooltipContentProps,
  type TooltipValueType,
} from 'recharts';
import { cn } from './classes.js';

const THEMES = { light: '', dark: '.dark' } as const;

const INITIAL_DIMENSION = { width: 320, height: 200 } as const;

export const chartIndicatorNames = ['dot', 'line', 'dashed'] as const;
export type ChartIndicator = (typeof chartIndicatorNames)[number];

export type ChartConfig = Record<
  string,
  {
    label?: ReactNode;
    icon?: ComponentType;
  } & ({ color?: string; theme?: never } | { color?: never; theme: Record<keyof typeof THEMES, string> })
>;

const cssKey = (key: string) => key.replace(/[^\w-]/g, '_');

export function chartColor(key: string) {
  return `var(--sprout-chart-color-${cssKey(key)})`;
}

const ChartContext = createContext<{ config: ChartConfig } | null>(null);

function useChart() {
  const context = useContext(ChartContext);
  if (!context) throw new Error('useChart must be used within a <ChartContainer />');
  return context;
}

export type ChartContainerProps = ComponentProps<'div'> & {
  config: ChartConfig;
  children: ComponentProps<typeof ResponsiveContainer>['children'];
  initialDimension?: { width: number; height: number };
};

export function ChartContainer({
  id,
  className,
  children,
  config,
  initialDimension = INITIAL_DIMENSION,
  ...props
}: ChartContainerProps) {
  const uniqueId = useId();
  const chartId = `chart-${cssKey(id ?? uniqueId)}`;
  const value = useMemo(() => ({ config }), [config]);
  return (
    <ChartContext.Provider value={value}>
      <div data-slot="chart" data-chart={chartId} className={cn('sprout-chart', className)} {...props}>
        <ChartStyle id={chartId} config={config} />
        <ResponsiveContainer initialDimension={initialDimension}>{children}</ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

export function ChartStyle({ id, config }: { id: string; config: ChartConfig }) {
  const colorConfig = Object.entries(config).filter(([, item]) => item.theme ?? item.color);
  if (!colorConfig.length) return null;
  const rules = (theme: keyof typeof THEMES) =>
    colorConfig
      .map(([key, item]) => {
        const color = item.theme?.[theme] ?? item.color;
        return color ? `  --sprout-chart-color-${cssKey(key)}: ${color};` : null;
      })
      .filter(Boolean)
      .join('\n');
  const scope = `[data-chart="${cssKey(id)}"]`;
  const themed = colorConfig.some(([, item]) => item.theme);
  const css = [
    `${scope} {\n${rules('light')}\n}`,
    themed ? `${THEMES.dark} ${scope} {\n${rules('dark')}\n}` : '',
    themed
      ? `@media (prefers-color-scheme: dark) {\n:root:not(.light):not(.dark) ${scope} {\n${rules('dark')}\n}\n}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}

export type ChartTooltipProps = ComponentProps<typeof Tooltip>;

export function ChartTooltip(props: ChartTooltipProps) {
  return <Tooltip animationDuration={160} {...props} />;
}

type TooltipNameType = number | string;

export type ChartTooltipContentProps = ComponentProps<typeof Tooltip> &
  ComponentProps<'div'> & {
    hideLabel?: boolean;
    hideIndicator?: boolean;
    indicator?: ChartIndicator;
    nameKey?: string;
    labelKey?: string;
    valueFormatter?: ValueFormatter;
  } & Omit<DefaultTooltipContentProps<TooltipValueType, TooltipNameType>, 'accessibilityLayer'>;

export function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = 'dot',
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
  valueFormatter = formatNumber,
}: ChartTooltipContentProps) {
  const { config } = useChart();

  const tooltipLabel = useMemo(() => {
    if (hideLabel || !payload?.length) return null;
    const [item] = payload;
    const key = `${labelKey ?? item?.dataKey ?? item?.name ?? 'value'}`;
    const itemConfig = getPayloadConfigFromPayload(config, item, key);
    const value = !labelKey && typeof label === 'string' ? (config[label]?.label ?? label) : itemConfig?.label;
    if (labelFormatter)
      return <div className={cn('sprout-chart-tooltip-label', labelClassName)}>{labelFormatter(value, payload)}</div>;
    if (!value) return null;
    return <div className={cn('sprout-chart-tooltip-label', labelClassName)}>{value}</div>;
  }, [label, labelFormatter, payload, hideLabel, labelClassName, config, labelKey]);

  if (!active || !payload?.length) return null;

  const nestLabel = payload.length === 1 && indicator !== 'dot';

  return (
    <div data-slot="chart-tooltip" data-indicator={indicator} className={cn('sprout-chart-tooltip', className)}>
      {!nestLabel ? tooltipLabel : null}
      <div className="sprout-chart-tooltip-items">
        {payload
          .filter(item => item.type !== 'none')
          .map((item, index) => {
            const key = `${nameKey ?? item.name ?? item.dataKey ?? 'value'}`;
            const itemConfig = getPayloadConfigFromPayload(config, item, key);
            const indicatorColor = color ?? (item.payload as { fill?: string } | undefined)?.fill ?? item.color;
            return (
              <div key={index} data-slot="chart-tooltip-item" className="sprout-chart-tooltip-item">
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <span
                          aria-hidden="true"
                          data-slot="chart-tooltip-indicator"
                          className="sprout-chart-tooltip-indicator"
                          style={
                            {
                              '--sprout-chart-indicator': indicatorColor,
                            } as CSSProperties
                          }
                        />
                      )
                    )}
                    <div className="sprout-chart-tooltip-row" data-nested={nestLabel || undefined}>
                      <div className="sprout-chart-tooltip-name">
                        {nestLabel ? tooltipLabel : null}
                        <span>{itemConfig?.label ?? item.name}</span>
                      </div>
                      {item.value != null && (
                        <span className="sprout-chart-tooltip-value">
                          {typeof item.value === 'number' ? valueFormatter(item.value) : String(item.value)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}

export const ChartLegend = Legend;

export type ChartLegendContentProps = ComponentProps<'div'> & {
  hideIcon?: boolean;
  nameKey?: string;
} & DefaultLegendContentProps;

export function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = 'bottom',
  nameKey,
}: ChartLegendContentProps) {
  const { config } = useChart();
  if (!payload?.length) return null;
  return (
    <div
      data-slot="chart-legend"
      data-align={verticalAlign === 'top' ? 'top' : 'bottom'}
      className={cn('sprout-chart-legend', className)}
    >
      {payload
        .filter(item => item.type !== 'none')
        .map((item, index) => {
          const key = `${nameKey ?? item.dataKey ?? 'value'}`;
          const itemConfig = getPayloadConfigFromPayload(config, item, key);
          return (
            <div key={index} data-slot="chart-legend-item" className="sprout-chart-legend-item">
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <span
                  aria-hidden="true"
                  className="sprout-chart-legend-swatch"
                  style={{ backgroundColor: item.color }}
                />
              )}
              {itemConfig?.label}
            </div>
          );
        })}
    </div>
  );
}

function getPayloadConfigFromPayload(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== 'object' || payload === null) return undefined;
  const inner =
    'payload' in payload && typeof payload.payload === 'object' && payload.payload !== null
      ? (payload.payload as Record<string, unknown>)
      : undefined;
  const outer = payload as Record<string, unknown>;
  let configLabelKey = key;
  if (typeof outer[key] === 'string') configLabelKey = outer[key];
  else if (inner && typeof inner[key] === 'string') configLabelKey = inner[key];
  return configLabelKey in config ? config[configLabelKey] : config[key];
}

export type ChartSeries = { key: string; label: string; color: string };
export type UsageSeries = ChartSeries;

export type ChartRow = Record<string, number | string | null | undefined>;

export type ValueFormatter = (value: number) => string;

export const formatNumber: ValueFormatter = value => value.toLocaleString();

export const chartPalette = [1, 2, 3, 4, 5].map(step => `var(--sprout-chart-${step})`);

export const chartOtherColor = 'var(--sprout-muted)';

export const partColor = (index: number) => chartPalette[index] ?? chartOtherColor;

export const chartShade = (color: string, step: number, steps = 5) =>
  `color-mix(in oklab, ${color} ${Math.round((step / steps) * 100)}%, var(--sprout-surface))`;

export type ChartPart = { name: string; value: number; fill: string };

export function foldParts(rows: ChartRow[], category: string, value: string, limit = chartPalette.length): ChartPart[] {
  const parts = rows
    .map(row => ({
      name: String(row[category] ?? ''),
      value: Number(row[value]) || 0,
    }))
    .filter(part => part.value > 0)
    .sort((a, b) => b.value - a.value);
  const kept = parts.slice(0, limit);
  const rest = parts.slice(kept.length);
  const colored = kept.map((part, index) => ({
    ...part,
    fill: partColor(index),
  }));
  if (!rest.length) return colored;
  return [
    ...colored,
    {
      name: `${rest.length} more`,
      value: rest.reduce((sum, part) => sum + part.value, 0),
      fill: chartOtherColor,
    },
  ];
}

export const partConfig = (parts: ChartPart[]): ChartConfig =>
  Object.fromEntries(parts.map(part => [part.name, { label: part.name, color: part.fill }]));

export interface ReadyChartProps {
  title?: string;
  valueFormatter?: ValueFormatter;
  className?: string;
}

export const seriesConfig = (series: ChartSeries[]): ChartConfig =>
  Object.fromEntries(series.map(item => [item.key, { label: item.label, color: item.color }]));

export const tooltipCursor = { fill: 'var(--sprout-hover)' };

export const quietAxis = { tickLine: false, axisLine: false } as const;

export const valueDomain = (max: number | undefined) =>
  max === undefined ? undefined : ([(low: number) => Math.min(0, low), max] as [(low: number) => number, number]);

export const valueTicks = (max: number | undefined) => {
  if (max === undefined) return undefined;
  const scale = 10 ** Math.floor(Math.log10(max / 5));
  const steps = (bases: number[]) => [scale, scale * 10].flatMap(size => bases.map(base => base * size));
  const find = (bases: number[], most: number) =>
    steps(bases).find(item => max / item <= most && Number.isInteger(+(max / item).toFixed(9)));
  const round = [1, 2, 2.5, 5];
  const other = [3, 4, 6, 8];
  const step = find(round, 5) ?? find(other, 5) ?? find(round, 8) ?? find(other, 8);
  return step ? Array.from({ length: Math.round(max / step) + 1 }, (_, index) => +(index * step).toFixed(9)) : [0, max];
};

export type ChartStack = 'none' | 'stacked' | 'percent';

export const stackOffset = (stack: ChartStack) => (stack === 'percent' ? ('expand' as const) : undefined);

export const formatPercent: ValueFormatter = value => `${Math.round(value * 100)}%`;

export const dayLabel = (value: unknown, locale?: string) =>
  new Date(
    typeof value === 'number' || value instanceof Date ? value : `${String(value)}T00:00:00Z`,
  ).toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

export const configLegend = (config: ChartConfig) =>
  function ConfigLegend() {
    return (
      <ChartLegendContent
        payload={Object.keys(config).map(key => ({
          value: key,
          dataKey: key,
          color: chartColor(key),
        }))}
      />
    );
  };

export const rowFillShape = (props: BarShapeProps) => (
  <Rectangle {...props} fill={(props.payload as { fill: string }).fill} />
);
