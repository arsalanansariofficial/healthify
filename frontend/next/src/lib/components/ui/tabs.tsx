'use client';

import type { ComponentProps } from 'react';

import { Content, Trigger, List, Root } from '@radix-ui/react-tabs';

import { cn } from '@/lib/utils';

type TabsContentProps = ComponentProps<typeof Content>;
type TabTriggerProps = ComponentProps<typeof Trigger>;
type TabsListProps = ComponentProps<typeof List>;

export function TabsTrigger(props: TabTriggerProps) {
  return (
    <Trigger
      {...props}
      className={cn(
        "data-[state=active]:bg-background dark:data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 text-foreground dark:text-muted-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:shadow-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        props.className
      )}
      data-slot='tabs-trigger'
    />
  );
}

export function TabsList(props: TabsListProps) {
  return (
    <List
      {...props}
      className={cn(
        'bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]',
        props.className
      )}
      data-slot='tabs-list'
    />
  );
}

export function TabsContent(props: TabsContentProps) {
  return (
    <Content
      {...props}
      className={cn('flex-1 outline-none', props.className)}
      data-slot='tabs-content'
    />
  );
}

export function Tabs(props: ComponentProps<typeof Root>) {
  return (
    <Root
      {...props}
      className={cn('flex flex-col gap-2', props.className)}
      data-slot='tabs'
    />
  );
}
