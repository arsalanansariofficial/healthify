'use client';

import { Toaster as Sonner, type ToasterProps } from 'sonner';
import { useTheme } from 'next-themes';

export function Toaster(props: ToasterProps) {
  const { theme = 'system' } = useTheme();

  return (
    <Sonner
      {...props}
      style={
        {
          '--normal-text': 'var(--popover-foreground)',
          '--normal-border': 'var(--border)',
          '--normal-bg': 'var(--popover)'
        } as React.CSSProperties
      }
      theme={theme as ToasterProps['theme']}
      className='toaster group'
    />
  );
}
