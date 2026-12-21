import type { Metadata, Viewport } from 'next';
import { SwRegister } from '@/components/sw-register';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import NowProvider from '@/components/now-provider';
import './globals.css';

const overpass = localFont({
  src: './fonts/overpass-latin-wght-normal.woff2',
  weight: '100 900',
  variable: '--font-overpass',
  display: 'swap',
});

export const metadata: Metadata = {
  appleWebApp: { capable: true, title: 'Peron', statusBarStyle: 'default' },
  icons: { icon: [{ url: '/icon.svg', type: 'image/svg+xml' }], apple: '/icons/apple-touch-icon.png' },
  title: 'Peron, antrean loket dari rumah',
  description:
    'Peron menunjukkan jam panggilan tiap loket layanan publik. Ambil nomor dari rumah, berangkat saat jarum mendekat.',
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  width: 'device-width',
  initialScale: 1,
  themeColor: '#d52b1e',
};

export const dynamic = 'force-dynamic';

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${overpass.variable}`}>
      <body>
        <SwRegister />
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
