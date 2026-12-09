'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useQueueStore } from '@/lib/store';
import { callTime, duration, useNow } from '@/lib/clock';
import Masthead from '@/components/masthead';
import StationClock, { ClockLegend } from '@/components/station-clock';
import Time from '@/components/time';

const SAMPLE_QUEUE = 10;

export default function CreateQueuePage() {
  const router = useRouter();
  const createQueue = useQueueStore((state) => state.createQueue);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [estimatedWait, setEstimatedWait] = useState('8');
  const now = useNow();

  const typed = Number(estimatedWait);
  const outOfRange = !Number.isInteger(typed) || typed < 1 || typed > 120;
  const perPerson = Math.min(120, Math.max(0, typed || 0));
  const sampleWait = perPerson * SAMPLE_QUEUE;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (outOfRange) return;
    const id = createQueue({
      name: name.trim(),
      location: location.trim(),
      estimatedWait: typed,
    });
    router.push(`/manage/${id}`);
  };

  return (
    <section className="station station--form" aria-labelledby="buka-judul">
      <Masthead links={[{ href: '/', label: 'Papan loket' }]} />

      <div className="station__clock">
        <StationClock
          now={now}
          marks={[{ id: 'contoh', code: '', minutes: sampleWait, label: 'Contoh' }]}
          label={`Contoh: ${SAMPLE_QUEUE} orang menunggu, ${perPerson} menit per orang, sektor merah ${duration(sampleWait)}.`}
        />
      </div>

      <ClockLegend>Sektor merah: lama {SAMPLE_QUEUE} orang menunggu sampai yang terakhir dipanggil.</ClockLegend>

      <div className="readout">
        <h1 id="buka-judul" className="readout__name">
          Tambah loket
        </h1>
        <p className="readout__label">Jika {SAMPLE_QUEUE} orang datang sekarang, yang terakhir dipanggil pukul</p>
        <p className="readout__time num" aria-live="polite">
          <Time value={callTime(now, sampleWait)} />
        </p>

        <form onSubmit={handleSubmit} className="form">
          <label className="field">
            <span className="field__label">Nama loket</span>
            <input
              name="name"
              required
              autoComplete="off"
              placeholder="Kantor Kelurahan Kebayoran Lama"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">Alamat</span>
            <textarea
              name="location"
              required
              rows={2}
              autoComplete="off"
              placeholder="Jl. Raya Kebayoran Lama 17, Jakarta Selatan"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </label>
          <label className="field field--short">
            <span className="field__label">Menit per orang</span>
            <input
              name="estimatedWait"
              required
              type="number"
              inputMode="numeric"
              min="1"
              max="120"
              aria-invalid={outOfRange}
              value={estimatedWait}
              onChange={(event) => setEstimatedWait(event.target.value)}
            />
          </label>
          <p className={outOfRange ? 'field__hint field__hint--error' : 'field__hint'} role={outOfRange ? 'alert' : undefined}>
            {outOfRange ? 'Isi bilangan bulat antara 1 dan 120 menit.' : 'Rata-rata lama satu orang dilayani, 1 sampai 120 menit.'}
          </p>
          <button type="submit" className="btn btn--ink">
            Simpan loket
          </button>
        </form>
      </div>
    </section>
  );
}
