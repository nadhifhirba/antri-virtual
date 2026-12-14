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
      <div className="offline-page__body">
        <h1>Kamu sedang offline</h1>
        <p>
          Peron butuh sinyal untuk memuat jam dan nomor terbaru. Halaman yang sudah pernah kamu buka di ponsel ini masih
          bisa dilihat.
        </p>
        <a className="offline-retry" href="/">
          Coba lagi
        </a>
      </div>
    </main>
  );
}
