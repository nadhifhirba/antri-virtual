'use client';

import type { ReactNode } from 'react';
import { NowContext } from '@/lib/clock';

export default function NowProvider({ at, children }: { at: number; children: ReactNode }) {
  return <NowContext.Provider value={at}>{children}</NowContext.Provider>;
}
