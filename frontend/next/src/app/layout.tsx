import type { Metadata } from 'next';

import { config } from '@fortawesome/fontawesome-svg-core';
import { Playfair_Display, Inter } from 'next/font/google';
import { SessionProvider } from 'next-auth/react';

import { ThemeProvider } from '@/lib/components/theme-provider';
import '@fortawesome/fontawesome-svg-core/styles.css';

import '@/app/globals.css';
import QueryProvider from '@/lib/components/query-provider';

const sans = Playfair_Display({ variable: '--font-serif', subsets: ['latin'] });
const serif = Inter({ variable: '--font-sans', subsets: ['latin'] });
config.autoAddCss = false;

export const metadata: Metadata = {
  description: 'Created by Arsalan Ansari',
  title: 'Healthify'
};

export default async function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning lang='en'>
      <body
        className={`${serif.variable} ${sans.variable} font-sans antialiased`}>
        <SessionProvider>
          <ThemeProvider defaultTheme='system' attribute='class' enableSystem>
            <QueryProvider>{props.children}</QueryProvider>
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
