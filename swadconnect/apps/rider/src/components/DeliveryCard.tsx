import { useState } from 'react';
import { Badge, useToast } from '@swad/ui';
import { inr } from '@swad/shared';
import { FLOW, STATUS_LABEL } from '../data/constants';
import { useRider } from '../store/useRiderStore';
import type { Delivery } from '../types';

const mapsLink = (dest: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}`;

export function DeliveryCard({ o }: { o: Delivery }) {
  const s = useRider();
  const toast = useToast();
  const [code, setCode] = useState('');
  const i = FLOW.indexOf(o.st);

  const actions = {
    req: (
      <>
        <button className="btn go" onClick={() => toast(s.accept(o.id))}>
          Accept
        </button>
        <button className="btn bad" onClick={() => toast(s.reject(o.id))}>
          Reject
        </button>
      </>
    ),
    toRest: (
      <>
        <a className="btn alt" target="_blank" rel="noopener noreferrer" href={mapsLink(`${o.rest}, ${o.ra}, Vijayawada`)}>
          Navigate
        </a>
        <button className="btn" onClick={() => toast(s.step(o.id, 'atRest'))}>
          Reached restaurant
        </button>
      </>
    ),
    atRest: (
      <button className="btn" onClick={() => toast(s.step(o.id, 'picked'))}>
        Picked up order
      </button>
    ),
    picked: (
      <>
        <a className="btn alt" target="_blank" rel="noopener noreferrer" href={mapsLink(`${o.ca}, Vijayawada`)}>
          Navigate
        </a>
        <button className="btn" onClick={() => toast(s.step(o.id, 'atCust'))}>
          Reached customer
        </button>
      </>
    ),
    atCust: (
      <>
        <input
          inputMode="numeric"
          maxLength={4}
          placeholder="Customer code"
          aria-label="Customer code"
          style={{ width: 150 }}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
        />
        <button className="btn go" onClick={() => toast(s.deliver(o.id, code))}>
          Confirm delivery
        </button>
      </>
    ),
    done: null,
    rejected: null,
  }[o.st];

  return (
    <div className="ord">
      <div className="r">
        <div>
          <b>
            #{o.id} · {o.rest}
          </b>{' '}
          <Badge>{STATUS_LABEL[o.st]}</Badge>
          <div className="m">
            Pickup {o.pk} km · Drop {o.dr} km · {o.cust}, {o.ca}
          </div>
          <div className="m">{o.cod ? `Collect ${inr(o.amt)} cash from customer` : 'Paid online. No cash to collect'}</div>
        </div>
        <div className="pay">{inr(o.pay.t)}</div>
      </div>
      {i >= 0 && (
        <div className="steps">
          {FLOW.map((f, k) => (
            <i key={f} className={k <= i ? 'on' : ''} />
          ))}
        </div>
      )}
      <div className="m" style={{ margin: '6px 0' }}>
        Base {inr(o.pay.b)} · Distance {inr(o.pay.d)}
        {o.pay.p ? ` · Peak ${inr(o.pay.p)}` : ''}
        {o.pay.tip ? ` · Tip ${inr(o.pay.tip)}` : ''}
      </div>
      <div className="seg">{actions}</div>
      {o.st === 'atCust' && (
        <div className="m" style={{ marginTop: 6 }}>
          Demo: customer code is {o.otp}
        </div>
      )}
    </div>
  );
}
