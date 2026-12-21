import { Badge } from '@swad/ui';
import { BONUS_SLABS, inr } from '@swad/shared';
import { riderStats, useRider } from '../store/useRiderStore';

export default function Incentives() {
  const s = useRider();
  const t = riderStats(s);
  const max = BONUS_SLABS[BONUS_SLABS.length - 1][0];
  const atRisk = s.rej > 1;

  return (
    <>
      <h1>Incentives</h1>
      <div className="card">
        <div className="head">
          <h2>Today’s bonus</h2>
          <Badge tone={atRisk ? 'bad' : 'ok'}>{atRisk ? 'At risk: too many rejections' : 'On track'}</Badge>
        </div>
        <div className="bar" style={{ margin: '12px 0' }}>
          <u style={{ width: `${Math.min(100, (t.n / max) * 100)}%` }} />
        </div>
        <p className="m">
          {t.n} deliveries done. Bonus applies only if you reject no more than 1 order. Rejected today: {s.rej}.
        </p>
        {BONUS_SLABS.map(([n, b]) => (
          <div className="row" key={n}>
            <span className="g">{n} deliveries</span>
            <b>{inr(b)}</b>
            <Badge tone={t.n >= n ? 'ok' : 'warn'}>{t.n >= n ? 'Earned' : 'Locked'}</Badge>
          </div>
        ))}
      </div>
      <div className="card">
        <h2>Peak hour boost</h2>
        <p className="m" style={{ margin: 0 }}>
          Deliveries between 6 pm and 12 am add ₹20 to each order. These are sample slabs for the prototype.
        </p>
      </div>
    </>
  );
}
