'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useQueueStore } from '@/lib/store';
import { callTime, duration, pad, useNow } from '@/lib/clock';
import Masthead from '@/components/masthead';
import NextBoard from '@/components/next-board';
import StationClock, { ClockLegend } from '@/components/station-clock';
import Time from '@/components/time';

export default function ManageQueuePage() {
  const params = useParams<{ id: string }>();
  const queueId = params?.id;
  const queue = useQueueStore((state) => state.queues.find((item) => item.id === queueId));
  const nextCustomer = useQueueStore((state) => state.nextCustomer);
  const skipCustomer = useQueueStore((state) => state.skipCustomer);
  const resetQueue = useQueueStore((state) => state.resetQueue);
  const [flash, setFlash] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [calls, setCalls] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const now = useNow();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (confirmOpen && !dialog.open) dialog.showModal();
    if (!confirmOpen && dialog.open) dialog.close();
  }, [confirmOpen]);

  if (!queue) {
    return (
      <section className="station station--empty">
        <Masthead links={[{ href: '/', label: 'Papan loket' }]} />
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
  const eta = waiting * queue.estimatedWait;
  const empty = waiting === 0;

  const announce = (message: string) => {
    setFlash(message);
    window.setTimeout(() => setFlash(''), 2400);
  };

  const handleNext = () => {
    nextCustomer(queue.id);
    setCalls((count) => count + 1);
    announce(`Nomor ${pad(queue.currentNumber + 1)} dipanggil ke loket.`);
  };

  const handleSkip = () => {
    skipCustomer(queue.id);
    setCalls((count) => count + 1);
    announce(`Nomor ${pad(queue.currentNumber + 1)} dilewati.`);
  };

  const handleReset = () => {
    resetQueue(queue.id);
    setConfirmOpen(false);
    announce('Antrean kembali ke awal.');
  };

  return (
    <>
      <section className="station" aria-labelledby="nama-loket">
        <Masthead
          links={[
            { href: '/', label: 'Papan loket' },
            { href: `/queue/${queue.id}`, label: 'Layar pengunjung' },
          ]}
        />

        <div className="station__clock">
          <StationClock
            now={now}
            marks={[{ id: queue.id, code: '', minutes: eta, label: queue.name }]}
            label={`Jam stasiun. Sektor merah: ${duration(eta)} sampai nomor terakhir selesai dilayani.`}
          />
        </div>

        <ClockLegend>Sektor merah: sisa waktu sampai semua nomor yang sudah diambil selesai dilayani.</ClockLegend>

        <div className="readout">
          <h1 id="nama-loket" className="readout__name">
            {queue.name}
          </h1>
          <p className="readout__label">Sedang dilayani</p>
          <p key={calls} className={calls ? 'readout__time num is-stamped' : 'readout__time num'}>
            {pad(queue.currentNumber)}
          </p>
          <p className="readout__line" role="status" aria-live="polite">
            {flash ||
              (empty ? (
                'Tidak ada yang menunggu.'
              ) : (
                <>
                  {waiting} menunggu. Antrean habis sekitar pukul{' '}
                  <span className="num">
                    <Time value={callTime(now, eta)} />
                  </span>
                  .
                </>
              ))}
          </p>
          <div className="actions">
            <button type="button" onClick={handleNext} className="btn btn--ink" disabled={empty}>
              {empty ? 'Antrean kosong' : `Panggil ${pad(queue.currentNumber + 1)}`}
            </button>
            <button type="button" onClick={handleSkip} className="btn btn--line" disabled={empty}>
              {empty ? 'Lewati' : `Lewati ${pad(queue.currentNumber + 1)}`}
            </button>
          </div>
        </div>
      </section>

      <NextBoard queue={queue} now={now} showServing={false}>
        <button type="button" onClick={() => setConfirmOpen(true)} className="btn btn--quiet">
          Reset antrean
        </button>
      </NextBoard>

      <dialog
        ref={dialogRef}
        className="dialog"
        aria-labelledby="reset-judul"
        onClose={() => setConfirmOpen(false)}
      >
        <h2 id="reset-judul" className="dialog__title">
          Reset antrean?
        </h2>
        <p className="dialog__body">
          Semua nomor yang sudah dibagikan hilang. Penomoran mulai lagi dari awal.
        </p>
        <div className="dialog__actions">
          <button type="button" className="btn btn--line-ink" onClick={() => setConfirmOpen(false)} autoFocus>
            Batal
          </button>
          <button type="button" className="btn btn--signal" onClick={handleReset}>
            Ya, reset
          </button>
        </div>
      </dialog>
    </>
  );
}
