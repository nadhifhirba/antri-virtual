import { useEffect, useState } from 'react';

export const pad = (value: number) => String(value).padStart(3, '0');

export function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} mnt`;
  if (rest === 0) return `${hours} jam`;
  return `${hours} jam ${rest} mnt`;
}

export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  return now;
}

const hhmm = (at: Date) =>
  `${String(at.getHours()).padStart(2, '0')}.${String(at.getMinutes()).padStart(2, '0')}`;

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
  }).format(now);
}
