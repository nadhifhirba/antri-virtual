import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Ambil nomor, Antri Virtual',
};

export default function QueueLayout({ children }: { children: ReactNode }) {
  return children;
}
