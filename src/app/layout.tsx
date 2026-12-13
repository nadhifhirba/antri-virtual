import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { Overpass } from 'next/font/google';
import NowProvider from '@/components/now-provider';
import './globals.css';

const overpass = Overpass({
  subsets: ['latin'],
  weight: ['400', '800'],
  variable: '--font-overpass',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Peron, antrean loket dari rumah',
  description:
    'Peron menunjukkan jam panggilan tiap loket layanan publik. Ambil nomor dari rumah, berangkat saat jarum mendekat.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#d52b1e',
};

export const dynamic = 'force-dynamic';

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${overpass.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Lewati ke konten utama
        </a>
        <main id="main" tabIndex={-1}>
          <NowProvider at={Date.now()}>{children}</NowProvider>
        </main>
      </body>
    </html>
  );
}
