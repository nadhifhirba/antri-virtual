'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useQueueStore } from '@/lib/store';
import { duration, pad } from '@/lib/clock';
import Dial from '@/components/dial';

export default function ManageQueuePage() {
  const params = useParams<{ id: string }>();
  const queueId = params?.id;
  const queue = useQueueStore((state) => state.queues.find((item) => item.id === queueId));
  const nextCustomer = useQueueStore((state) => state.nextCustomer);
  const skipCustomer = useQueueStore((state) => state.skipCustomer);
  const resetQueue = useQueueStore((state) => state.resetQueue);
  const [flash, setFlash] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (confirmOpen && !dialog.open) dialog.showModal();
    if (!confirmOpen && dialog.open) dialog.close();
  }, [confirmOpen]);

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
  const eta = waiting * queue.estimatedWait;

  const handleAction = (action: () => void, message: string) => {
    action();
    setFlash(message);
    window.setTimeout(() => setFlash(''), 1800);
  };

  const handleReset = () => {
    resetQueue(queue.id);
    setConfirmOpen(false);
    setFlash('Antrean direset ke awal.');
    window.setTimeout(() => setFlash(''), 1800);
  };

  return (
    <>
      <section className="band" aria-labelledby="manage-title">
        <div className="shell grid12 hero hero--form">
          <div className="hero__text">
            <div>
              <p className="band__back band__links">
                <Link href="/" className="link link--onred">
                  Kembali ke papan
                </Link>
                <Link href={`/queue/${queue.id}`} className="link link--onred">
                  Tampilan pengunjung
                </Link>
              </p>
              <h1 id="manage-title" className="band__title band__title--name">
                {queue.name}
              </h1>
              <p className="band__line">{queue.location}. Tampilan petugas.</p>
            </div>

            <div className="stub">
              <p className="stub__label">Sedang dilayani</p>
              <p className="stub__number num">{pad(queue.currentNumber)}</p>
              <dl className="stub__figs">
                <div>
                  <dt>Nomor terakhir</dt>
                  <dd className="num">{pad(queue.lastNumber)}</dd>
                </div>
                <div>
                  <dt>Antrean</dt>
                  <dd className="num">{waiting}</dd>
                </div>
                <div>
                  <dt>Per orang</dt>
                  <dd className="num">{queue.estimatedWait} mnt</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="hero__dial">
            <Dial minutes={eta} label={`Jam antrean ${queue.name}: ${duration(eta)} sampai nomor terakhir`} />
            <p className="hero__readout num">{duration(eta)}</p>
          </div>
        </div>
      </section>

      <section className="sheet" aria-label="Kendali loket">
        <div className="shell">
          <div className="console">
            <button
              type="button"
              onClick={() => handleAction(() => nextCustomer(queue.id), 'Nomor berikutnya sudah dipanggil.')}
              className="button button--red"
            >
              Panggil berikutnya
            </button>
            <button
              type="button"
              onClick={() => handleAction(() => skipCustomer(queue.id), 'Satu nomor dilewati.')}
              className="button button--outline"
            >
              Lewati satu nomor
            </button>
            <button type="button" onClick={() => setConfirmOpen(true)} className="button button--outline">
              Reset antrean
            </button>
          </div>
          <p className="flash" role="status" aria-live="polite">
            {flash || 'Panggil satu nomor setiap kali pelanggan selesai dilayani.'}
          </p>
        </div>
      </section>

      <dialog
        ref={dialogRef}
        className="dialog"
        aria-labelledby="reset-title"
        onClose={() => setConfirmOpen(false)}
      >
        <h2 id="reset-title" className="dialog__title">
          Reset antrean?
        </h2>
        <p className="dialog__body">
          Nomor yang sudah dipanggil dan sisa antrean dihapus. Nomor berikutnya mulai lagi dari 001.
        </p>
        <div className="dialog__actions">
          <button
            type="button"
            className="button button--outline"
            onClick={() => setConfirmOpen(false)}
            autoFocus
          >
            Batal
          </button>
          <button type="button" className="button button--red" onClick={handleReset}>
            Ya, reset antrean
          </button>
        </div>
      </dialog>
    </>
  );
}
