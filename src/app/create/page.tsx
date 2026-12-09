'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useQueueStore } from '@/lib/store';
import { callTime, duration, useNow } from '@/lib/clock';
import Masthead from '@/components/masthead';
import StationClock from '@/components/station-clock';

const SAMPLE_QUEUE = 10;

export default function CreateQueuePage() {
  const router = useRouter();
  const createQueue = useQueueStore((state) => state.createQueue);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [estimatedWait, setEstimatedWait] = useState('8');
  const now = useNow();

  const perPerson = Math.min(120, Math.max(0, Number(estimatedWait) || 0));
  const sampleWait = perPerson * SAMPLE_QUEUE;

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
    <section className="station station--form" aria-labelledby="buka-judul">
      <Masthead links={[{ href: '/', label: 'Papan loket' }]} />

      <div className="station__clock">
        <StationClock
          now={now}
          marks={[{ id: 'contoh', code: '', minutes: sampleWait, label: 'Contoh' }]}
          label={`Contoh: ${SAMPLE_QUEUE} orang menunggu, ${perPerson} menit per orang, sektor merah ${duration(sampleWait)}.`}
        />
      </div>

      <div className="readout">
        <h1 id="buka-judul" className="readout__name">
          Buka loket
        </h1>
        <p className="readout__label">Jika {SAMPLE_QUEUE} orang datang sekarang, yang terakhir dipanggil</p>
        <p className="readout__time num" aria-live="polite">
          {callTime(now, sampleWait)}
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
            <input
              name="location"
              required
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
              value={estimatedWait}
              onChange={(event) => setEstimatedWait(event.target.value)}
            />
          </label>
          <p className="readout__warn">Loket tersimpan di peramban ini. Nomor pertama 001.</p>
          <button type="submit" className="btn btn--ink">
            Buka loket
          </button>
        </form>
      </div>
    </section>
  );
}
