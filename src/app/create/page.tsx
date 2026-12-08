'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useQueueStore } from '@/lib/store';
import { IconPin, IconPlus } from '@/components/icons';

export default function CreateQueuePage() {
  const router = useRouter();
  const createQueue = useQueueStore((state) => state.createQueue);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [estimatedWait, setEstimatedWait] = useState('10');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const id = createQueue({
      name: name.trim(),
      location: location.trim(),
      estimatedWait: Number(estimatedWait),
    });
    router.push(`/manage/${id}`);
  };

  return (
    <section className="space-y-5" aria-labelledby="create-title">
      <div className="flex items-center justify-between gap-3">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Kembali
        </Link>
      </div>

      <div className="rounded-[2rem] border border-orange-400/20 bg-zinc-950 p-5 shadow-[0_25px_70px_rgba(0,0,0,0.35)] sm:p-6">
        <span className="type-micro inline-flex rounded-full border border-orange-400/20 bg-orange-500/10 px-3 py-1 font-semibold uppercase text-orange-200">
          Buat antrean baru
        </span>
        <h2 id="create-title" className="type-hero mt-4 font-black">Tambahkan layanan baru</h2>
        <p className="type-lede mt-2 text-zinc-400">
          Isi nama layanan, lokasi, dan perkiraan waktu per orang. Antrean langsung aktif setelah disimpan.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-2">
            <label htmlFor="queue-name" className="block text-sm font-medium text-zinc-300">
              Nama antrean
            </label>
            <input
              id="queue-name"
              name="name"
              required
              autoComplete="off"
              aria-describedby="queue-name-hint"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="field"
            />
            <p id="queue-name-hint" className="type-meta text-zinc-500">
              Nama loket atau layanan, misalnya Kantor Lurah Kebayoran.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="queue-location" className="flex items-center gap-2 text-sm font-medium text-zinc-300">
              <IconPin className="h-4 w-4 text-orange-300" />
              Lokasi / layanan
            </label>
            <input
              id="queue-location"
              name="location"
              required
              autoComplete="off"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className="field"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="queue-wait" className="block text-sm font-medium text-zinc-300">
              Perkiraan waktu per orang (menit)
            </label>
            <input
              id="queue-wait"
              name="estimatedWait"
              required
              type="number"
              inputMode="numeric"
              min="1"
              max="120"
              value={estimatedWait}
              onChange={(event) => setEstimatedWait(event.target.value)}
              className="field"
            />
          </div>

          <button
            type="submit"
            className="action inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-orange-500 px-5 py-3.5 font-semibold text-black hover:bg-orange-400"
          >
            <IconPlus className="h-4 w-4" />
            Simpan antrean
          </button>
        </form>
      </div>
    </section>
  );
}
