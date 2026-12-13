import type { ReactNode } from 'react';
import { minutesUntil, type Queue } from '@/lib/store';
import { callTime, duration, pad } from '@/lib/clock';
import Time from '@/components/time';

type NextBoardProps = {
  queue: Queue;
  now: Date | null;
  mine?: number | null;
  showServing?: boolean;
  children?: ReactNode;
};

const MAX_ROWS = 4;

export default function NextBoard({ queue, now, mine, showServing = true, children }: NextBoardProps) {
  const waiting = Math.max(0, queue.lastNumber - queue.currentNumber);
  const holding = Boolean(mine && mine > queue.currentNumber);
  const ahead = holding && mine ? mine - queue.currentNumber - 1 : 0;
  const upto = Math.min(queue.lastNumber + 1, queue.currentNumber + MAX_ROWS);
  const numbers: number[] = [];
  for (let n = queue.currentNumber + 1; n <= upto; n += 1) numbers.push(n);
  const hasGap = Boolean(mine && mine > upto + 1 && mine > queue.currentNumber);
  if (mine && mine > upto && mine > queue.currentNumber) numbers.push(mine);

  return (
    <section className="board" aria-labelledby="berikutnya">
      <h2 id="berikutnya" className="board__title">
        Berikutnya dipanggil
      </h2>
      <div className="next">
        {numbers.length === 0 ? (
          <p className="slots__empty">Belum ada nomor yang menunggu. Nomor berikutnya {pad(queue.lastNumber + 1)}.</p>
        ) : (
          <ol className="slots">
            {numbers.map((n) => {
              const wait = minutesUntil(queue, n, now);
              const own = n === mine;
              const fresh = n === queue.lastNumber + 1 && !own;
              const notes = [
                own ? 'Nomor kamu' : '',
                fresh ? 'Belum diambil' : '',
                n === queue.currentNumber + 1 ? `Berikutnya, ${duration(wait)} lagi` : `${duration(wait)} lagi`,
              ].filter(Boolean);
              return (
                <li key={n} className={own ? 'is-mine' : undefined}>
                  {own && hasGap ? (
                    <span className="slots__gap">
                      {pad(upto + 1)} sampai {pad(n - 1)} menyusul
                    </span>
                  ) : null}
                  <span className="num slots__ticket">{pad(n)}</span>
                  <span className="num slots__time">
                    <Time value={callTime(now, wait)} />
                  </span>
                  <span className="slots__note">{notes.join(' \u00b7 ')}</span>
                </li>
              );
            })}
          </ol>
        )}
        <div className="next__side">
          <dl className="facts">
            {showServing ? (
              <div>
                <dt>Sedang dilayani</dt>
                <dd>{pad(queue.currentNumber)}</dd>
              </div>
            ) : null}
            <div>
              <dt>Terakhir diambil</dt>
              <dd>{pad(queue.lastNumber)}</dd>
            </div>
            {showServing ? (
              holding ? (
                <div>
                  <dt>Di depanmu</dt>
                  <dd>{ahead}&nbsp;orang</dd>
                </div>
              ) : (
                <div>
                  <dt>Menunggu</dt>
                  <dd>{waiting}&nbsp;orang</dd>
                </div>
              )
            ) : null}
            <div>
              <dt>Menit per orang</dt>
              <dd>{queue.estimatedWait}&nbsp;menit</dd>
            </div>
          </dl>
          {children}
        </div>
      </div>
      <p className="board__note">{queue.location}</p>
    </section>
  );
}
