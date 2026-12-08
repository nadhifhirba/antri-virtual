'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Clock3, Ticket, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { getEstimatedWait, getQueuePosition, progressFromPosition, useQueueStore } from '@/lib/store';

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

  if (!queue) {
    return (
      <section className="rounded-[2rem] border border-white/10 bg-zinc-950 p-6 text-center">
        <h2 className="type-title font-bold">Antrean tidak ditemukan</h2>
        <p className="type-lede mt-2 text-zinc-400">Tautan ini tidak cocok dengan antrean yang tersimpan di peramban.</p>
        <Link href="/" className="mt-4 inline-flex items-center gap-2 text-orange-300 transition hover:text-orange-200">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali ke papan antrean
        </Link>
      </section>
    );
  }

  return (
    <section className="space-y-5" aria-labelledby="queue-title">
      <div className="flex items-center justify-between gap-3">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali
        </Link>
        <span className="type-micro rounded-full border border-orange-400/20 bg-orange-500/10 px-3 py-1 font-semibold uppercase text-orange-200">
          Ambil nomor
        </span>
      </div>

      <div className="rounded-[2rem] border border-orange-400/20 bg-zinc-950 p-5 shadow-[0_25px_70px_rgba(0,0,0,0.35)] sm:p-6">
        <span className="type-micro inline-flex rounded-full border border-orange-400/20 bg-orange-500/10 px-3 py-1 font-semibold uppercase text-orange-200">
          {queue.location}
        </span>
        <h2 id="queue-title" className="type-hero mt-4 font-black leading-tight">{queue.name}</h2>
        <p className="type-lede mt-2 text-zinc-400">
          Ambil nomor, lihat posisi, dan pantau perkiraan tunggu. Halaman ini memperbarui data setiap kali
          antrean bergerak.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
            <div className="type-meta text-zinc-400">Nomor kamu</div>
            <div className="split-number mt-2 text-6xl font-black leading-none text-orange-300">
              {ticketNumber ?? '--'}
            </div>
            <p className="type-meta mt-2 text-zinc-400" aria-live="polite">{status}</p>
          </div>
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
            <div className="type-meta flex items-center gap-2 text-zinc-400">
              <Users className="h-4 w-4" aria-hidden="true" />
              Posisi di antrean
            </div>
            <div className="split-number mt-2 text-6xl font-black leading-none text-white">
              {ticketNumber ? position : '--'}
            </div>
            <p className="type-meta mt-2 text-zinc-400">
              {ticketNumber ? `${Math.max(0, position - 1)} orang di depanmu` : 'Ambil nomor untuk melihat posisi'}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-[2rem] border border-white/10 bg-black/20 p-5">
          <div className="type-meta flex items-center justify-between gap-3 text-zinc-400">
            <span id="progress-label">Progres menuju giliranmu</span>
            <span>{progress}%</span>
          </div>
          <div
            role="progressbar"
            aria-labelledby="progress-label"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            className="mt-3 h-3 overflow-hidden rounded-full bg-white/10"
          >
            <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-300 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <dl className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <dt className="type-micro flex items-center gap-2 uppercase text-zinc-500">
                <Clock3 className="h-4 w-4 text-orange-300" aria-hidden="true" />
                Perkiraan tunggu
              </dt>
              <dd className="mt-2 text-2xl font-bold text-white">{ticketNumber ? `${waitingMinutes} menit` : '--'}</dd>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <dt className="type-micro flex items-center gap-2 uppercase text-zinc-500">
                <Ticket className="h-4 w-4 text-orange-300" aria-hidden="true" />
                Status antrean
              </dt>
              <dd className="mt-2 text-2xl font-bold text-white">{queue.currentNumber}/{queue.lastNumber}</dd>
            </div>
          </dl>
        </div>

        <button
          type="button"
          onClick={handleTakeNumber}
          disabled={Boolean(ticketNumber)}
          className="action mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-5 py-4 font-semibold text-black hover:bg-orange-400 disabled:cursor-not-allowed disabled:bg-zinc-700 disabled:text-zinc-300"
        >
          <Ticket className="h-4 w-4" aria-hidden="true" />
          {ticketNumber ? 'Nomor sudah diambil' : 'Ambil nomor sekarang'}
        </button>
      </div>
    </section>
  );
}
