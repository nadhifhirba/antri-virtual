import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Buat antrean, Peron',
};

export default function CreateLayout({ children }: { children: ReactNode }) {
  return children;
}
