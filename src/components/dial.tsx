import type { CSSProperties } from 'react';

type DialProps = {
  minutes: number;
  label: string;
  mini?: boolean;
};

const NUMERALS = [
  { text: '60', at: 0 },
  { text: '15', at: 15 },
  { text: '30', at: 30 },
  { text: '45', at: 45 },
];
const TICKS = Array.from({ length: 60 }, (_, i) => i);
const MINI_TICKS = [0, 15, 30, 45];
const WEDGE_RADIUS = 110;
const WEDGE_CIRCUMFERENCE = 2 * Math.PI * WEDGE_RADIUS;

function polar(radius: number, minute: number) {
  const rad = ((minute * 6 - 90) * Math.PI) / 180;
  return { x: 240 + radius * Math.cos(rad), y: 240 + radius * Math.sin(rad) };
}

export default function Dial({ minutes, label, mini = false }: DialProps) {
  const laps = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const sweep = rest === 0 && laps > 0 ? 1 : rest / 60;
  const style = {
    '--hand': `${rest * 6}deg`,
    '--sweep': `${sweep * WEDGE_CIRCUMFERENCE}px`,
  } as CSSProperties;

  return (
    <svg className={mini ? 'dial dial--mini' : 'dial'} viewBox="0 0 480 480" role="img" aria-label={label} style={style}>
      <circle className="dial__face" cx="240" cy="240" r="236" />
      <circle
        className="dial__wedge"
        cx="240"
        cy="240"
        r={WEDGE_RADIUS}
        strokeWidth={WEDGE_RADIUS * 2}
        strokeDasharray={`var(--sweep) ${WEDGE_CIRCUMFERENCE}`}
        aria-hidden="true"
      />
      <g aria-hidden="true">
        {(mini ? MINI_TICKS : TICKS).map((i) => {
          const major = i % 5 === 0;
          const a = polar(mini ? 186 : major ? 196 : 208, i);
          const b = polar(224, i);
          return (
            <line key={i} className={major ? 'dial__tick dial__tick--major' : 'dial__tick'} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
          );
        })}
      </g>
      {!mini && (
        <g aria-hidden="true">
          {NUMERALS.map((n) => {
            const p = polar(148, n.at);
            return (
              <text key={n.text} className="dial__numeral" x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central">
                {n.text}
              </text>
            );
          })}
        </g>
      )}
      {!mini && laps > 0 && (
        <text className="dial__laps" x="240" y="344" textAnchor="middle" aria-hidden="true">
          +{laps} JAM
        </text>
      )}
      <g className="dial__hand" aria-hidden="true">
        <polygon points="228,270 252,270 245,40 235,40" />
        <rect x="233" y="268" width="14" height="44" />
      </g>
      <circle className="dial__hub" cx="240" cy="240" r={mini ? 26 : 16} aria-hidden="true" />
    </svg>
  );
}
