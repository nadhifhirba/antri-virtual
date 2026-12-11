'use client';

import { useEffect } from 'react';
import { useQueueStore } from '@/lib/store';

export default function StoreSync() {
  useEffect(() => {
    const tick = () => useQueueStore.getState().tick(Date.now());
    Promise.resolve(useQueueStore.persist.rehydrate()).then(tick);
    const onStorage = (event: StorageEvent) => {
      if (event.key === useQueueStore.persist.getOptions().name) useQueueStore.persist.rehydrate();
    };
    const id = window.setInterval(tick, 5000);
    window.addEventListener('storage', onStorage);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return null;
}
