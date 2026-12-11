'use client';

import { useEffect } from 'react';
import { useQueueStore } from '@/lib/store';

export default function StoreSync() {
  useEffect(() => {
    useQueueStore.persist.rehydrate();
    const onStorage = (event: StorageEvent) => {
      if (event.key === useQueueStore.persist.getOptions().name) useQueueStore.persist.rehydrate();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return null;
}
