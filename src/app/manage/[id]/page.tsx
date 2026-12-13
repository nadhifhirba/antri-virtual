'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { minutesUntil, useQueueStore } from '@/lib/store';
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
  const [skipped, setSkipped] = useState<number[]>([]);
  const [fresh, setFresh] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const now = useNow();

  useEffect(() => {
    setFresh(new URLSearchParams(window.location.search).has('baru'));
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (confirmOpen && !dialog.open) dialog.showModal();
    if (!confirmOpen && dialog.open) dialog.close();
  }, [confirmOpen]);

  if (!queue) {
    return (
      <section className="station station--empty">
        <Masthead links={[{ href: '/', label: 'Papan antrean' }]} />
        <div className="readout">
          <h1 className="readout__name">Antrean tidak ditemukan.</h1>
          <p className="readout__line">Tautan ini tidak cocok dengan antrean mana pun.</p>
          <Link href="/" className="btn btn--ink">
            Kembali ke papan
          </Link>
        </div>
      </section>
    );
  }

  const waiting = Math.max(0, queue.lastNumber - queue.currentNumber);
  const eta = minutesUntil(queue, queue.lastNumber + 1, now);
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
    setSkipped((list) => [...list, queue.currentNumber + 1]);
    announce(`Nomor ${pad(queue.currentNumber + 1)} dilewati dan dicatat.`);
  };

  const handleRecall = () => {
    setCalls((count) => count + 1);
    announce(`Nomor ${pad(queue.currentNumber)} dipanggil ulang.`);
  };

  const handleReset = () => {
    resetQueue(queue.id);
    setSkipped([]);
    setConfirmOpen(false);
    announce('Antrean kembali ke awal.');
  };

  return (
    <>
      <section className="station" aria-labelledby="nama-loket">
        <Masthead
          links={[
            { href: '/', label: 'Papan antrean' },
            { href: `/queue/${queue.id}`, label: 'Layar pengunjung' },
          ]}
        />

        <div className="station__clock">
          <StationClock
            now={now}
            marks={[{ id: queue.id, code: '', minutes: eta, label: queue.name }]}
            label={`Jam stasiun. Sektor merah muda: ${duration(eta)} sampai nomor terakhir selesai dilayani.`}
          />
        </div>


        <div className="readout">
          <h1 id="nama-loket" className="readout__name">
            {queue.name}
          </h1>
          <ClockLegend>Sektor merah muda di jam: sisa waktu sampai semua nomor yang sudah diambil selesai dilayani.</ClockLegend>
          {fresh ? (
            <p className="readout__saved" role="status">
              Antrean tersimpan. Halaman ini untuk petugas loket. Buka lagi kapan saja lewat Kelola antrean di papan.
            </p>
          ) : null}
          <p className="readout__label">Sedang dilayani</p>
          <p key={calls} className={calls ? 'readout__time num is-stamped' : 'readout__time num'}>
            {pad(queue.currentNumber)}
          </p>
          <p className="readout__line" role="status" aria-live="polite">
            {flash ||
              (empty ? (
                'Tidak ada yang menunggu. Antrean kosong.'
              ) : (
                <>
                  {waiting}&nbsp;menunggu. Antrean habis sekitar pukul{' '}
                  <span className="num">
                    <Time value={callTime(now, eta)} />
                  </span>
                  .
                  {skipped.length ? <> Dilewati: {skipped.map(pad).join(', ')}.</> : null}
                </>
              ))}
          </p>
          <div className="actions">
            <button type="button" onClick={handleNext} className="btn btn--ink" disabled={empty}>
              {empty ? 'Antrean kosong' : `Selesai, panggil\u00a0${pad(queue.currentNumber + 1)}`}
            </button>
            <button type="button" onClick={handleRecall} className="btn btn--line" disabled={queue.currentNumber === 0}>
              Panggil ulang&nbsp;{pad(queue.currentNumber)}
            </button>
            <button type="button" onClick={handleSkip} className="btn btn--line" disabled={empty}>
              {empty ? 'Lewati' : `Lewati\u00a0${pad(queue.currentNumber + 1)}`}
            </button>
          </div>
        </div>
      </section>

      <NextBoard queue={queue} now={now} showServing={false}>
        <button type="button" onClick={() => setConfirmOpen(true)} className="btn btn--danger btn--reset">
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
          Semua nomor yang sudah dibagikan hilang dan pengunjung yang menunggu kehilangan tempat. Penomoran mulai lagi dari 001. Tidak bisa dibatalkan.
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
