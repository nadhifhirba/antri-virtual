'use client';

import Link from 'next/link';
import { clockTime, dateLine, useNow } from '@/lib/clock';

type MastheadProps = {
  links: { href: string; label: string }[];
};

export default function Masthead({ links }: MastheadProps) {
  const now = useNow(15000);

  return (
    <header className="masthead">
      <Link href="/" className="masthead__mark">
        Peron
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
