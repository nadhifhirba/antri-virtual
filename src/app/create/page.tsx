'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQueueStore } from '@/lib/store';
import { duration } from '@/lib/clock';
import Dial from '@/components/dial';

const SAMPLE_QUEUE = 10;

export default function CreateQueuePage() {
  const router = useRouter();
  const createQueue = useQueueStore((state) => state.createQueue);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [estimatedWait, setEstimatedWait] = useState('10');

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
    <>
      <section className="band" aria-labelledby="create-title">
        <div className="shell grid12 hero hero--form">
          <div className="hero__text">
            <div>
              <p className="band__back">
                <Link href="/" className="link link--onred">
                  Kembali ke papan
                </Link>
              </p>
              <h1 id="create-title" className="band__title">
                Buat antrean
              </h1>
              <p className="band__line">
                Nomor pertama tercatat sebagai 001. Halaman petugas terbuka setelah disimpan.
              </p>
            </div>

            <div className="stub" aria-live="polite">
              <p className="stub__label">Pratinjau nomor</p>
              <p className="stub__number num">001</p>
              <p className="stub__name">{name.trim() || 'Nama loket'}</p>
              <p className="stub__place">{location.trim() || 'Alamat loket'}</p>
            </div>
          </div>

          <div className="hero__dial">
            <Dial
              minutes={sampleWait}
              label={`Contoh: ${SAMPLE_QUEUE} nomor menunggu, ${duration(sampleWait)} per ${perPerson} menit`}
            />
            <p className="hero__readout num">{duration(sampleWait)}</p>
            <p className="hero__note">Contoh {SAMPLE_QUEUE} nomor menunggu</p>
          </div>
        </div>
      </section>

      <section className="sheet" aria-label="Data loket">
        <div className="shell">
          <form onSubmit={handleSubmit} className="form">
            <div className="field-group">
              <label htmlFor="queue-name" className="field-label">
                Nama loket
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
              <p id="queue-name-hint" className="field-hint">
                Contoh: Kantor Lurah Kebayoran.
              </p>
            </div>

            <div className="field-group">
              <label htmlFor="queue-location" className="field-label">
                Alamat
              </label>
              <input
                id="queue-location"
                name="location"
                required
                autoComplete="off"
                placeholder="Jalan, kecamatan, kota"
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                className="field"
              />
            </div>

            <div className="field-group">
              <label htmlFor="queue-wait" className="field-label">
                Menit per orang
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
              <p className="field-hint">Waktu melayani satu orang, 1 sampai 120 menit. Jarum jam ikut berubah.</p>
            </div>

            <div className="form__submit">
              <button type="submit" className="button button--red">
                Simpan antrean
              </button>
              <p className="field-hint">Tersimpan di peramban ini, belum dikirim ke server.</p>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
