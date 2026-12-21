import { Badge, Empty } from '@swad/ui';
import { inr, shortDateTime } from '@swad/shared';
import { STATUS_LABEL } from '../data/constants';
import { activeDelivery, useRider } from '../store/useRiderStore';
import { DeliveryCard } from '../components/DeliveryCard';

export default function Deliveries() {
  const s = useRider();
  const active = activeDelivery(s);
  const history = s.orders.filter((o) => o.st === 'done' || o.st === 'rejected').slice().reverse();

  return (
    <>
      <h1>Deliveries</h1>
      {active && (
        <div className="card">
          <h2>In progress</h2>
          <DeliveryCard o={active} />
        </div>
      )}
      <div className="card">
        <h2>History</h2>
        {history.length ? (
          history.map((o) => (
            <div className="row" key={o.id}>
              <div className="g">
                <b>
                  #{o.id} · {o.rest}
                </b>{' '}
                <Badge tone={o.st === 'done' ? 'ok' : 'bad'}>{STATUS_LABEL[o.st]}</Badge>
                <div className="m">
                  {shortDateTime(o.at)} · {(o.pk + o.dr).toFixed(1)} km
                </div>
              </div>
              <b>{o.st === 'done' ? inr(o.pay.t) : '—'}</b>
            </div>
          ))
        ) : (
          <Empty>No deliveries yet.</Empty>
        )}
      </div>
    </>
  );
}
