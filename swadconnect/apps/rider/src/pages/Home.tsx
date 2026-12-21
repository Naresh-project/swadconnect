import { Badge, Empty, StatCard, useToast } from '@swad/ui';
import { BONUS_SLABS, inr } from '@swad/shared';
import { ZONES } from '../data/constants';
import { riderStats, useRider } from '../store/useRiderStore';
import { DeliveryCard } from '../components/DeliveryCard';

export default function Home() {
  const s = useRider();
  const toast = useToast();
  const t = riderStats(s);
  const nextBonus = (BONUS_SLABS.find(([n]) => n > t.n) ?? [t.n])[0];

  return (
    <>
      <div className="card">
        <div className="head">
          <div>
            <h1 style={{ margin: 0 }}>Hi, {s.p.name.split(' ')[0]}</h1>
            <div className="m">
              {s.p.vehicle} · {s.p.city} <Badge tone={s.online ? 'ok' : 'warn'}>{s.online ? 'Online' : 'Offline'}</Badge>
            </div>
          </div>
          <div className="seg">
            <button className={`chip${s.shift === 'full' ? ' on' : ''}`} onClick={() => s.setShift('full')}>
              Full-time
            </button>
            <button className={`chip${s.shift === 'part' ? ' on' : ''}`} onClick={() => s.setShift('part')}>
              Part-time
            </button>
            <button className={`btn ${s.online ? 'bad' : 'go'}`} onClick={() => toast(s.toggleOnline())}>
              {s.online ? 'Go offline' : 'Go online'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid4">
        <StatCard label="₹ Today’s earnings" value={inr(t.today)} hint={`${inr(t.week)} this week`} />
        <StatCard label="Deliveries today" value={t.n} hint={`Next bonus at ${nextBonus}`} />
        <StatCard label="Hours online" value={t.hrs} hint="Today" />
        <StatCard label="Cash in hand" value={inr(s.cash)} hint={s.cash ? 'Deposit it on Earnings' : 'Nothing to deposit'} />
      </div>

      <div className="split">
        <div>
          <div className="card">
            <h2>Current delivery</h2>
            {t.active ? <DeliveryCard o={t.active} /> : <Empty>No delivery in progress.</Empty>}
          </div>
          <div className="card">
            <h2>New requests</h2>
            {!s.online ? (
              <Empty>You are offline. Go online to get requests.</Empty>
            ) : t.requests.length ? (
              t.requests.map((o) => <DeliveryCard key={o.id} o={o} />)
            ) : (
              <Empty>Looking for orders near you…</Empty>
            )}
          </div>
        </div>
        <div className="card">
          <h2>Where is demand?</h2>
          <div className="zones">
            {ZONES.map(([n, l]) => (
              <div className="zone" key={n} style={{ background: `color-mix(in srgb, var(--acc) ${l * 22}%, var(--panel2))` }}>
                <b>{n}</b>
                <span className="m" style={{ color: 'inherit' }}>
                  {['', 'Low', 'Medium', 'High'][l]} demand
                </span>
              </div>
            ))}
          </div>
          <p className="m">Sample demand data. Head to red-hot areas to get orders sooner.</p>
        </div>
      </div>

      <div className="demo">
        Demo controls:
        <button className="btn alt" disabled={!s.online} onClick={() => toast(s.createTestRequest())}>
          Create test request
        </button>
        {!s.online && <span>Go online first.</span>}
      </div>
    </>
  );
}
