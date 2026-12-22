'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { minutesUntil, useQueueStore, waitingCount, type Queue } from '@/lib/store';
import { callTime, duration, pad, useNow } from '@/lib/clock';
import Masthead from '@/components/masthead';
import StationClock, { ClockLegend } from '@/components/station-clock';
import Time from '@/components/time';
import Flap from '@/components/flap';

const waitingOf = waitingCount;
const codeOf = (index: number) => String.fromCharCode(65 + index);

const LINKS = [{ href: '/create', label: 'Tambah antrean' }];

export default function BoardPage() {
  const queues = useQueueStore((state) => state.queues);
  const open = queues.filter((queue) => queue.isActive);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Record<string, number>>({});
  const now = useNow();

  useEffect(() => {
    const read = () => {
      const found: Record<string, number> = {};
      for (const queue of queues) {
        const stored = Number(window.localStorage.getItem(`antri-ticket-${queue.id}`));
        if (stored > 0) found[queue.id] = stored;
      }
      setTickets(found);
    };
    read();
    window.addEventListener('storage', read);
    window.addEventListener('pageshow', read);
    return () => {
      window.removeEventListener('storage', read);
      window.removeEventListener('pageshow', read);
    };
  }, [queues]);

  const etaOf = (queue: Queue) => {
    const held = tickets[queue.id];
    return minutesUntil(queue, held && held > queue.currentNumber ? held : queue.lastNumber + 1, now);
  };
  const selected = open.find((queue) => queue.id === pickedId) ?? open[0];

  const pick = (id: string, fromBoard = false) => {
    setPickedId(id);
    if (!fromBoard) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById('jam')?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  };

  if (!selected) {
    return (
      <section className="station station--empty">
        <Masthead links={LINKS} />
        <div className="readout">
          <h1 className="readout__name">Semua antrean tutup.</h1>
          <p className="readout__line">Tambah satu antrean untuk mulai membagikan nomor.</p>
          <Link href="/create" className="btn btn--ink">
            Tambah antrean
          </Link>
        </div>
      </section>
    );
  }

  const selectedIndex = open.findIndex((queue) => queue.id === selected.id);
  const eta = etaOf(selected);
  const marks = open.map((queue, index) => ({
    id: queue.id,
    code: codeOf(index),
    minutes: etaOf(queue),
    label: `${codeOf(index)}, pukul ${callTime(now, etaOf(queue))}, ${queue.name}${tickets[queue.id] ? `, nomor kamu ${pad(tickets[queue.id])}` : ''}`,
  }));
  const example = marks.find((mark) => mark.id !== selected.id) ?? marks[0];
  const nextNumber = pad(selected.lastNumber + 1);
  const mine = tickets[selected.id];
  const mineEta = eta;
  const mineCalled = Boolean(mine && mine <= selected.currentNumber);
  const servingNow = pad(selected.currentNumber);
  const stubNumber = mine ? pad(mine) : nextNumber;

  return (
    <>
      <section className="station" id="jam" aria-labelledby="loket-terpilih">
        <Masthead links={LINKS} />

        <div className="station__clock">
          <StationClock
            now={now}
            marks={marks}
            selectedId={selected.id}
            onSelect={(id) => pick(id)}
            label={`Jam stasiun. Sektor merah muda: ${duration(eta, now)} dari sekarang sampai ${
              mine ? `nomor kamu ${pad(mine)}` : 'nomor berikutnya'
            } di ${selected.name} dipanggil.`}
          />
          <p className="station__key">
            Tiap huruf di tepi jam adalah satu antrean, diletakkan di pukul gilirannya. Contoh:{' '}
            <span className="num">
              {example.code} dipanggil <Time value={callTime(now, example.minutes)} />
            </span>
            . Tekan hurufnya untuk memilih.
          </p>
        </div>

        <div className="chips" role="group" aria-label="Pilih antrean">
          {[...marks].sort((a, b) => a.minutes - b.minutes).map((mark) => (
            <button
              key={mark.id}
              type="button"
              className="chip"
              aria-pressed={mark.id === selected.id}
              aria-label={mark.label}
              onClick={() => pick(mark.id)}
            >
              <span className="chip__code">{mark.code}</span>
              <span className="chip__time num" aria-hidden="true">
                <Time value={callTime(now, mark.minutes)} />
              </span>
            </button>
          ))}
        </div>

        <div className="readout">
          <h1 id="loket-terpilih" className="readout__name">
            <span className="tag">{codeOf(selectedIndex)}</span> {selected.name}
          </h1>
          <ClockLegend>
            Merah muda di jam: {duration(eta, now)} menunggu sampai {mine ? `nomor kamu ${pad(mine)}` : 'giliranmu'} dipanggil.
          </ClockLegend>
          {mine ? (
            <>
              <p className="readout__label">Nomor kamu</p>
              <p className="readout__time num">{pad(mine)}</p>
              <p className="readout__line">
                {mineCalled ? (
                  'Nomor kamu sudah dipanggil. Menuju loket sekarang.'
                ) : (
                  <>
                    Dipanggil sekitar pukul&nbsp;
                    <span className="num">
                      <Time value={callTime(now, mineEta)} />
                    </span>
                    , {duration(mineEta, now)} lagi.
                  </>
                )}{' '}
                Sedang dilayani&nbsp;<span className="num">{pad(selected.currentNumber)}</span>.
              </p>
              <Link href={`/queue/${selected.id}`} className="btn btn--ink">
                Lihat tiket&nbsp;{pad(mine)}
              </Link>
            </>
          ) : (
            <>
              <p className="readout__label">Giliranmu sekitar pukul</p>
              <p className="readout__time num" aria-live="polite">
                <Time value={callTime(now, eta)} />
              </p>
              <p className="readout__line">
                {waitingOf(selected) === 0 ? (
                  'Tidak ada yang menunggu. '
                ) : (
                  <>
                    {waitingOf(selected)}&nbsp;orang di&nbsp;depan, {duration(eta, now)}.{' '}
                  </>
                )}
                Sedang dilayani&nbsp;<span className="num">{pad(selected.currentNumber)}</span>.
              </p>
              <Link
                href={`/queue/${selected.id}?ambil=1`}
                className="btn btn--ink"
                aria-label={`Ambil nomor ${nextNumber} di ${selected.name}`}
              >
                Ambil nomor&nbsp;{nextNumber}
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="board" aria-labelledby="papan-judul">
        <div className="board__hero">
          <div className="board__frame">
            <img
              className="board__art"
              src="/hero-1600.webp"
              srcSet="/hero-800.webp 800w, /hero-1600.webp 1600w"
              sizes="(min-width: 960px) 1000px, 100vw"
              width={1600}
              height={900}
              loading="eager"
              decoding="async"
              alt={`Dua jam stasiun merah tergantung di rangka peron. Papan angka di jam kiri menunjukkan nomor ${servingNow} yang sedang dilayani di ${selected.name}, dan tiket di bawahnya bernomor ${stubNumber}.`}
            />
            <Flap value={servingNow} />
            <span key={stubNumber} className="stub num" aria-hidden="true">
              {stubNumber}
            </span>
          </div>
          <div className="board__title">
            <h2 id="papan-judul">{open.length} antrean buka. Pilih satu untuk melihat jamnya.</h2>
            <p className="board__help">Pukul di tiap baris adalah perkiraan giliranmu kalau ambil nomor sekarang. Antrean tercepat ada di atas.</p>
          </div>
        </div>
        <ol className="board__rows">
          {[...open].sort((a, b) => etaOf(a) - etaOf(b)).concat(queues.filter((queue) => !queue.isActive)).map((queue) => {
            if (!queue.isActive) {
              return (
                <li key={queue.id}>
                  <div className="row row--closed">
                    <span className="row__code tag tag--off" aria-hidden="true">
                      &ndash;
                    </span>
                    <span className="row__name">{queue.name}</span>
                    <span className="row__place">{queue.location}</span>
                    <span className="row__wait">
                      <span className="row__unit">Tutup. Buka lagi besok pukul 08.00</span>
                    </span>
                  </div>
                </li>
              );
            }
            const index = open.findIndex((item) => item.id === queue.id);
            const queueEta = etaOf(queue);
            const active = queue.id === selected.id;
            return (
              <li key={queue.id}>
                <button
                  type="button"
                  className="row"
                  aria-pressed={active}
                  onClick={() => pick(queue.id, true)}
                >
                  <span className="row__code tag">{codeOf(index)}</span>
                  <span className="row__name">{queue.name}</span>
                  <span className="row__place">{queue.location}</span>
                  <span className="row__wait num">
                    <span className="row__time">
                      <Time value={callTime(now, queueEta)} />
                    </span>
                    <span className="row__unit">{duration(queueEta, now)}</span>
                    <span
                      className={tickets[queue.id] ? 'row__state row__state--note' : 'row__state'}
                      aria-hidden={tickets[queue.id] ? undefined : true}
                    >
                      {tickets[queue.id] ? `Nomor kamu ${pad(tickets[queue.id])}` : active ? 'Dipilih' : 'Pilih'}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="board__note">
          Petugas loket?{' '}
          <Link href={`/manage/${selected.id}`} className="link">
            Kelola antrean {codeOf(selectedIndex)}
          </Link>
        </p>
      </section>
    </>
  );
}
