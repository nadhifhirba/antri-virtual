'use client';

import Link from 'next/link';
import { clockTime, dateLine, useNow, useOnline } from '@/lib/clock';
import StoreSync from '@/components/store-sync';
import { Mark, Wordmark } from '@/components/logo';

type MastheadProps = {
  links: { href: string; label: string }[];
};

export default function Masthead({ links }: MastheadProps) {
  const now = useNow(15000);
  const online = useOnline();

  return (
    <header className="masthead">
      <StoreSync />
      <Link href="/" className="masthead__mark" aria-label="Peron, papan antrean">
        <Mark className="masthead__logo" />
        <Wordmark className="masthead__word" />
      </Link>
      <p className="masthead__time">
        <span>{dateLine(now) || 'Memuat tanggal'}</span>
        <span className="num">{clockTime(now)}&nbsp;WIB</span>
      </p>
      <nav aria-label="Halaman" className="masthead__links">
        {links.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
      {online ? null : (
        <p className="masthead__offline" role="status">
          Tidak ada koneksi. Jam dan nomor di layar ini bisa sudah lama.
        </p>
      )}
    </header>
  );
}
