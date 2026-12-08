'use client';

import { useEffect, useState } from 'react';

type DialProps = {
  minutes: number;
  label: string;
};

const NUMERALS = [60, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
const TICKS = Array.from({ length: 60 }, (_, i) => i);

function polar(radius: number, degrees: number) {
  const rad = ((degrees - 90) * Math.PI) / 180;
  return {
    x: 240 + radius * Math.cos(rad),
    y: 240 + radius * Math.sin(rad),
  };
}

export default function Dial({ minutes, label }: DialProps) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;

    const tick = () => setSeconds(new Date().getSeconds());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handAngle = (minutes % 60) * 6;

  return (
    <svg className="dial" viewBox="0 0 480 480" role="img" aria-label={label}>
      <circle className="dial__rim" cx="240" cy="240" r="230" />
      <circle className="dial__ring" cx="240" cy="240" r="182" aria-hidden="true" />

      <g aria-hidden="true">
        {TICKS.map((i) => {
          const major = i % 5 === 0;
          const inner = polar(major ? 196 : 205, i * 6);
          const outer = polar(216, i * 6);
          return (
            <line
              key={i}
              className={major ? 'dial__tick dial__tick--major' : 'dial__tick'}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
            />
          );
        })}
      </g>

      <g aria-hidden="true">
        {NUMERALS.map((value) => {
          const p = polar(164, (value % 60) * 6);
          return (
            <text key={value} className="dial__numeral" x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central">
              {value}
            </text>
          );
        })}
      </g>

      <g className="dial__hand" style={{ transform: `rotate(${handAngle}deg)` }} aria-hidden="true">
        <polygon points="232,264 248,264 243,84 237,84" />
        <rect x="236" y="262" width="8" height="22" />
      </g>

      <g
        className="dial__second"
        style={{ transform: `rotate(${seconds * 6}deg)` }}
        aria-hidden="true"
      >
        <line x1="240" y1="286" x2="240" y2="38" />
        <circle cx="240" cy="272" r="6" />
      </g>

      <circle className="dial__hub" cx="240" cy="240" r="9" aria-hidden="true" />
      <circle className="dial__hub-dot" cx="240" cy="240" r="3.5" aria-hidden="true" />
    </svg>
  );
}
