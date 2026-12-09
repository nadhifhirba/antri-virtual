'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getEstimatedWait, getQueuePosition, useQueueStore } from '@/lib/store';
import { callTime, duration, pad, useNow } from '@/lib/clock';
import Dial from '@/components/dial';

export default function QueuePage() {
  const params = useParams<{ id: string }>();
  const queueId = params?.id;
  const queue = useQueueStore((state) => state.queues.find((item) => item.id === queueId));
  const takeNumber = useQueueStore((state) => state.takeNumber);
  const [ticketNumber, setTicketNumber] = useState<number | null>(null);
  const [released, setReleased] = useState(false);
  const now = useNow();

  useEffect(() => {
    if (!queueId) return;
    const stored = window.localStorage.getItem(`antri-ticket-${queueId}`);
    setTicketNumber(stored ? Number(stored) : null);
  }, [queueId]);

  const handleTakeNumber = () => {
    if (!queue) return;
    const issued = takeNumber(queue.id);
    if (issued === null) return;
    window.localStorage.setItem(`antri-ticket-${queue.id}`, String(issued));
    setTicketNumber(issued);
    setReleased(false);
  };

  const handleRelease = () => {
    if (!queue) return;
    window.localStorage.removeItem(`antri-ticket-${queue.id}`);
    setTicketNumber(null);
    setReleased(true);
  };

  if (!queue) {
    return (
      <div className="band">
        <div className="shell">
          <h1 className="band__title">Antrean tidak ditemukan</h1>
          <p className="band__line">Tautan ini tidak cocok dengan antrean yang tersimpan di peramban.</p>
          <Link href="/" className="button button--black">
            Kembali ke papan
          </Link>
        </div>
      </div>
    );
  }

  const waiting = Math.max(0, queue.lastNumber - queue.currentNumber);
  const queueEta = waiting * queue.estimatedWait;
  const position = ticketNumber ? getQueuePosition(queue, ticketNumber) : 0;
  const ticketEta = ticketNumber ? getEstimatedWait(queue, ticketNumber) : 0;
  const dialMinutes = ticketNumber ? ticketEta : queueEta;

  let status = 'Belum mengambil nomor.';
  if (released) status = 'Nomor dilepas. Kamu bisa mengambil nomor baru kapan saja.';
  if (ticketNumber) {
    if (ticketNumber <= queue.currentNumber) status = 'Nomor kamu sudah dipanggil. Menuju loket sekarang.';
    else if (position === 1) status = 'Kamu berikutnya. Berangkat sekarang.';
    else status = `${position - 1} orang di depanmu.`;
  }

  return (
    <>
      <section className="band" aria-labelledby="queue-title">
        <div className="shell grid12 hero hero--form">
          <div className="hero__text">
            <div>
              <p className="band__back">
                <Link href="/" className="link link--onred">
                  Kembali ke papan
                </Link>
              </p>
              <h1 id="queue-title" className="band__title band__title--name">
                {queue.name}
              </h1>
              <p className="band__line">{queue.location}</p>
            </div>

            <div className="stub">
              <p className="stub__label">Nomor kamu</p>
              <p className={ticketNumber ? 'stub__number num' : 'stub__number stub__number--empty num'}>
                {ticketNumber ? pad(ticketNumber) : '---'}
              </p>
              <p className="stub__status" aria-live="polite">
                {status}
              </p>
              {ticketNumber ? (
                <dl className="stub__figs">
                  <div>
                    <dt>Estimasi</dt>
                    <dd className="num">{duration(ticketEta)}</dd>
                  </div>
                  <div>
                    <dt>Dipanggil sekitar</dt>
                    <dd className="num">{callTime(now, ticketEta)}</dd>
                  </div>
                </dl>
              ) : null}
            </div>
          </div>

          <div className="hero__dial">
            <Dial
              minutes={dialMinutes}
              label={`Jam antrean ${queue.name}: ${duration(dialMinutes)} sampai giliran`}
            />
            <p className="hero__readout num">{duration(dialMinutes)}</p>
          </div>
        </div>
      </section>

      <section className="sheet" aria-label="Aksi nomor">
        <div className="shell grid12 sheet__grid">
          <dl className="facts">
            <div>
              <dt>Sedang dilayani</dt>
              <dd className="num">{pad(queue.currentNumber)}</dd>
            </div>
            <div>
              <dt>Nomor terakhir</dt>
              <dd className="num">{pad(queue.lastNumber)}</dd>
            </div>
            <div>
              <dt>Antrean</dt>
              <dd className="num">{waiting}</dd>
            </div>
          </dl>

          <div className="take">
            {ticketNumber ? (
              <button type="button" onClick={handleRelease} className="button button--outline">
                Lepas nomor {pad(ticketNumber)}
              </button>
            ) : (
              <>
                <p className="take__warn">
                  Nomor tersimpan di peramban ini. Memuat ulang halaman mengembalikan data loket ke
                  awal.
                </p>
                <button type="button" onClick={handleTakeNumber} className="button button--red">
                  Ambil nomor {pad(queue.lastNumber + 1)}
                </button>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
