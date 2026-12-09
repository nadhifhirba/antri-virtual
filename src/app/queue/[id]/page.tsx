'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { getQueuePosition, useQueueStore } from '@/lib/store';
import { callTime, duration, pad, useNow } from '@/lib/clock';
import Masthead from '@/components/masthead';
import NextBoard from '@/components/next-board';
import StationClock, { ClockLegend } from '@/components/station-clock';
import Time from '@/components/time';

export default function QueuePage() {
  const params = useParams<{ id: string }>();
  const queueId = params?.id;
  const queue = useQueueStore((state) => state.queues.find((item) => item.id === queueId));
  const takeNumber = useQueueStore((state) => state.takeNumber);
  const [ticketNumber, setTicketNumber] = useState<number | null>(null);
  const [released, setReleased] = useState(false);
  const [stamped, setStamped] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const now = useNow();

  useEffect(() => {
    if (!queueId) return;
    const stored = window.localStorage.getItem(`antri-ticket-${queueId}`);
    setTicketNumber(stored ? Number(stored) : null);
  }, [queueId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (confirmOpen && !dialog.open) dialog.showModal();
    if (!confirmOpen && dialog.open) dialog.close();
  }, [confirmOpen]);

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
    setConfirmOpen(false);
  };

  const links = [{ href: '/', label: 'Papan loket' }];

  if (!queue) {
    return (
      <section className="station station--empty">
        <Masthead links={links} />
        <div className="readout">
          <h1 className="readout__name">Loket tidak ditemukan.</h1>
          <p className="readout__line">Tautan ini tidak cocok dengan loket mana pun.</p>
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
  const ticketEta = ticketNumber ? Math.max(0, position - 1) * queue.estimatedWait : 0;
  const dialMinutes = ticketNumber ? ticketEta : queueEta;
  const called = ticketNumber !== null && ticketNumber <= queue.currentNumber;

  let status = `${waiting} orang menunggu. Nomor baru dipanggil sekitar pukul ${callTime(now, queueEta)}.`;
  if (released) status = 'Antrean dibatalkan. Ambil nomor baru kapan saja.';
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

        <ClockLegend>
          Sektor merah: waktu tunggu sampai {ticketNumber ? 'nomor kamu' : 'nomor baru'} dipanggil.
        </ClockLegend>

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
                {' '}Dipanggil sekitar pukul <span className="num"><Time value={callTime(now, ticketEta)} /></span>.
              </>
            ) : null}
          </p>

          {ticketNumber ? (
            <button type="button" onClick={() => setConfirmOpen(true)} className="btn btn--line">
              Batalkan antrean {pad(ticketNumber)}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleTakeNumber}
              className="btn btn--ink"
              disabled={!queue.isActive}
            >
              {queue.isActive ? `Ambil nomor ${pad(queue.lastNumber + 1)}` : 'Loket tutup'}
            </button>
          )}
        </div>
      </section>

      <NextBoard queue={queue} now={now} mine={ticketNumber} />

      <dialog
        ref={dialogRef}
        className="dialog"
        aria-labelledby="batal-judul"
        onClose={() => setConfirmOpen(false)}
      >
        <h2 id="batal-judul" className="dialog__title">
          Batalkan antrean?
        </h2>
        <p className="dialog__body">
          Nomor {ticketNumber ? pad(ticketNumber) : ''} dilepas dan tempatmu hilang. Kamu bisa ambil nomor baru, di belakang antrean.
        </p>
        <div className="dialog__actions">
          <button type="button" className="btn btn--line-ink" onClick={() => setConfirmOpen(false)} autoFocus>
            Tetap antre
          </button>
          <button type="button" className="btn btn--signal" onClick={handleRelease}>
            Ya, batalkan
          </button>
        </div>
      </dialog>
    </>
  );
}
