import type { Metadata } from 'next';
import { Roboto_Slab, IBM_Plex_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const display = Roboto_Slab({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const body = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-body',
  display: 'swap',
});

const mono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Strata, an on-chain AI chronologist',
  description:
    'Found a timeline and inscribe events. A Chronologist AI places each one at the year it belongs and turns away anachronisms, settled under GenLayer validator consensus. Accepted events settle like sediment, in strict order.',
  openGraph: {
    title: 'Strata, an on-chain AI chronologist',
    description:
      'History only holds if nothing sits in the wrong layer. Inscribe events and let the Chronologist core them into time order on GenLayer.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
