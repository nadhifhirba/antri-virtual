'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/', label: 'Papan antrean' },
  { href: '/create', label: 'Buat antrean' },
];

export default function SiteNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navigasi utama" className="site-nav">
      <ul>
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={active ? 'page' : undefined}>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
