import type { Metadata } from 'next';

import { config } from '@fortawesome/fontawesome-svg-core';
import { Playfair_Display, Inter } from 'next/font/google';
import { SessionProvider } from 'next-auth/react';

import { ThemeProvider } from '@/components/theme-provider';
import '@fortawesome/fontawesome-svg-core/styles.css';

import '@/app/globals.css';

config.autoAddCss = false;
const serif = Inter({ variable: '--font-sans', subsets: ['latin'] });
const sans = Playfair_Display({ variable: '--font-serif', subsets: ['latin'] });

export const metadata: Metadata = {
  description: 'Created by Arsalan Ansari',
  title: 'Healthify'
};

export default async function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html suppressHydrationWarning lang='en'>
      <body
        className={`${serif.variable} ${sans.variable} font-sans antialiased`}>
        <SessionProvider>
          <ThemeProvider defaultTheme='system' attribute='class' enableSystem>
            {children}
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
