'use client';

import { CartesianGrid, BarChart, XAxis, Bar } from 'recharts';
import { useMemo } from 'react';

import {
  ChartTooltipContent,
  ChartLegendContent,
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartLegend
} from '~/components/ui/chart';

type Props = {
  chartConfig: ChartConfig;
  className?: string;
  xAxisKey?: string;
  data: ChartData;
  dataKey: string;
};

type ChartData = Record<string, string | number>[];

export default function Chart(props: Props) {
  const color = useMemo(
    () => props.chartConfig[props.dataKey]?.color || 'var(--primary)',
    [props.chartConfig, props.dataKey]
  );

  return (
    <ChartContainer className={props.className} config={props.chartConfig}>
      <BarChart accessibilityLayer data={props.data}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey={props.xAxisKey}
          axisLine={false}
          tickLine={false}
          tickMargin={10}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent payload={[]} />} />
        <Bar dataKey={props.dataKey} fill={color} radius={4} />
      </BarChart>
    </ChartContainer>
  );
}
