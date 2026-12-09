'use client';

import { useEffect, useState, type CSSProperties } from 'react';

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
};

const CENTER = 500;
const SECTOR_R = 165;
const SECTOR_C = 2 * Math.PI * SECTOR_R;
const TICKS = Array.from({ length: 60 }, (_, i) => i);
const LEVELS = [0.5, 0.76, 0.28];
const CROWDED_DEG = 18;

function dayMinutes(now: Date) {
  return now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
}

function placeMarks(now: Date, marks: ClockMark[]) {
  const start = dayMinutes(now);
  const placed = marks
    .map((mark) => ({ ...mark, angle: ((start + mark.minutes) % 720) * 0.5 }))
    .sort((a, b) => a.angle - b.angle);
  let level = 0;
  return placed.map((mark, index) => {
    const prev = placed[index - 1];
    level = prev && mark.angle - prev.angle < CROWDED_DEG ? (level + 1) % LEVELS.length : 0;
    const r = LEVELS[level];
    const rad = (mark.angle * Math.PI) / 180;
    return { ...mark, x: 50 + Math.sin(rad) * r * 50, y: 50 - Math.cos(rad) * r * 50 };
  });
}

export default function StationClock({ now, marks, selectedId, onSelect, label }: StationClockProps) {
  const [sweepDelay, setSweepDelay] = useState<string | null>(null);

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
    <div className={now ? 'clock is-live' : 'clock'} style={style}>
      <svg viewBox="0 0 1000 1000" role="img" aria-label={label} className="clock__svg">
        <circle className="clock__face" cx={CENTER} cy={CENTER} r="492" />
        <circle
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
              <rect
                key={i}
                className="clock__tick"
                x={hour ? CENTER - 14 : CENTER - 5}
                y={36}
                width={hour ? 28 : 10}
                height={hour ? 116 : 40}
                transform={`rotate(${i * 6} ${CENTER} ${CENTER})`}
              />
            );
          })}
        </g>
        <g className="clock__hand clock__hand--hour" aria-hidden="true">
          <polygon points="474,620 526,620 518,230 482,230" />
        </g>
        <g className="clock__hand clock__hand--minute" aria-hidden="true">
          <polygon points="480,640 520,640 513,60 487,60" />
        </g>
        <g className="clock__hand clock__hand--second" aria-hidden="true">
          <rect x="493" y="180" width="14" height="490" />
          <circle cx={CENTER} cy="180" r="46" />
        </g>
        <circle className="clock__hub" cx={CENTER} cy={CENTER} r="12" aria-hidden="true" />
      </svg>

      {now && onSelect ? (
        <div className="clock__marks" role="group" aria-label="Pilih loket langsung di jam">
          {placeMarks(now, marks).map((mark) => (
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
