import type { ReactNode } from 'react';
import type { Queue } from '@/lib/store';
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
  const upto = Math.min(queue.lastNumber + 1, queue.currentNumber + MAX_ROWS);
  const numbers: number[] = [];
  for (let n = queue.currentNumber + 1; n <= upto; n += 1) numbers.push(n);
  if (mine && mine > upto && mine > queue.currentNumber) numbers.push(mine);

  return (
    <section className="board" aria-labelledby="berikutnya">
      <h2 id="berikutnya" className="board__title">
        Berikutnya dipanggil
      </h2>
      <div className="next">
        <ol className="slots">
          {numbers.map((n) => {
            const wait = (n - queue.currentNumber - 1) * queue.estimatedWait;
            const own = n === mine;
            const fresh = n === queue.lastNumber + 1 && !own;
            return (
              <li key={n} className={own ? 'is-mine' : undefined}>
                <span className="num">{pad(n)}</span>
                <span className="num">
                  <Time value={callTime(now, wait)} />
                </span>
                <span className="slots__note">
                  {own ? 'Nomor kamu. ' : ''}
                  {fresh ? 'Belum diambil. ' : ''}
                  {wait === 0 ? 'Berikutnya.' : `${duration(wait)} lagi.`}
                </span>
              </li>
            );
          })}
        </ol>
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
              <div>
                <dt>Menunggu</dt>
                <dd>{waiting} orang</dd>
              </div>
            ) : null}
            <div>
              <dt>Per orang</dt>
              <dd>{queue.estimatedWait} menit</dd>
            </div>
          </dl>
          {children}
        </div>
      </div>
      <p className="board__note">{queue.location}</p>
    </section>
  );
}
