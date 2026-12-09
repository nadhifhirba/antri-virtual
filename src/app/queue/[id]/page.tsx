'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getEstimatedWait, getQueuePosition, useQueueStore } from '@/lib/store';
import { callTime, duration, pad, useNow } from '@/lib/clock';
import Masthead from '@/components/masthead';
import StationClock from '@/components/station-clock';

export default function QueuePage() {
  const params = useParams<{ id: string }>();
  const queueId = params?.id;
  const queue = useQueueStore((state) => state.queues.find((item) => item.id === queueId));
  const takeNumber = useQueueStore((state) => state.takeNumber);
  const [ticketNumber, setTicketNumber] = useState<number | null>(null);
  const [released, setReleased] = useState(false);
  const [stamped, setStamped] = useState(false);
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
    setStamped(true);
  };

  const handleRelease = () => {
    if (!queue) return;
    window.localStorage.removeItem(`antri-ticket-${queue.id}`);
    setTicketNumber(null);
    setReleased(true);
    setStamped(false);
  };

  const links = [{ href: '/', label: 'Papan loket' }];

  if (!queue) {
    return (
      <section className="station station--empty">
        <Masthead links={links} />
        <div className="readout">
          <h1 className="readout__name">Loket tidak ditemukan.</h1>
          <p className="readout__line">Tautan ini tidak cocok dengan loket yang tersimpan di peramban ini.</p>
          <Link href="/" className="btn btn--ink">
            Kembali ke papan
          </Link>
        </div>
      </section>
    );
  }

  const waiting = Math.max(0, queue.lastNumber - queue.currentNumber);
  const queueEta = waiting * queue.estimatedWait;
  const position = ticketNumber ? getQueuePosition(queue, ticketNumber) : 0;
  const ticketEta = ticketNumber ? getEstimatedWait(queue, ticketNumber) : 0;
  const dialMinutes = ticketNumber ? ticketEta : queueEta;
  const called = ticketNumber !== null && ticketNumber <= queue.currentNumber;

  let status = `${waiting} orang menunggu. Nomor baru dipanggil sekitar ${callTime(now, queueEta)}.`;
  if (released) status = 'Nomor dilepas. Ambil nomor baru kapan saja.';
  if (ticketNumber) {
    if (called) status = 'Nomor kamu sudah dipanggil. Menuju loket sekarang.';
    else if (position === 1) status = 'Kamu berikutnya. Berangkat sekarang.';
    else status = `${position - 1} orang di depanmu, ${duration(ticketEta)}.`;
  }

  return (
    <>
      <section className="station" aria-labelledby="nama-loket">
        <Masthead links={links} />

        <div className="station__clock">
          <StationClock
            now={now}
            marks={[{ id: queue.id, code: '', minutes: dialMinutes, label: queue.name }]}
            label={`Jam stasiun. Sektor merah: ${duration(dialMinutes)} dari sekarang sampai ${
              ticketNumber ? 'nomor kamu' : 'nomor baru'
            } dipanggil.`}
          />
        </div>

        <div className="readout">
          <h1 id="nama-loket" className="readout__name">
            {queue.name}
          </h1>
          <p className="readout__label">{ticketNumber ? 'Nomor kamu' : 'Nomor yang akan kamu terima'}</p>
          <p
            className={[
              'readout__time num',
              ticketNumber ? '' : 'readout__time--pending',
              stamped ? 'is-stamped' : '',
            ].join(' ')}
          >
            {ticketNumber ? pad(ticketNumber) : pad(queue.lastNumber + 1)}
          </p>
          <p className="readout__line" aria-live="polite">
            {status}
            {ticketNumber && !called ? (
              <>
                {' '}Dipanggil sekitar <span className="num">{callTime(now, ticketEta)}</span>.
              </>
            ) : null}
          </p>

          {ticketNumber ? (
            <button type="button" onClick={handleRelease} className="btn btn--line">
              Lepas nomor {pad(ticketNumber)}
            </button>
          ) : (
            <>
              <p className="readout__warn">
                Nomor disimpan di peramban ini. Jangan muat ulang halaman, loket kembali ke data pagi.
              </p>
              <button
                type="button"
                onClick={handleTakeNumber}
                className="btn btn--ink"
                disabled={!queue.isActive}
              >
                {queue.isActive ? `Ambil nomor ${pad(queue.lastNumber + 1)}` : 'Loket tutup'}
              </button>
            </>
          )}
        </div>
      </section>

      <section className="board board--figures" aria-label="Keadaan loket">
        <dl className="figures">
          <div>
            <dt>Sedang dilayani</dt>
            <dd className="num">{pad(queue.currentNumber)}</dd>
          </div>
          <div>
            <dt>Nomor terakhir</dt>
            <dd className="num">{pad(queue.lastNumber)}</dd>
          </div>
          <div>
            <dt>Menunggu</dt>
            <dd className="num">{waiting}</dd>
          </div>
          <div>
            <dt>Per orang</dt>
            <dd className="num">
              {queue.estimatedWait}
              <span className="figures__unit">mnt</span>
            </dd>
          </div>
        </dl>
        <p className="board__note">{queue.location}.</p>
      </section>
    </>
  );
}
