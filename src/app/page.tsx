'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { useQueueStore } from '@/lib/store';
import Dial from '@/components/dial';

const pad = (value: number) => String(value).padStart(3, '0');

export default function DashboardPage() {
  const queues = useQueueStore((state) => state.queues);
  const activeQueues = queues.filter((queue) => queue.isActive);
  const served = activeQueues.reduce((total, queue) => total + queue.currentNumber, 0);

  const lead = [...activeQueues].sort(
    (a, b) => (a.lastNumber - a.currentNumber) * a.estimatedWait - (b.lastNumber - b.currentNumber) * b.estimatedWait,
  )[0];

  const leadWaiting = lead ? Math.max(0, lead.lastNumber - lead.currentNumber) : 0;
  const leadEta = lead ? leadWaiting * lead.estimatedWait : 0;
  const leadIndex = lead ? activeQueues.findIndex((queue) => queue.id === lead.id) : -1;

  if (!lead) {
    return (
      <div className="shell">
        <section className="page-head" aria-labelledby="empty-title">
          <h1 id="empty-title" className="page-title">
            Belum ada antrean
          </h1>
          <p className="lede" style={{ marginTop: 'var(--space-lg)' }}>
            Semua loket sedang tutup. Buka satu loket untuk mulai membagikan nomor.
          </p>
          <p style={{ marginTop: 'var(--space-xl)' }}>
            <Link href="/create" className="button">
              Buat antrean
            </Link>
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="shell">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__grid">
          <div className="hero__text">
            <h1 id="hero-title" className="hero__title rise" style={{ '--i': 0 } as CSSProperties}>
              Antrean {leadEta} menit
            </h1>
            <p className="hero__line rise" style={{ '--i': 1 } as CSSProperties}>
              {lead.name}. {leadWaiting} nomor menunggu.
            </p>
            <div className="hero__actions rise" style={{ '--i': 2 } as CSSProperties}>
              <Link href={`/queue/${lead.id}`} className="button">
                Ambil nomor
              </Link>
              <a href="#loket" className="link">
                Lihat semua loket
              </a>
            </div>
          </div>

          <div className="dial-wrap rise" style={{ '--i': 2 } as CSSProperties}>
            <Dial
              minutes={leadEta}
              label={`Jam antrean ${lead.name}: ${leadEta} menit menuju giliran`}
            />
            <dl className="dial-readout">
              <div>
                <dt>Loket</dt>
                <dd className="num">{String(leadIndex + 1).padStart(2, '0')}</dd>
              </div>
              <div>
                <dt>Dipanggil</dt>
                <dd className="num">{pad(lead.currentNumber)}</dd>
              </div>
              <div>
                <dt>Terakhir</dt>
                <dd className="num">{pad(lead.lastNumber)}</dd>
              </div>
            </dl>
            <p className="hero__caption">
              Satu putaran 60 menit. Jarum hitam menunjuk sisa tunggu, jarum oranye berjalan tiap
              detik.
            </p>
          </div>
        </div>
      </section>

      <section id="loket" className="board" aria-labelledby="board-title">
        <div className="board__head">
          <h2 id="board-title">Loket yang sedang buka</h2>
          <p>
            {activeQueues.length} loket, {served} nomor sudah dipanggil.
          </p>
        </div>

        <ol className="board__list">
          {activeQueues.map((queue, index) => {
            const waiting = Math.max(0, queue.lastNumber - queue.currentNumber);
            const eta = waiting * queue.estimatedWait;

            return (
              <li key={queue.id} className="loket">
                <div className="loket__id">
                  <span className="loket__index num">Loket {String(index + 1).padStart(2, '0')}</span>
                  <h3 className="loket__name">{queue.name}</h3>
                  <p className="loket__place">{queue.location}</p>
                </div>

                <dl className="loket__figures">
                  <div>
                    <dt>Dipanggil</dt>
                    <dd className="num">{pad(queue.currentNumber)}</dd>
                  </div>
                  <div>
                    <dt>Terakhir</dt>
                    <dd className="num">{pad(queue.lastNumber)}</dd>
                  </div>
                  <div>
                    <dt>Menunggu</dt>
                    <dd className="num">{waiting}</dd>
                  </div>
                  <div>
                    <dt>Tunggu</dt>
                    <dd className="num">
                      {eta} <span className="unit">menit</span>
                    </dd>
                  </div>
                </dl>

                <div className="loket__action">
                  <Link
                    href={`/queue/${queue.id}`}
                    className="button button--quiet"
                    aria-label={`Ambil nomor antrean ${queue.name}`}
                  >
                    Ambil nomor
                  </Link>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="steps" aria-labelledby="steps-title">
        <h2 id="steps-title">Dari rumah sampai dipanggil</h2>
        <ol>
          <li>Ambil nomor dari loket yang kamu pilih. Nomor tercatat di halaman ini.</li>
          <li>Sisa antrean dan perkiraan tunggu dihitung dari nomor yang sedang dipanggil.</li>
          <li>Datang saat posisimu tinggal satu atau dua nomor.</li>
        </ol>
      </section>
    </div>
  );
}
