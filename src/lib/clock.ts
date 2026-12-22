import { createContext, useContext, useEffect, useState } from 'react';

export const NowContext = createContext<number | null>(null);

export const pad = (value: number) => String(value).padStart(3, '0');

export function waitMinutes(value: number, now?: Date | null) {
  if (!now) return Math.ceil(value);
  const start = Math.floor(now.getTime() / 60000);
  return Math.max(0, Math.floor((now.getTime() + value * 60000) / 60000) - start);
}

export function duration(value: number, now?: Date | null) {
  const minutes = waitMinutes(value, now);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest}\u00a0menit`;
  if (rest === 0) return `${hours}\u00a0jam`;
  return `${hours}\u00a0jam ${rest}\u00a0menit`;
}

export function useOnline() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const sync = () => setOnline(window.navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);

  return online;
}

export function useNow(intervalMs = 1000) {
  const at = useContext(NowContext);
  const [now, setNow] = useState<Date | null>(() => (at === null ? null : new Date(at)));

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

export function wib(at: Date) {
  const shifted = new Date(at.getTime() + WIB_OFFSET_MS);
  return {
    hours: shifted.getUTCHours(),
    minutes: shifted.getUTCMinutes(),
    seconds: shifted.getUTCSeconds(),
  };
}

const hhmm = (at: Date) => {
  const { hours, minutes } = wib(at);
  return `${String(hours).padStart(2, '0')}.${String(minutes).padStart(2, '0')}`;
};

export function callTime(now: Date | null, minutes: number) {
  if (!now) return '--.--';
  return hhmm(new Date(now.getTime() + minutes * 60000));
}

export function clockTime(now: Date | null) {
  return now ? hhmm(now) : '--.--';
}

export function dateLine(now: Date | null) {
  if (!now) return '';
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(now);
}
