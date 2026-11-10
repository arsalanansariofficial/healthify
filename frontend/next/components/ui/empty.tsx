import { type VariantProps, cva } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const emptyMediaVariants = cva(
  'flex shrink-0 items-center justify-center mb-2 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        icon: "bg-muted text-foreground flex size-10 shrink-0 items-center justify-center rounded-lg [&_svg:not([class*='size-'])]:size-6",
        default: 'bg-transparent'
      }
    },
    defaultVariants: { variant: 'default' }
  }
);

export function EmptyDescription({
  className,
  ...props
}: React.ComponentProps<'p'>) {
  return (
    <div
      {...props}
      className={cn(
        'text-muted-foreground [&>a:hover]:text-primary text-sm/relaxed [&>a]:underline [&>a]:underline-offset-4',
        className
      )}
      data-slot='empty-description'
    />
  );
}

export function Empty({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={cn(
        'flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-lg border-dashed p-6 text-center text-balance md:p-12',
        className
      )}
      data-slot='empty'
    />
  );
}

export function EmptyMedia({
  variant = 'default',
  className,
  ...props
}: VariantProps<typeof emptyMediaVariants> & React.ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={cn(emptyMediaVariants({ className, variant }))}
      data-slot='empty-icon'
      data-variant={variant}
    />
  );
}

export function EmptyContent({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={cn(
        'flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-sm text-balance',
        className
      )}
      data-slot='empty-content'
    />
  );
}

export function EmptyHeader({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={cn(
        'flex max-w-sm flex-col items-center gap-2 text-center',
        className
      )}
      data-slot='empty-header'
    />
  );
}

export function EmptyTitle({
  className,
  ...props
}: React.ComponentProps<'div'>) {
  return (
    <div
      {...props}
      className={cn('text-lg font-medium tracking-tight', className)}
      data-slot='empty-title'
    />
  );
}
