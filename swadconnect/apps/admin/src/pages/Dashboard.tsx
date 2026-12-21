import { useNavigate } from 'react-router-dom';
import { Badge, StatCard } from '@swad/ui';
import { DAY, LIVE_ORDER_STATUSES, inr, sum } from '@swad/shared';
import { useAdmin } from '../store/useAdminStore';
import { pendingCounts } from '../store/selectors';

export default function Dashboard() {
  const s = useAdmin();
  const nav = useNavigate();
  const delivered = s.orders.filter((o) => o.st === 'delivered');
  const today = s.orders.filter((o) => Date.now() - o.at < DAY);
  const live = s.orders.filter((o) => LIVE_ORDER_STATUSES.includes(o.st)).length;
  const gmv = sum(delivered, (o) => o.total);
  const commission = sum(delivered, (o) => (o.sub * (s.rests.find((r) => r.id === o.rest)?.comm ?? 0)) / 100);
  const cancelled = s.orders.filter((o) => o.st === 'cancelled' || o.st === 'rejected').length;
  const p = pendingCounts(s);

  const hours = Array.from({ length: 8 }, (_, i) => ({ label: `${i * 3}h`, v: 0 }));
  s.orders.forEach((o) => hours[Math.floor(new Date(o.at).getHours() / 3)].v++);
  const max = Math.max(1, ...hours.map((h) => h.v));

  const attention: [string, number, string][] = [
    ['Unassigned orders', p.unassigned, '/orders'],
    ['Restaurants awaiting approval', p.restaurants, '/restaurants'],
    ['Rider documents to review', p.riders, '/riders'],
    ['Open support tickets', p.tickets, '/support'],
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <div className="grid4">
        <StatCard label="Orders today" value={today.length} hint={`${live} live now`} />
        <StatCard label="Order value" value={inr(gmv)} hint="Delivered orders" />
        <StatCard label="Commission earned" value={inr(commission)} hint="Before GST" />
        <StatCard
          label="Riders online"
          value={s.riders.filter((r) => r.on).length}
          hint={`of ${s.riders.filter((r) => r.kyc === 'verified').length} verified`}
        />
        <StatCard label="Cancellation rate" value={`${s.orders.length ? Math.round((cancelled / s.orders.length) * 100) : 0}%`} hint="Rejected or cancelled" />
      </div>
      <div className="split">
        <div className="card">
          <h2>Needs attention</h2>
          {attention.map(([label, n, to]) => (
            <div className="alert" key={label}>
              <span>{label}</span>
              <span className="seg">
                <Badge tone={n ? 'bad' : 'ok'}>{n}</Badge>
                <button className="btn alt sm" onClick={() => nav(to)}>
                  Open
                </button>
              </span>
            </div>
          ))}
        </div>
        <div className="card">
          <h2>Orders by time of day</h2>
          <div className="vbars">
            {hours.map((h) => (
              <div key={h.label}>
                <u style={{ height: (h.v / max) * 100 }} title={`${h.v} orders`} />
                <span className="m">{h.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
