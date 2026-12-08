import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Barlow_Condensed, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import SiteNav from '@/components/site-nav';

const barlow = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-barlow',
  display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Antri Virtual, antrean loket dari rumah',
  description:
    'Papan antrean untuk loket layanan Indonesia. Ambil nomor, lihat posisi, dan datang saat jarum jam mendekat.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f5f4f0',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${barlow.variable} ${jetbrains.variable}`}>
      <body>
        <a className="skip-link" href="#main">Lewati ke konten utama</a>
        <div className="page">
          <header className="site-header">
            <div className="shell site-header__inner">
              <Link href="/" className="wordmark" aria-label="Antri Virtual, ke papan antrean">
                <span className="wordmark__rule" aria-hidden="true" />
                Antri Virtual
              </Link>
              <SiteNav />
            </div>
          </header>
          <main id="main" tabIndex={-1} className="main">
            {children}
          </main>
          <footer className="site-footer">
            <div className="shell site-footer__inner">
              <p>
                Nomor dan loket tersimpan di peramban ini, bukan di server. Memuat ulang halaman
                mengembalikan daftar loket ke data awal.
              </p>
              <span className="site-footer__mark">Antri Virtual</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
