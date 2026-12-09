'use client';

import Link from 'next/link';
import { clockTime, dateLine, useNow } from '@/lib/clock';
import Wedge from '@/components/wedge';

type MastheadProps = {
  links: { href: string; label: string }[];
};

export default function Masthead({ links }: MastheadProps) {
  const now = useNow(15000);

  return (
    <header className="masthead">
      <Link href="/" className="masthead__mark" aria-label="Peron, papan loket">
        <span aria-hidden="true">
          Per
          <Wedge className="wedge" />n
        </span>
      </Link>
      <p className="masthead__time">
        <span>{dateLine(now) || 'Memuat tanggal'}</span>
        <span className="num">{clockTime(now)} WIB</span>
      </p>
      <nav aria-label="Halaman" className="masthead__links">
        {links.map((link) => (
          <Link key={link.href} href={link.href}>
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
