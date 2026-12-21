import { Empty, StatCard, useToast } from '@swad/ui';
import { DEFAULT_RATE_CARD as RC, inr, longDate, nextWeeklyPayout } from '@swad/shared';
import { riderStats, useRider } from '../store/useRiderStore';

export default function Earnings() {
  const s = useRider();
  const toast = useToast();
  const t = riderStats(s);
  const done = s.orders.filter((o) => o.st === 'done').slice().reverse();

  return (
    <>
      <h1>Earnings</h1>
      <div className="grid4">
        <StatCard label="Today" value={inr(t.today)} hint={`${t.n} deliveries`} />
        <StatCard label="This week" value={inr(t.week)} hint={`Paid ${longDate(nextWeeklyPayout())}`} />
        <StatCard
          label="Cash in hand"
          value={inr(s.cash)}
          hint={
            <button className="link" disabled={!s.cash} onClick={() => toast(s.deposit())}>
              Deposit cash
            </button>
          }
        />
      </div>
      <div className="split">
        <div className="card">
          <h2>Per delivery</h2>
          {done.length ? (
            <div className="tw">
              <table style={{ minWidth: 480 }}>
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Base</th>
                    <th>Distance</th>
                    <th>Peak</th>
                    <th>Tip</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {done.map((o) => (
                    <tr key={o.id}>
                      <td>#{o.id}</td>
                      <td>{inr(o.pay.b)}</td>
                      <td>{inr(o.pay.d)}</td>
                      <td>{inr(o.pay.p)}</td>
                      <td>{inr(o.pay.tip)}</td>
                      <td>
                        <b>{inr(o.pay.t)}</b>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>Completed deliveries appear here with a full breakdown.</Empty>
          )}
        </div>
        <div className="card">
          <h2>Rate card</h2>
          <div className="row">
            <span className="g">Base pay per delivery</span>
            <b>{inr(RC.base)}</b>
          </div>
          <div className="row">
            <span className="g">Per km after the first {RC.freeKm} km</span>
            <b>{inr(RC.perKm)}</b>
          </div>
          <div className="row">
            <span className="g">Peak hours 6 pm to 12 am</span>
            <b>+{inr(RC.peak)}</b>
          </div>
          <div className="row">
            <span className="g">Customer tips</span>
            <b>100% yours</b>
          </div>
          <p className="m">Sample rates for this prototype. You always see your pay before you accept.</p>
        </div>
      </div>
    </>
  );
}
