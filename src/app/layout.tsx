import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import SiteNav from '@/components/site-nav';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'], weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk', display: 'swap',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'], weight: ['400', '500', '700', '800'],
  variable: '--font-jetbrains', display: 'swap',
});

export const metadata: Metadata = {
  title: 'ANTRI — Sistem Antrean Virtual',
  description: 'Papan antrean digital untuk loket layanan. Nomor besar, posisi jelas, perkiraan tunggu dihitung dari sisa antrean.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0A101E',
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <body className={`${spaceGrotesk.variable} ${jetbrains.variable}`}>
        <a className="skip-link" href="#main">Lewati ke konten utama</a>
        <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-4 sm:px-6 lg:px-8">
          <header className="sticky top-3 z-40 mb-6 flex items-center justify-between rounded-2xl border border-[#1E3A5F]/50 bg-[#162032]/90 px-5 py-3 backdrop-blur-xl">
            <Link href="/" className="flex items-center gap-3" aria-label="ANTRI, ke papan antrean">
              <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F59E0B] text-sm font-black text-[#0F1729]">
                A
              </span>
              <span>
                <h1 className="text-base font-bold tracking-tight text-[#F1F5F9]" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                  ANTRI<span className="text-[#F59E0B]">.</span>
                </h1>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-[#64748B]">Sistem Antrean</span>
              </span>
            </Link>
            <SiteNav />
          </header>
          <main id="main" tabIndex={-1} className="flex-1 outline-none">{children}</main>
          <footer className="mt-10 border-t border-[#1E3A5F]/40 py-5 text-xs text-[#64748B]">
            <p>Data antrean tersimpan di peramban ini. Memuat ulang halaman mengembalikan daftar loket ke data awal.</p>
          </footer>
        </div>
      </body>
    </html>
  );
}
