'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { getEstimatedWait, getQueuePosition, progressFromPosition, useQueueStore } from '@/lib/store';
import Dial from '@/components/dial';

const pad = (value: number) => String(value).padStart(3, '0');

export default function QueuePage() {
  const params = useParams<{ id: string }>();
  const queueId = params?.id;
  const queue = useQueueStore((state) => state.queues.find((item) => item.id === queueId));
  const takeNumber = useQueueStore((state) => state.takeNumber);
  const [ticketNumber, setTicketNumber] = useState<number | null>(null);
  const [status, setStatus] = useState('Belum mengambil nomor');

  useEffect(() => {
    if (!queueId) return;
    const stored = window.localStorage.getItem(`antri-ticket-${queueId}`);
    setTicketNumber(stored ? Number(stored) : null);
  }, [queueId]);

  useEffect(() => {
    if (!queue || !ticketNumber) return;
    const position = getQueuePosition(queue, ticketNumber);
    if (position === 0 && ticketNumber <= queue.currentNumber) {
      setStatus('Nomor kamu sudah dipanggil. Silakan menuju loket.');
      return;
    }
    if (position === 1) {
      setStatus('Kamu nomor berikutnya. Siap-siap ya.');
      return;
    }
    if (position > 1) {
      setStatus(`Ada ${position - 1} orang di depanmu.`);
      return;
    }
    setStatus('Nomor kamu sudah lewat. Silakan cek ulang di loket.');
  }, [queue, ticketNumber]);

  const handleTakeNumber = () => {
    if (!queue) return;
    const issued = takeNumber(queue.id);
    if (issued === null) return;
    window.localStorage.setItem(`antri-ticket-${queue.id}`, String(issued));
    setTicketNumber(issued);
  };

  const waitingMinutes = useMemo(() => (queue ? getEstimatedWait(queue, ticketNumber) : 0), [queue, ticketNumber]);
  const position = queue && ticketNumber ? getQueuePosition(queue, ticketNumber) : 0;
  const progress = queue ? progressFromPosition(queue, ticketNumber) : 0;
  const waiting = queue ? Math.max(0, queue.lastNumber - queue.currentNumber) : 0;
  const nextWait = queue ? waiting * queue.estimatedWait : 0;
  const dialMinutes = ticketNumber ? waitingMinutes : nextWait;

  if (!queue) {
    return (
      <div className="shell">
        <section className="page-head" aria-labelledby="queue-title">
          <h1 id="queue-title" className="page-title">
            Antrean tidak ditemukan
          </h1>
          <p className="lede" style={{ marginTop: 'var(--space-lg)' }}>
            Tautan ini tidak cocok dengan antrean yang tersimpan di peramban.
          </p>
          <p style={{ marginTop: 'var(--space-lg)' }}>
            <Link href="/" className="link">
              Kembali ke papan antrean
            </Link>
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="shell">
      <div className="page-head">
        <p className="page-head__back">
          <Link href="/" className="link">
            Kembali ke papan antrean
          </Link>
        </p>
        <h1 className="page-head__title">{queue.name}</h1>
        <p className="page-head__where">{queue.location}</p>
      </div>

      <section className="ticket" aria-labelledby="ticket-title">
        <h2 id="ticket-title" className="sr-only">
          Nomor dan posisimu
        </h2>

        <div className="dial-wrap">
          <Dial minutes={dialMinutes} label={`Jam antrean ${queue.name}: ${dialMinutes} menit menuju giliran`} />
          <p className="hero__caption">
            Satu putaran 60 menit. Jarum hitam menunjuk sisa tunggu, jarum oranye berjalan tiap
            detik.
          </p>
        </div>

        <div className="ticket__panel">
          <span className="ticket__label">Nomor kamu</span>
          <strong className={ticketNumber ? 'ticket__number num' : 'ticket__number ticket__number--empty num'}>
            {ticketNumber ? pad(ticketNumber) : '---'}
          </strong>
          <p className="ticket__status" aria-live="polite">
            {status}
          </p>

          <dl className="ticket__figures">
            <div>
              <dt>Posisi</dt>
              <dd className="num">{ticketNumber ? position : '--'}</dd>
            </div>
            <div>
              <dt>Perkiraan tunggu</dt>
              <dd className="num">
                {ticketNumber ? waitingMinutes : '--'} <span className="unit">menit</span>
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleTakeNumber}
            disabled={Boolean(ticketNumber)}
            className="button ticket__action"
          >
            {ticketNumber ? 'Nomor sudah diambil' : 'Ambil nomor sekarang'}
          </button>
        </div>
      </section>

      <div className="progress">
        <div className="progress__head">
          <span id="progress-label">Menuju giliranmu</span>
          <strong>{progress}%</strong>
        </div>
        <div
          role="progressbar"
          aria-labelledby="progress-label"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          className="progress__track"
        >
          <div className="progress__fill" style={{ '--progress': progress / 100 } as CSSProperties} />
        </div>
      </div>

      <dl className="facts">
        <div>
          <dt>Sedang dipanggil</dt>
          <dd className="num">{pad(queue.currentNumber)}</dd>
        </div>
        <div>
          <dt>Nomor terakhir</dt>
          <dd className="num">{pad(queue.lastNumber)}</dd>
        </div>
        <div>
          <dt>Sisa antrean</dt>
          <dd className="num">{waiting}</dd>
        </div>
      </dl>
    </div>
  );
}
