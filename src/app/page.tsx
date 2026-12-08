'use client';

import Link from 'next/link';
import { useQueueStore } from '@/lib/store';
import { IconChevron, IconClock, IconTicket, IconUsers } from '@/components/icons';

export default function DashboardPage() {
  const queues = useQueueStore((state) => state.queues);
  const activeQueues = queues.filter((queue) => queue.isActive);
  const serving = activeQueues.reduce((total, queue) => total + queue.currentNumber, 0);

  return (
    <div className="space-y-6">
      <section className="departure-board p-6 sm:p-10" aria-labelledby="board-title">
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <div className="status-row">
              <span className="status-dot" aria-hidden="true" />
              <span className="type-micro font-bold uppercase text-[#F59E0B]" style={{ fontFamily: 'var(--font-jetbrains)' }}>
                Antrean berjalan
              </span>
            </div>
            <h2 id="board-title" className="type-hero font-bold text-[#F1F5F9]" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
              Kelola antrean dengan{' '}
              <span style={{ color: '#F59E0B' }}>presisi</span>
            </h2>
            <p className="type-lede max-w-lg text-[#94A3B8]">
              Satu papan untuk semua loket. Nomor yang sedang dipanggil, sisa antrean, dan perkiraan
              tunggu dihitung dari data yang sama.
            </p>
          </div>
          <div className="flex items-center gap-6 rounded-xl bg-[#162638]/80 px-6 py-4 ring-1 ring-[#F59E0B]/10">
            <div className="text-center">
              <div className="type-micro font-bold uppercase text-[#64748B]">Loket aktif</div>
              <div className="split-number mt-1 text-5xl text-[#F59E0B]">{activeQueues.length}</div>
              <div className="type-meta mt-1 text-[#64748B]">{serving} nomor terlayani</div>
            </div>
            <div className="h-10 w-px bg-[#1E3A5F]/50" aria-hidden="true" />
            <Link href="/create" className="action terminal-pill active">
              Buat Antrean <IconChevron className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {activeQueues.length === 0 ? (
        <div className="departure-board flex flex-col items-center gap-4 p-12 text-center">
          <IconTicket className="h-10 w-10 text-[#64748B]" />
          <h2 className="type-title font-bold" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
            Belum ada antrean aktif
          </h2>
          <p className="type-lede text-[#94A3B8]">Buat antrean baru untuk mulai melayani.</p>
          <Link href="/create" className="action inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-6 py-3 text-sm font-bold text-[#0A101E]">
            Buat Antrean <IconChevron className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {activeQueues.map((queue) => {
            const waiting = Math.max(0, queue.lastNumber - queue.currentNumber);
            const eta = waiting * queue.estimatedWait;

            return (
              <article key={queue.id} className="departure-board p-6 sm:p-7">
                <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="type-title font-bold text-[#F1F5F9]" style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                          {queue.name}
                        </h3>
                        <span className="type-micro rounded-full bg-emerald-500/10 px-2.5 py-0.5 font-bold uppercase text-emerald-400">
                          Aktif
                        </span>
                      </div>
                      <p className="type-meta text-[#64748B]">{queue.location}</p>
                    </div>

                    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div className="info-card">
                        <dt className="type-micro mb-1 font-bold uppercase text-[#64748B]">Sedang dipanggil</dt>
                        <dd className="split-number text-3xl text-[#F59E0B]">
                          {String(queue.currentNumber).padStart(3, '0')}
                        </dd>
                      </div>
                      <div className="info-card">
                        <dt className="type-micro mb-1 font-bold uppercase text-[#64748B]">Nomor terakhir</dt>
                        <dd className="split-number text-3xl text-[#F1F5F9]">
                          {String(queue.lastNumber).padStart(3, '0')}
                        </dd>
                      </div>
                      <div className="info-card">
                        <dt className="type-micro mb-1 flex items-center gap-1.5 font-bold uppercase text-[#64748B]">
                          <IconClock className="h-3 w-3" /> Perkiraan tunggu
                        </dt>
                        <dd className="split-number text-2xl text-[#F1F5F9]">{eta} menit</dd>
                      </div>
                      <div className="info-card">
                        <dt className="type-micro mb-1 flex items-center gap-1.5 font-bold uppercase text-[#64748B]">
                          <IconUsers className="h-3 w-3" /> Sisa antrean
                        </dt>
                        <dd className="split-number text-2xl text-[#F1F5F9]">{waiting}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex items-center gap-3 lg:flex-col lg:items-end">
                    <Link
                      href={`/queue/${queue.id}`}
                      className="action inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-6 py-3 text-sm font-bold text-[#0A101E]"
                      aria-label={`Ambil nomor antrean ${queue.name}`}
                    >
                      Ambil Nomor <IconChevron className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
