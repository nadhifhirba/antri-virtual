'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQueueStore, type Queue } from '@/lib/store';
import { callTime, duration, pad, useNow } from '@/lib/clock';
import Masthead from '@/components/masthead';
import StationClock from '@/components/station-clock';

const waitingOf = (queue: Queue) => Math.max(0, queue.lastNumber - queue.currentNumber);
const etaOf = (queue: Queue) => waitingOf(queue) * queue.estimatedWait;
const codeOf = (index: number) => String(index + 1).padStart(2, '0');

export default function BoardPage() {
  const queues = useQueueStore((state) => state.queues);
  const open = queues.filter((queue) => queue.isActive);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const now = useNow();

  const selected = open.find((queue) => queue.id === pickedId) ?? open[0];

  const pick = (id: string, fromBoard = false) => {
    setPickedId(id);
    if (!fromBoard) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('jam')?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  };

  if (!selected) {
    return (
      <section className="station station--empty">
        <Masthead links={[{ href: '/create', label: 'Buka loket' }]} />
        <div className="readout">
          <h1 className="readout__name">Semua loket tutup.</h1>
          <p className="readout__line">Buka satu loket untuk mulai membagikan nomor.</p>
          <Link href="/create" className="btn btn--ink">
            Buka loket
          </Link>
        </div>
      </section>
    );
  }

  const selectedIndex = open.findIndex((queue) => queue.id === selected.id);
  const eta = etaOf(selected);
  const marks = open.map((queue, index) => ({
    id: queue.id,
    code: codeOf(index),
    minutes: etaOf(queue),
    label: `Loket ${codeOf(index)}, ${queue.name}, dipanggil sekitar ${callTime(now, etaOf(queue))}`,
  }));

  return (
    <>
      <section className="station" id="jam" aria-labelledby="loket-terpilih">
        <Masthead links={[{ href: '/create', label: 'Buka loket' }]} />

        <div className="station__clock">
          <StationClock
            now={now}
            marks={marks}
            selectedId={selected.id}
            onSelect={(id) => pick(id)}
            label={`Jam stasiun. Sektor merah: ${duration(eta)} dari sekarang sampai nomor berikutnya ${selected.name} dipanggil.`}
          />
        </div>

        <div className="readout">
          <h1 id="loket-terpilih" className="readout__name">
            <span className="num">{codeOf(selectedIndex)}</span> {selected.name}
          </h1>
          <p className="readout__label">Nomor baru dipanggil sekitar</p>
          <p className="readout__time num" aria-live="polite">
            {callTime(now, eta)}
          </p>
          <p className="readout__line">
            {waitingOf(selected)} orang di depan, {duration(eta)}. Sekarang melayani{' '}
            <span className="num">{pad(selected.currentNumber)}</span>.
          </p>
          <Link
            href={`/queue/${selected.id}`}
            className="btn btn--ink"
            aria-label={`Ambil nomor ${pad(selected.lastNumber + 1)} di ${selected.name}`}
          >
            Ambil nomor {pad(selected.lastNumber + 1)}
          </Link>
        </div>
      </section>

      <section className="board" aria-labelledby="papan-judul">
        <h2 id="papan-judul" className="board__title">
          Loket buka, {open.length}
        </h2>
        <ol className="board__rows">
          {open.map((queue, index) => {
            const queueEta = etaOf(queue);
            const active = queue.id === selected.id;
            return (
              <li key={queue.id}>
                <button
                  type="button"
                  className="row"
                  aria-pressed={active}
                  onClick={() => pick(queue.id, true)}
                >
                  <span className="row__code num">{codeOf(index)}</span>
                  <span className="row__name">{queue.name}</span>
                  <span className="row__place">{queue.location}</span>
                  <span className="row__wait num">
                    {callTime(now, queueEta)}
                    <span className="row__unit">{duration(queueEta)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="board__note">
          Data loket tersimpan di peramban ini saja. Muat ulang halaman, papan kembali ke data pagi.{' '}
          <Link href="/create" className="link">
            Buka loket baru
          </Link>
        </p>
      </section>
    </>
  );
}
