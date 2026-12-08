'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQueueStore } from '@/lib/store';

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
    <div className="shell">
      <div className="page-head">
        <p className="page-head__back">
          <Link href="/" className="link">
            Kembali ke papan antrean
          </Link>
        </p>
      </div>

      <section className="form-page" aria-labelledby="create-title">
        <h1 id="create-title" className="page-head__title form-page__title">
          Buat antrean
        </h1>

        <div className="form-panel">
          <form onSubmit={handleSubmit}>
            <div className="field-group">
              <label htmlFor="queue-name" className="field-label">
                Nama loket
              </label>
              <span className="field-frame">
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
              </span>
              <p id="queue-name-hint" className="field-hint">
                Contoh: Kantor Lurah Kebayoran.
              </p>
            </div>

            <div className="field-group">
              <label htmlFor="queue-location" className="field-label">
                Alamat
              </label>
              <span className="field-frame">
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
              </span>
            </div>

            <div className="field-group">
              <label htmlFor="queue-wait" className="field-label">
                Menit per orang
              </label>
              <span className="field-frame">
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
              </span>
              <p className="field-hint">Perkiraan waktu melayani satu orang, 1 sampai 120 menit.</p>
            </div>

            <button type="submit" className="button">
              Simpan antrean
            </button>
            <p className="form-note">Tersimpan di peramban ini, belum dikirim ke server.</p>
          </form>
        </div>

        <div className="form-page__intro">
          <p className="lede">
            Isi nama loket, alamat, dan menit per orang. Nomor pertama tercatat sebagai 001 dan
            halaman petugas langsung terbuka setelah disimpan.
          </p>
          <p className="form-note">Bisa diubah lagi nanti lewat halaman petugas.</p>
        </div>
      </section>
    </div>
  );
}
