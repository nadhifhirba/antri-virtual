'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import Wedge from '@/components/wedge';
import { wib } from '@/lib/clock';

export type ClockMark = {
  id: string;
  code: string;
  minutes: number;
  label: string;
};

type StationClockProps = {
  now: Date | null;
  marks: ClockMark[];
  selectedId?: string;
  onSelect?: (id: string) => void;
  label: string;
  depart?: number;
};

const CENTER = 500;
const SECTOR_R = 165;
const SECTOR_C = 2 * Math.PI * SECTOR_R;
const TICKS = Array.from({ length: 60 }, (_, i) => i);
const RING = 0.93;
const CHIP_GAP = 8;
const NUDGE = 16;

function dayMinutes(now: Date) {
  const { hours, minutes, seconds } = wib(now);
  return hours * 60 + minutes + seconds / 60;
}

function placeMarks(now: Date, marks: ClockMark[], size: number) {
  const start = dayMinutes(now);
  const radius = Math.max(1, size / 2);
  const chip = 52;
  const step = (chip + CHIP_GAP) / radius;
  const crowdedDeg = (((chip + CHIP_GAP) / (radius * RING)) * 180) / Math.PI;
  const placed = marks
    .map((mark) => ({ ...mark, angle: ((start + mark.minutes) % 720) * 0.5 }))
    .sort((a, b) => a.angle - b.angle);
  const levels: number[][] = [];
  const done: { x: number; y: number }[] = [];
  return placed.map((mark) => {
    const near = (angle: number) => {
      const apart = Math.abs(angle - mark.angle) % 360;
      return Math.min(apart, 360 - apart) < crowdedDeg;
    };
    let level = levels.findIndex((angles) => !angles.some(near));
    if (level === -1) {
      levels.push([]);
      level = levels.length - 1;
    }
    levels[level].push(mark.angle);
    let r = RING + (level % 2 === 0 ? level / 2 : -(level + 1) / 2) * step;
    const rad = (mark.angle * Math.PI) / 180;
    const at = (ring: number) => ({ x: Math.sin(rad) * ring * radius, y: -Math.cos(rad) * ring * radius });
    const clear = (ring: number) => {
      const p = at(ring);
      return done.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= chip + CHIP_GAP);
    };
    for (let push = 0; push < NUDGE && !clear(r); push += 2) r += 2 / radius;
    done.push(at(r));
    return { ...mark, x: 50 + Math.sin(rad) * r * 50, y: 50 - Math.cos(rad) * r * 50 };
  });
}

export function ClockLegend({ children }: { children: ReactNode }) {
  return (
    <p className="station__legend">
      <Wedge size={44} />
      <span>{children}</span>
    </p>
  );
}

export default function StationClock({ now, marks, selectedId, onSelect, label, depart }: StationClockProps) {
  const [sweepDelay, setSweepDelay] = useState<string | null>(null);
  const [size, setSize] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect.width));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const at = new Date();
    setSweepDelay(`-${at.getSeconds() + at.getMilliseconds() / 1000}s`);
  }, []);

  const selected = marks.find((mark) => mark.id === selectedId) ?? marks[0];
  const minutesNow = now ? dayMinutes(now) : 0;
  const sectorLength = selected ? Math.min(1, selected.minutes / 720) * SECTOR_C : 0;

  const style = {
    '--hour': `${minutesNow * 0.5}deg`,
    '--minute': `${Math.floor(minutesNow) * 6}deg`,
    '--sector-start': `${(minutesNow % 720) * 0.5 - 90}deg`,
    '--sector-length': `${sectorLength}px`,
    '--sweep-delay': sweepDelay ?? '0s',
  } as CSSProperties;

  return (
    <div ref={boxRef} className={now ? 'clock is-live' : 'clock'} style={style}>
      <svg viewBox="0 0 1000 1000" role="img" aria-label={label} className="clock__svg">
        <circle className="clock__face" cx={CENTER} cy={CENTER} r="492" />
        <circle
          key={selected?.id ?? 'none'}
          className="clock__sector"
          cx={CENTER}
          cy={CENTER}
          r={SECTOR_R}
          strokeWidth={SECTOR_R * 2}
        />
        <g aria-hidden="true">
          {TICKS.map((i) => {
            const hour = i % 5 === 0;
            return (
              <polygon
                key={i}
                className="clock__tick"
                points={
                  hour
                    ? `${CENTER - 20},36 ${CENTER + 20},36 ${CENTER + 7},150 ${CENTER - 7},150`
                    : `${CENTER - 6},36 ${CENTER + 6},36 ${CENTER + 2},80 ${CENTER - 2},80`
                }
                transform={`rotate(${i * 6} ${CENTER} ${CENTER})`}
              />
            );
          })}
        </g>
        <g className="clock__hand clock__hand--hour" aria-hidden="true">
          <line x1="500" y1="610" x2="500" y2="250" strokeWidth="36" />
        </g>
        <g className="clock__hand clock__hand--minute" aria-hidden="true">
          <line x1="500" y1="630" x2="500" y2="90" strokeWidth="22" />
        </g>
        <g className="clock__hand clock__hand--second" aria-hidden="true">
          <line className="clock__second-edge" x1="500" y1="700" x2="500" y2="110" strokeWidth="14" />
          <line className="clock__second-core" x1="500" y1="700" x2="500" y2="110" strokeWidth="6" />
        </g>
        {now && depart !== undefined ? (
          <polygon
            className="clock__depart"
            points="468,20 532,20 500,92"
            transform={`rotate(${((minutesNow + depart) % 720) * 0.5} ${CENTER} ${CENTER})`}
            aria-hidden="true"
          />
        ) : null}
        <circle className="clock__hub" cx={CENTER} cy={CENTER} r="12" aria-hidden="true" />
      </svg>

      {now && onSelect && size > 0 ? (
        <div className="clock__marks" role="group" aria-label="Pilih loket langsung di jam">
          {placeMarks(now, marks, size).map((mark) => (
            <button
              key={mark.id}
              type="button"
              className="mark"
              style={{ left: `${mark.x}%`, top: `${mark.y}%` }}
              aria-pressed={mark.id === selected?.id}
              aria-label={mark.label}
              onClick={() => onSelect(mark.id)}
            >
              {mark.code}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
