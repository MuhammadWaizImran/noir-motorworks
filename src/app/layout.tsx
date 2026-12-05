import type { Metadata, Viewport } from 'next';
import { Inter_Tight, Martian_Mono, Michroma } from 'next/font/google';
import '@/styles/garage.css';

const display = Michroma({ subsets: ['latin'], weight: '400', variable: '--f-display', display: 'swap' });
const body = Inter_Tight({ subsets: ['latin'], weight: ['300', '400', '500', '600'], variable: '--f-body', display: 'swap' });
const mono = Martian_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--f-mono', display: 'swap' });

export const metadata: Metadata = {
  title: 'NOIR MOTORWORKS — Hypercars, Karachi',
  description: 'A private hypercar atelier in Karachi. Walk around the car in 3D, configure the paint, and book an after-hours viewing. A concept website by Metaversal Solutions.',
};

export const viewport: Viewport = { themeColor: '#08080a' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
