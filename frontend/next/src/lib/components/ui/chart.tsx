'use client';

import type {
  ValueType,
  NameType,
  Payload
} from 'recharts/types/component/DefaultTooltipContent';

import {
  type ComponentProps,
  type ComponentType,
  type CSSProperties,
  type ReactNode,
  createContext,
  useContext,
  useId
} from 'react';
import { ResponsiveContainer, Tooltip, Legend } from 'recharts';

import { cn } from '@/lib/utils';

export type CharLegendContentProps = {
  payload?: {
    payload: Record<string, string>;
    dataKey?: string | number;
    value: string | number;
    id?: string | number;
    color?: string;
    type?: string;
  }[];
  verticalAlign?: 'bottom' | 'middle' | 'top';
  hideIcon?: boolean;
  nameKey?: string;
} & ComponentProps<'div'>;

export type ChartTooltipContentProps = {
  payload?: readonly Payload<ValueType, NameType>[];
  indicator?: 'dashed' | 'line' | 'dot';
  hideIndicator?: boolean;
  hideLabel?: boolean;
  labelKey?: string;
  nameKey?: string;
  label?: string;
} & ComponentProps<typeof Tooltip> &
  ComponentProps<'div'>;

export type ChartConfig = {
  [k in string]: (
    | { theme: Record<keyof typeof THEMES, string>; color?: never }
    | { color?: string; theme?: never }
  ) & { icon?: ComponentType; label?: ReactNode };
};

export type ChartContainerProps = {
  children: ComponentProps<typeof ResponsiveContainer>['children'];
  config: ChartConfig;
} & ComponentProps<'div'>;

export type ChartStyleProps = { config: ChartConfig; id: string };
export type ChartContextProps = { config: ChartConfig };

export const ChartContext = createContext<ChartContextProps | null>(null);
const THEMES = { dark: '.dark', light: '' } as const;
export const ChartTooltip = Tooltip;
export const ChartLegend = Legend;

export function ChartTooltipContent(props: ChartTooltipContentProps) {
  const { config } = useChart();

  const { hideIndicator = false, hideLabel = false, indicator = 'dot' } = props;
  const tooltipLabel = getLabel({ hideLabel, config, props });

  if (!props.active || !props.payload?.length) return null;
  const nestLabel = props.payload.length === 1 && indicator !== 'dot';

  return (
    <div
      className={cn(
        'border-border/50 bg-background grid min-w-[8rem] items-start gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl',
        props.className
      )}>
      {nestLabel ? null : tooltipLabel}
      <div className='grid gap-1.5'>
        {props.payload.map((item, index) => {
          const key = `${props.nameKey || item.name || item.dataKey || 'value'}`;
          const indicatorColor = props.color || item.payload.fill || item.color;
          const itemConfig = getPayloadConfigFromPayload(config, item, key);

          return (
            <div
              className={cn(
                '[&>svg]:text-muted-foreground flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5',
                indicator === 'dot' && 'items-center'
              )}
              key={item.dataKey as string}>
              {props.formatter && item?.value && item.name ? (
                props.formatter(
                  item.value,
                  item.name,
                  item,
                  index,
                  item.payload
                )
              ) : (
                <>
                  {itemConfig?.icon ? (
                    <itemConfig.icon />
                  ) : (
                    !hideIndicator && (
                      <div
                        className={cn(
                          'shrink-0 rounded-[2px] border-(--color-border) bg-(--color-bg)',
                          {
                            'w-0 border-[1.5px] border-dashed bg-transparent':
                              indicator === 'dashed',
                            'my-0.5': nestLabel && indicator === 'dashed',
                            'h-2.5 w-2.5': indicator === 'dot',
                            'w-1': indicator === 'line'
                          }
                        )}
                        style={
                          {
                            '--color-border': indicatorColor,
                            '--color-bg': indicatorColor
                          } as CSSProperties
                        }
                      />
                    )
                  )}
                  <div
                    className={cn(
                      'flex flex-1 justify-between leading-none',
                      nestLabel ? 'items-end' : 'items-center'
                    )}>
                    <div className='grid gap-1.5'>
                      {nestLabel ? tooltipLabel : null}
                      <span className='text-muted-foreground'>
                        {itemConfig?.label || item.name}
                      </span>
                    </div>
                    {item.value && (
                      <span className='text-foreground font-mono font-medium tabular-nums'>
                        {item.value.toLocaleString()}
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

export function ChartContainer(props: ChartContainerProps) {
  const uniqueId = useId();
  const chartId = `chart-${props.id || uniqueId.replace(/:/g, '')}`;

  return (
    <ChartContext.Provider value={{ config: props.config }}>
      <div
        {...props}
        className={cn(
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground [&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-curve.recharts-tooltip-cursor]:stroke-border [&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-radial-bar-background-sector]:fill-muted [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted [&_.recharts-reference-line_[stroke='#ccc']]:stroke-border flex aspect-video justify-center text-xs [&_.recharts-dot[stroke='#fff']]:stroke-transparent [&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-sector[stroke='#fff']]:stroke-transparent [&_.recharts-surface]:outline-hidden",
          props.className
        )}
        data-chart={chartId}
        data-slot='chart'>
        <ChartStyle config={props.config} id={chartId} />
        <ResponsiveContainer>{props.children}</ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

export function ChartLegendContent(props: CharLegendContentProps) {
  const { config } = useChart();
  const { verticalAlign = 'bottom', hideIcon = false } = props;

  if (!props.payload?.length) return null;

  return (
    <div
      className={cn(
        'flex items-center justify-center gap-4',
        verticalAlign === 'top' ? 'pb-3' : 'pt-3',
        props.className
      )}>
      {props.payload.map(item => {
        const key = `${props.nameKey || item.dataKey || 'value'}`;
        const itemConfig = getPayloadConfigFromPayload(config, item, key);

        return (
          <div
            className={cn(
              '[&>svg]:text-muted-foreground flex items-center gap-1.5 [&>svg]:h-3 [&>svg]:w-3'
            )}
            key={item.value}>
            {itemConfig?.icon && !hideIcon ? (
              <itemConfig.icon />
            ) : (
              <div
                className='h-2 w-2 shrink-0 rounded-[2px]'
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

export function getPayloadConfigFromPayload(
  config: ChartConfig,
  payload: unknown,
  key: string
) {
  let payloadPayload = null;
  let configLabelKey: string = key;
  if (typeof payload !== 'object' || payload === null) return undefined;

  if (
    'payload' in payload &&
    typeof payload.payload === 'object' &&
    payload.payload
  )
    payloadPayload = payload.payload;

  if (
    key in payload &&
    typeof payload[key as keyof typeof payload] === 'string'
  )
    configLabelKey = payload[key as keyof typeof payload] as string;

  if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === 'string'
  )
    configLabelKey = payloadPayload[
      key as keyof typeof payloadPayload
    ] as string;

  if (configLabelKey in config) return config[configLabelKey];
  return config[key as keyof typeof config];
}

export function ChartStyle({ config, id }: ChartStyleProps) {
  const colorConfig = Object.entries(config).filter(
    ([, config]) => config.theme || config.color
  );

  if (!colorConfig.length) return null;

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: Object.entries(THEMES)
          .map(
            ([theme, prefix]) => `${prefix} [data-chart=${id}] {
                ${colorConfig
                  .map(([key, itemConfig]) => {
                    const color =
                      itemConfig.theme?.[
                        theme as keyof typeof itemConfig.theme
                      ] || itemConfig.color;
                    return color ? `  --color-${key}: ${color};` : null;
                  })
                  .join('\n')}
              }`
          )
          .join('\n')
      }}
    />
  );
}

export function useChart() {
  const context = useContext(ChartContext);

  if (!context)
    throw new Error('useChart must be used within a <ChartContainer />');

  return context;
}

function getLabel(params: {
  props: ChartTooltipContentProps;
  hideLabel?: boolean;
  config: ChartConfig;
}) {
  const { hideLabel, config, props } = params;
  if (hideLabel || !props.payload?.length) return null;

  const [item] = props.payload;
  const key = `${props.labelKey || item?.dataKey || item?.name || 'value'}`;

  const itemConfig = getPayloadConfigFromPayload(config, item, key);
  let value = itemConfig?.label;

  if (!props.labelKey && typeof props.label === 'string')
    value = config[props.label as keyof typeof config]?.label || props.label;

  if (props.labelFormatter)
    return (
      <div className={cn('font-medium', props.labelClassName)}>
        {props.labelFormatter(value, props.payload)}
      </div>
    );

  if (!value) return null;

  return <div className={cn('font-medium', props.labelClassName)}>{value}</div>;
}
