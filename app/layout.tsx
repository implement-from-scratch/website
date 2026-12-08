import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import { ThemeProvider, themeInitScript } from '@/components/ThemeProvider';
import AppShell from '@/components/AppShell';
import { getGuides, siteUrl } from '@/lib/site';

export const revalidate = 3600;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'Implement From Scratch',
    template: '%s · Implement From Scratch',
  },
  description:
    'Open-source guides that rebuild systems software from scratch: memory allocators, shells, TCP servers, and Unix tools, written in C and Rust and tested in CI.',
  keywords: ['systems programming', 'from scratch', 'C', 'memory allocator', 'shell', 'tcp server', 'tutorial'],
  authors: [{ name: 'Implement From Scratch' }],
  openGraph: {
    title: 'Implement From Scratch',
    description: 'Rebuild systems software from scratch, one tested chapter at a time.',
    type: 'website',
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }): Promise<React.JSX.Element> {
  const guides = await getGuides();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <link rel="preload" href="/fonts/Virgil.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <ThemeProvider>
          <AppShell guides={guides}>{children}</AppShell>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
