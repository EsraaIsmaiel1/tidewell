export const dynamic = 'force-dynamic';

import type { Metadata, Viewport } from 'next';
import { Fraunces, Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['400', '600', '700', '900'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: {
    default: 'Tidewell',
    template: '%s | Tidewell',
  },
  description: 'Tidewell keeps your money in steady motion: every account, every transfer, one calm place.',
  icons: {
    icon: '/icons/logo.svg',
  },
};

export const viewport: Viewport = {
  // Emits <meta name="color-scheme" content="light dark"> so the first paint matches the system theme.
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#13232A' },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${fraunces.variable}`}>{children}</body>
    </html>
  );
}
