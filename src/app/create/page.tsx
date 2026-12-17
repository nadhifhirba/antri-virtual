'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useQueueStore } from '@/lib/store';
import { callTime, duration, useNow } from '@/lib/clock';
import Masthead from '@/components/masthead';
import StationClock, { ClockLegend } from '@/components/station-clock';
import Time from '@/components/time';

const SAMPLE_QUEUE = 10;

function minutesError(raw: string) {
  const text = raw.trim();
  if (text === '') return 'Isi angka, misalnya 8.';
  const value = Number(text);
  if (!Number.isFinite(value)) return 'Angka saja, tanpa huruf.';
  if (!Number.isInteger(value)) return 'Bilangan bulat saja.';
  if (value === 0) return 'Isi 1 sampai 120.';
  if (value < 0) return 'Tidak boleh negatif.';
  if (value > 120) return 'Paling lama 120 menit.';
  return '';
}

export default function CreateQueuePage() {
  const router = useRouter();
  const createQueue = useQueueStore((state) => state.createQueue);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [estimatedWait, setEstimatedWait] = useState('8');
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [lastGood, setLastGood] = useState(8);
  const [announce, setAnnounce] = useState('');
  const now = useNow();

  const touch = (field: string) => setTouched((state) => ({ ...state, [field]: true }));
  const nameError = name.trim() === '' ? 'Isi nama antrean, misalnya Kelurahan Kebayoran Lama.' : '';
  const locationError = location.trim() === '' ? 'Isi alamat supaya pengunjung tahu ke mana.' : '';
  const waitError = minutesError(estimatedWait);
  const blocker = nameError || locationError || waitError;
  const invalidFields = [
    nameError ? 'nama antrean' : '',
    locationError ? 'alamat' : '',
    waitError ? 'menit per orang' : '',
  ].filter(Boolean);
  const summary =
    invalidFields.length === 0
      ? 'Siap disimpan.'
      : `Belum bisa disimpan. Periksa ${
          invalidFields.length === 1
            ? invalidFields[0]
            : `${invalidFields.slice(0, -1).join(', ')} dan ${invalidFields[invalidFields.length - 1]}`
        }.`;

  const typed = Number(estimatedWait);
  const started = Object.values(touched).some(Boolean) || name !== '' || location !== '' || estimatedWait !== '8';
  const perPerson = waitError ? lastGood : typed;
  const sampleWait = perPerson * SAMPLE_QUEUE;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (blocker) {
      setTouched({ name: true, location: true });
      setAnnounce((said) => (said === summary ? `${summary}\u00a0` : summary));
      const first = nameError ? 'name' : locationError ? 'location' : 'estimatedWait';
      event.currentTarget.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    const id = createQueue({
      name: name.trim(),
      location: location.trim(),
      estimatedWait: typed,
    });
    router.push(`/manage/${id}?baru=1`);
  };

  return (
    <section className="station station--form" aria-labelledby="buka-judul">
      <Masthead links={[{ href: '/', label: 'Papan antrean' }]} />

      <div className="station__clock" data-stale={waitError ? 'true' : undefined}>
        <StationClock
          now={now}
          marks={[{ id: 'contoh', code: '', minutes: sampleWait, label: 'Contoh' }]}
          label={`Contoh: ${SAMPLE_QUEUE} orang menunggu, ${perPerson} menit per orang, sektor muda ${duration(sampleWait)}.`}
        />
      </div>


      <div className="readout">
        <h1 id="buka-judul" className="readout__name">
          Tambah antrean
        </h1>
        <div className="readout__sample">
          <ClockLegend>Sektor merah muda di jam: lama {SAMPLE_QUEUE}&nbsp;orang menunggu sampai yang terakhir dipanggil.</ClockLegend>
          <p className="readout__label">
            Jika {SAMPLE_QUEUE}&nbsp;orang datang sekarang, yang terakhir dipanggil pukul
          </p>
          <p className="readout__time num" aria-live="polite" data-stale={waitError ? 'true' : undefined}>
            <Time value={callTime(now, sampleWait)} />
          </p>
          {waitError ? <p className="readout__line readout__stale">Jam ini menunggu menit per orang yang benar.</p> : null}
        </div>

        <form onSubmit={handleSubmit} className="form" noValidate>
          <div className="field">
            <label className="field__label" htmlFor="f-name">
              Nama antrean
            </label>
            <input
              id="f-name"
              name="name"
              autoComplete="off"
              placeholder="Contoh: Kantor Kelurahan Kebayoran Lama"
              aria-invalid={touched.name && Boolean(nameError)}
              aria-describedby={touched.name && nameError ? 'e-name' : undefined}
              value={name}
              onChange={(event) => setName(event.target.value)}
              onBlur={() => touch('name')}
            />
            {touched.name && nameError ? (
              <p id="e-name" className="field__error" role="alert">
                {nameError}
              </p>
            ) : null}
          </div>
          <div className="field">
            <label className="field__label" htmlFor="f-loc">
              Alamat
            </label>
            <textarea
              id="f-loc"
              name="location"
              rows={2}
              autoComplete="off"
              placeholder="Contoh: Jl. Raya Kebayoran Lama 17, Jakarta Selatan"
              aria-invalid={touched.location && Boolean(locationError)}
              aria-describedby={touched.location && locationError ? 'e-loc' : undefined}
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              onBlur={() => touch('location')}
            />
            {touched.location && locationError ? (
              <p id="e-loc" className="field__error" role="alert">
                {locationError}
              </p>
            ) : null}
          </div>
          <div className="field field--short">
            <label className="field__label" htmlFor="f-wait">
              Menit per orang
            </label>
            <div className="field__unit">
              <input
                id="f-wait"
                name="estimatedWait"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                aria-invalid={Boolean(waitError)}
                aria-describedby={waitError ? 'e-wait h-wait' : 'h-wait'}
                value={estimatedWait}
                onChange={(event) => {
                  setEstimatedWait(event.target.value);
                  if (!minutesError(event.target.value)) setLastGood(Number(event.target.value));
                }}
              />
              <span aria-hidden="true">menit</span>
              {waitError ? (
                <span id="e-wait" className="field__aside" role="alert">
                  {waitError}
                </span>
              ) : null}
            </div>
            <p id="h-wait" className="field__hint">
              {waitError ? 'Rata-rata lama satu orang dilayani.' : <>Rata-rata lama satu orang dilayani, 1 sampai 120&nbsp;menit.</>}
            </p>
          </div>
          {started && blocker ? (
            <p id="why-off" className="field__hint form__summary">
              {summary}
            </p>
          ) : null}
          <p className="sr-only" role="alert" aria-live="assertive">
            {announce}
          </p>
          <button type="submit" className="btn btn--ink" aria-describedby={started && blocker ? 'why-off' : undefined}>
            Simpan antrean
          </button>
          <Link href="/" className="btn btn--quiet form__cancel">
            Batal
          </Link>
        </form>
      </div>
    </section>
  );
}
