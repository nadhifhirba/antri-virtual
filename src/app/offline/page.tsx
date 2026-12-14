import type { Metadata } from 'next';
import { Mark, Wordmark } from '@/components/logo';

export const metadata: Metadata = { title: 'Sedang offline · Peron' };

export default function OfflinePage() {
  return (
    <main className="offline-page">
      <p className="offline-brand">
        <Mark className="offline-brand__mark" />
        <Wordmark className="offline-brand__word" title="Peron" />
      </p>
      <h1>Kamu sedang offline</h1>
      <p>
        Peron butuh sinyal untuk memuat data baru. Halaman yang sudah pernah kamu buka di ponsel ini masih bisa
        dilihat.
      </p>
      {/* A plain anchor, not next/link: the retry must be a full navigation so the service worker tries the
          network again, and it has to work before any client script is cached. */}
      <a className="offline-retry" href="/">
        Coba lagi
      </a>
    </main>
  );
}
