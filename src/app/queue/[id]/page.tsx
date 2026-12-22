'use client';

import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { getQueuePosition, minutesUntil, useQueueStore, waitingCount } from '@/lib/store';
import { callTime, duration, pad, useNow } from '@/lib/clock';
import Masthead from '@/components/masthead';
import NextBoard from '@/components/next-board';
import StationClock, { ClockLegend } from '@/components/station-clock';
import Time from '@/components/time';

const TRIPS = [0, 10, 20, 30, 45];

export default function QueuePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const search = useSearchParams();
  const wantsNumber = search?.get('ambil') === '1';
  const queueId = params?.id;
  const queue = useQueueStore((state) => state.queues.find((item) => item.id === queueId));
  const takeNumber = useQueueStore((state) => state.takeNumber);
  const restoreTicket = useQueueStore((state) => state.restoreTicket);
  const releaseTicket = useQueueStore((state) => state.releaseTicket);
  const [ticketNumber, setTicketNumber] = useState<number | null>(null);
  const [released, setReleased] = useState(false);
  const [stamped, setStamped] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [travel, setTravel] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buzzedRef = useRef(false);
  const now = useNow();

  useEffect(() => {
    if (!queueId) return;
    const stored = window.localStorage.getItem(`antri-ticket-${queueId}`);
    const ticket = stored ? Number(stored) : null;
    setTicketNumber(ticket);
    if (ticket) restoreTicket(queueId, ticket);
    const trip = window.localStorage.getItem(`antri-jalan-${queueId}`);
    setTravel(trip === null ? null : Number(trip));
    if (!wantsNumber) return;
    router.replace(`/queue/${queueId}`, { scroll: false });
    if (ticket) return;
    const take = () => {
      if (window.localStorage.getItem(`antri-ticket-${queueId}`)) return;
      const issued = takeNumber(queueId);
      if (issued === null) return;
      window.localStorage.setItem(`antri-ticket-${queueId}`, String(issued));
      setTicketNumber(issued);
      setStamped(true);
    };
    if (useQueueStore.persist.hasHydrated()) {
      take();
      return;
    }
    return useQueueStore.persist.onFinishHydration(take);
  }, [queueId, restoreTicket, wantsNumber, router, takeNumber]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (confirmOpen && !dialog.open) dialog.showModal();
    if (!confirmOpen && dialog.open) dialog.close();
  }, [confirmOpen]);

  const handleTakeNumber = () => {
    if (!queue) return;
    const issued = takeNumber(queue.id);
    if (issued === null) return;
    window.localStorage.setItem(`antri-ticket-${queue.id}`, String(issued));
    setTicketNumber(issued);
    setReleased(false);
    setStamped(true);
  };

  const chooseTravel = (minutes: number) => {
    if (!queue) return;
    window.localStorage.setItem(`antri-jalan-${queue.id}`, String(minutes));
    buzzedRef.current = false;
    setTravel(minutes);
  };

  const handleRelease = () => {
    if (!queue) return;
    if (ticketNumber) releaseTicket(queue.id, ticketNumber);
    window.localStorage.removeItem(`antri-ticket-${queue.id}`);
    window.localStorage.removeItem(`antri-jalan-${queue.id}`);
    setTravel(null);
    setTicketNumber(null);
    setReleased(true);
    setStamped(false);
    setConfirmOpen(false);
  };

  const tripEta = queue && ticketNumber ? minutesUntil(queue, ticketNumber, now) : null;
  const mustLeave = Boolean(
    queue &&
      ticketNumber &&
      ticketNumber > queue.currentNumber &&
      travel &&
      tripEta !== null &&
      tripEta <= travel,
  );

  useEffect(() => {
    if (!mustLeave) {
      buzzedRef.current = false;
      return;
    }
    const before = document.title;
    document.title = 'Berangkat sekarang \u00b7 Peron';
    if (!buzzedRef.current) {
      buzzedRef.current = true;
      window.navigator.vibrate?.([200, 120, 200]);
    }
    return () => {
      document.title = before;
    };
  }, [mustLeave]);

  const links = [{ href: '/', label: 'Papan antrean' }];

  if (!queue) {
    return (
      <section className="station station--empty">
        <Masthead links={links} />
        <div className="readout">
          <h1 className="readout__name">Antrean tidak ditemukan.</h1>
          <p className="readout__line">Tautan ini tidak cocok dengan antrean mana pun.</p>
          <Link href="/" className="btn btn--ink">
            Kembali ke papan
          </Link>
        </div>
      </section>
    );
  }

  const waiting = waitingCount(queue);
  const queueEta = minutesUntil(queue, queue.lastNumber + 1, now);
  const position = ticketNumber ? getQueuePosition(queue, ticketNumber) : 0;
  const ahead = Math.max(0, position - 1);
  const ticketEta = ticketNumber ? minutesUntil(queue, ticketNumber, now) : 0;
  const dialMinutes = ticketNumber ? ticketEta : queueEta;
  const called = ticketNumber !== null && ticketNumber <= queue.currentNumber;
  const planning = ticketNumber !== null && !called && now !== null;
  const leaveIn = travel === null ? null : ticketEta - travel;
  const leaveNow = planning && mustLeave;

  const nbsp = (text: string) => text.replace(/ ([^ ]+)$/, '\u00a0$1');
  let status = !queue.isActive
    ? 'Antrean ini tutup. Buka lagi besok pukul 08.00, nomor baru dibagikan saat itu.'
    : waiting === 0
      ? 'Tidak ada yang menunggu. Kalau kamu ambil nomor sekarang, kamu langsung berikutnya.'
      : `${waiting}\u00a0orang menunggu. Kalau kamu ambil nomor sekarang, giliranmu sekitar pukul ${callTime(now, queueEta)}.`;
  if (released) status = 'Antrean dibatalkan. Ambil nomor baru kapan saja.';
  if (ticketNumber) {
    if (called) status = 'Nomor kamu sudah dipanggil. Menuju loket sekarang.';
    else if (position === 1) status = 'Kamu berikutnya. Berangkat sekarang.';
    else if (position === 2) status = 'Hampir giliranmu: satu orang di depanmu. Mulai berangkat.';
    else status = `${ahead}\u00a0orang di\u00a0depanmu, ${duration(ticketEta, now)}.`;
  }
  status = nbsp(status);

  return (
    <>
      <section className="station" aria-labelledby="nama-loket">
        <Masthead links={links} />

        <div className="station__clock">
          <StationClock
            now={now}
            marks={[{ id: queue.id, code: '', minutes: dialMinutes, label: queue.name }]}
            depart={planning && travel ? Math.max(0, leaveIn ?? 0) : undefined}
            label={`Jam stasiun. Sektor merah muda: ${duration(dialMinutes, now)} dari sekarang sampai ${
              ticketNumber ? 'nomor kamu' : 'nomor baru'
            } dipanggil.${planning && travel && leaveIn !== null ? ` Segitiga di tepi jam: berangkat ${leaveNow ? 'sekarang' : callTime(now, Math.max(0, leaveIn))}.` : ''}`}
          />
        </div>


        <div className="readout">
          <h1 id="nama-loket" className="readout__name">
            {queue.name}
          </h1>
          <ClockLegend>
            Sektor merah muda di jam: waktu tunggu sampai {ticketNumber ? 'nomor kamu' : 'nomor baru'} dipanggil.
          </ClockLegend>
          <p className="readout__label">{ticketNumber ? 'Nomor kamu' : 'Ambil nomor'}</p>
          <p
            className={[
              'readout__time num',
              ticketNumber ? 'readout__time--mine' : 'readout__time--pending',
              stamped ? 'is-stamped' : '',
            ].join(' ')}
          >
            {ticketNumber ? pad(ticketNumber) : pad(queue.lastNumber + 1)}
          </p>
          {ticketNumber ? null : (
            <p className="readout__preview">Pratinjau. Nomor ini jadi milikmu setelah kamu menekan Ambil nomor.</p>
          )}
          <p className="readout__line" aria-live="polite">
            {status}
            {ticketNumber && !called ? (
              <>
                {' '}Dipanggil sekitar pukul&nbsp;<span className="num"><Time value={callTime(now, ticketEta)} /></span>.
              </>
            ) : null}
          </p>

          {planning ? (
            <fieldset className="trip">
              <legend className="trip__label">Berapa menit perjalananmu ke loket?</legend>
              <div className="trip__chips">
                {TRIPS.map((minutes) => (
                  <button
                    key={minutes}
                    type="button"
                    className="chip trip__chip"
                    aria-pressed={travel === minutes}
                    aria-label={minutes === 0 ? 'Sudah di sini' : `${minutes} menit`}
                    onClick={() => chooseTravel(minutes)}
                  >
                    {minutes === 0 ? 'Sudah di sini' : `${minutes}\u00a0menit`}
                  </button>
                ))}
              </div>
              {travel === null ? (
                <p className="trip__hint">Pilih satu, Peron menghitung kapan kamu harus berangkat.</p>
              ) : travel === 0 ? (
                <p className="trip__hint" aria-live="polite">
                  Tunggu di dekat loket. Layar ini berubah saat nomor kamu dipanggil.
                </p>
              ) : leaveNow ? (
                <p className="trip__go is-now" role="status">
                  <span className="trip__time">Berangkat sekarang</span>
                  <span className="trip__note">
                    Perjalanan {duration(travel)}, nomor kamu dipanggil sekitar pukul&nbsp;
                    <span className="num">{callTime(now, ticketEta)}</span>.
                  </span>
                </p>
              ) : (
                <p className="trip__go" aria-live="polite">
                  <span className="trip__note">Berangkat pukul</span>
                  <span className="trip__time num">
                    <Time value={callTime(now, leaveIn ?? 0)} />
                  </span>
                  <span className="trip__note">
                    {`Segitiga di jam menandai pukul ini, ${duration(leaveIn ?? 0, now)} lagi. Nomor kamu dipanggil sekitar pukul\u00a0`}
                    <span className="num">{callTime(now, ticketEta)}</span>.
                  </span>
                </p>
              )}
            </fieldset>
          ) : null}

          {ticketNumber ? (
            <button type="button" onClick={() => setConfirmOpen(true)} className="btn btn--quiet">
              Batalkan nomor&nbsp;{pad(ticketNumber)}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleTakeNumber}
              className="btn btn--ink"
              disabled={!queue.isActive}
            >
              {queue.isActive ? `Ambil nomor\u00a0${pad(queue.lastNumber + 1)}` : 'Antrean tutup'}
            </button>
          )}
        </div>
      </section>

      <NextBoard queue={queue} now={now} mine={ticketNumber} />

      <dialog
        ref={dialogRef}
        className="dialog"
        aria-labelledby="batal-judul"
        onClose={() => setConfirmOpen(false)}
      >
        <h2 id="batal-judul" className="dialog__title">
          Batalkan nomor?
        </h2>
        <p className="dialog__body">
          Nomor&nbsp;{ticketNumber ? pad(ticketNumber) : ''} dilepas dan tempatmu hilang. Kamu bisa ambil nomor baru, di belakang antrean.
        </p>
        <div className="dialog__actions">
          <button type="button" className="btn btn--line-ink" onClick={() => setConfirmOpen(false)} autoFocus>
            Tetap antre
          </button>
          <button type="button" className="btn btn--signal" onClick={handleRelease}>
            Ya, batalkan
          </button>
        </div>
      </dialog>
    </>
  );
}
