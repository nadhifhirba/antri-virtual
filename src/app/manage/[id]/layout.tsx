import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Kendali loket, Peron',
};

export default function ManageLayout({ children }: { children: ReactNode }) {
  return children;
}
