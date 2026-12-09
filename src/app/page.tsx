'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useQueueStore, type Queue } from '@/lib/store';
import { callTime, duration, pad, useNow } from '@/lib/clock';
import Dial from '@/components/dial';

const waitingOf = (queue: Queue) => Math.max(0, queue.lastNumber - queue.currentNumber);
const etaOf = (queue: Queue) => waitingOf(queue) * queue.estimatedWait;

export default function DashboardPage() {
  const queues = useQueueStore((state) => state.queues);
  const activeQueues = queues.filter((queue) => queue.isActive);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [ticket, setTicket] = useState<number | null>(null);
  const now = useNow();

  const fastest = [...activeQueues].sort((a, b) => etaOf(a) - etaOf(b))[0];
  const selected = activeQueues.find((queue) => queue.id === pickedId) ?? fastest;
  const selectedId = selected?.id;

  useEffect(() => {
    if (!selectedId) return;
    const stored = window.localStorage.getItem(`antri-ticket-${selectedId}`);
    setTicket(stored ? Number(stored) : null);
  }, [selectedId]);

  if (!selected) {
    return (
      <div className="band">
        <div className="shell">
          <h1 className="band__title">Semua loket tutup</h1>
          <p className="band__line">Buka satu loket untuk mulai membagikan nomor.</p>
          <Link href="/create" className="button button--black">
            Buat antrean
          </Link>
        </div>
      </div>
    );
  }

  const waiting = waitingOf(selected);
  const eta = etaOf(selected);

  return (
    <>
      <section className="band" aria-labelledby="hero-title">
        <div className="shell grid12 hero">
          <div className="hero__text">
            <div>
              <h1 id="hero-title" className="band__title">
                Antrean {eta} menit
              </h1>
              <p className="band__line">
                {selected.name}. {waiting} nomor di depan, dipanggil sekitar{' '}
                <span className="num">{callTime(now, eta)}</span>.
              </p>
            </div>

            <div>
              <div className="hero__actions">
                <Link href={`/queue/${selected.id}`} className="button button--black">
                  Ambil nomor, {selected.name.split(' ').slice(0, 3).join(' ')}
                </Link>
                <a href="#loket" className="link link--onred">
                  Pilih loket lain
                </a>
              </div>
              <dl className="strip">
                <div>
                  <dt>Sedang dilayani</dt>
                  <dd className="num">{pad(selected.currentNumber)}</dd>
                </div>
                <div>
                  <dt>Nomor terakhir</dt>
                  <dd className="num">{pad(selected.lastNumber)}</dd>
                </div>
                <div>
                  <dt>Nomor kamu</dt>
                  <dd className="num">{ticket ? pad(ticket) : '---'}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="hero__dial">
            <Dial
              minutes={eta}
              label={`Jam antrean ${selected.name}: ${duration(eta)} sampai nomor terakhir dipanggil`}
            />
            <p className="hero__readout num">{duration(eta)}</p>
          </div>
        </div>
      </section>

      <section id="loket" className="board" aria-labelledby="board-title">
        <div className="shell">
          <div className="board__head">
            <h2 id="board-title">Loket buka</h2>
            <p>Pilih satu baris untuk menggerakkan jam di atas.</p>
          </div>

          <ol className="board__list">
            {activeQueues.map((queue) => {
              const queueWaiting = waitingOf(queue);
              const queueEta = etaOf(queue);
              const isSelected = queue.id === selected.id;

              return (
                <li key={queue.id} className={isSelected ? 'row row--selected grid12' : 'row grid12'}>
                  <button
                    type="button"
                    className="row__select"
                    aria-pressed={isSelected}
                    onClick={() => setPickedId(queue.id)}
                  >
                    <span className="row__dial">
                      <Dial minutes={queueEta} label={`${duration(queueEta)}`} mini />
                    </span>
                    <span className="row__id">
                      <span className="row__name">{queue.name}</span>
                      <span className="row__place">{queue.location}</span>
                    </span>
                    <span className="row__fig row__fig--eta">
                      <span className="row__label">Estimasi</span>
                      <span className="row__value num">{duration(queueEta)}</span>
                    </span>
                    <span className="row__fig">
                      <span className="row__label">Antrean</span>
                      <span className="row__value num">{queueWaiting}</span>
                    </span>
                    <span className="row__fig">
                      <span className="row__label">Dilayani</span>
                      <span className="row__value num">{pad(queue.currentNumber)}</span>
                    </span>
                  </button>
                  <Link
                    href={`/queue/${queue.id}`}
                    className="button button--red row__take"
                    aria-label={`Ambil nomor antrean ${queue.name}`}
                  >
                    Ambil nomor
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}
