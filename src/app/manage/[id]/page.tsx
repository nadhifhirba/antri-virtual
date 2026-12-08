'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQueueStore } from '@/lib/store';
import Dial from '@/components/dial';

const pad = (value: number) => String(value).padStart(3, '0');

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

  const waiting = useMemo(() => (queue ? Math.max(0, queue.lastNumber - queue.currentNumber) : 0), [queue]);
  const eta = queue ? waiting * queue.estimatedWait : 0;

  if (!queue) {
    return (
      <div className="shell">
        <section className="page-head" aria-labelledby="manage-title">
          <h1 id="manage-title" className="page-title">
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
    <div className="shell">
      <div className="page-head">
        <div className="page-head__back page-head__links">
          <Link href="/" className="link">
            Kembali ke papan antrean
          </Link>
          <Link href={`/queue/${queue.id}`} className="link">
            Lihat tampilan pengunjung
          </Link>
        </div>
        <h1 className="page-head__title">{queue.name}</h1>
        <p className="page-head__where">{queue.location}. Tampilan petugas.</p>
      </div>

      <section className="console" aria-labelledby="manage-title">
        <h2 id="manage-title" className="sr-only">
          Kendali loket
        </h2>

        <div className="console__now">
          <span className="ticket__label">Sedang dipanggil</span>
          <strong className="console__number num">{pad(queue.currentNumber)}</strong>
          <p className="console__note">Panggil satu nomor setiap kali pelanggan selesai dilayani.</p>

          <div className="console__actions">
            <button
              type="button"
              onClick={() => handleAction(() => nextCustomer(queue.id), 'Nomor berikutnya sudah dipanggil.')}
              className="button"
            >
              Panggil berikutnya
            </button>
            <button
              type="button"
              onClick={() => handleAction(() => skipCustomer(queue.id), 'Satu nomor dilewati.')}
              className="button button--quiet"
            >
              Lewati satu nomor
            </button>
            <button type="button" onClick={() => setConfirmOpen(true)} className="button button--danger">
              Reset antrean
            </button>
          </div>

          <p className="flash" role="status" aria-live="polite">
            {flash ? (
              <>
                <span className="flash__mark" aria-hidden="true" />
                {flash}
              </>
            ) : null}
          </p>
        </div>

        <div className="dial-wrap">
          <Dial minutes={eta} label={`Jam antrean ${queue.name}: ${eta} menit menuju giliran terakhir`} />
          <dl className="dial-readout">
            <div>
              <dt>Terakhir</dt>
              <dd className="num">{pad(queue.lastNumber)}</dd>
            </div>
            <div>
              <dt>Sisa</dt>
              <dd className="num">{waiting}</dd>
            </div>
            <div>
              <dt>Per orang</dt>
              <dd className="num">
                {queue.estimatedWait} <span className="unit">mnt</span>
              </dd>
            </div>
          </dl>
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
            className="button button--quiet"
            onClick={() => setConfirmOpen(false)}
            autoFocus
          >
            Batal
          </button>
          <button type="button" className="button button--danger" onClick={handleReset}>
            Ya, reset antrean
          </button>
        </div>
      </dialog>
    </div>
  );
}
