import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Overpass, Overpass_Mono } from 'next/font/google';
import './globals.css';
import SiteNav from '@/components/site-nav';

const overpass = Overpass({
  subsets: ['latin'],
  weight: ['400', '600', '800'],
  variable: '--font-overpass',
  display: 'swap',
});

const overpassMono = Overpass_Mono({
  subsets: ['latin'],
  weight: ['500', '700'],
  variable: '--font-overpass-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Peron, antrean loket dari rumah',
  description:
    'Peron menampilkan antrean loket layanan publik sebagai jam stasiun. Ambil nomor dari rumah, datang saat jarum mendekat.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#d52b1e',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${overpass.variable} ${overpassMono.variable}`}>
      <body>
        <a className="skip-link" href="#main">Lewati ke konten utama</a>
        <header className="site-header">
          <div className="shell site-header__inner">
            <Link href="/" className="wordmark" aria-label="Peron, ke papan antrean">
              Per<span className="wordmark__o" aria-hidden="true" />n
            </Link>
            <SiteNav />
          </div>
        </header>
        <main id="main" tabIndex={-1} className="main">
          {children}
        </main>
        <footer className="site-footer">
          <div className="shell">
            <p>
              Nomor dan loket tersimpan di peramban ini, bukan di server. Memuat ulang halaman
              mengembalikan daftar loket ke data awal.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
