import { useEffect, useState } from 'react';

export const pad = (value: number) => String(value).padStart(3, '0');

export function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} mnt`;
  if (rest === 0) return `${hours} jam`;
  return `${hours} jam ${rest} mnt`;
}

export function useNow() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 20000);
    return () => window.clearInterval(id);
  }, []);

  return now;
}

export function callTime(now: Date | null, minutes: number) {
  if (!now) return '--:--';
  const at = new Date(now.getTime() + minutes * 60000);
  return `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
}
