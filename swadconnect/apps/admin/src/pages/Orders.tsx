import { useState } from 'react';
import { Badge, ChipTabs, Empty, Modal, useToast } from '@swad/ui';
import { LIVE_ORDER_STATUSES, ago, inr, type OrderStatus } from '@swad/shared';
import { useAdmin } from '../store/useAdminStore';
import { ORDER_LABEL, restaurantName, riderName, statusTone } from '../store/selectors';
import { Table } from '../components/Table';

const REASONS = ['Restaurant closed', 'No rider available', 'Customer request', 'Suspected fraud', 'Item unavailable'];

export default function Orders() {
  const s = useAdmin();
  const toast = useToast();
  const [filter, setFilter] = useState<'all' | OrderStatus>('all');
  const [q, setQ] = useState('');
  const [viewId, setViewId] = useState<number | null>(null);
  const [cancelId, setCancelId] = useState<number | null>(null);
  const [reason, setReason] = useState(REASONS[0]);

  const query = q.toLowerCase();
  const list = s.orders.filter(
    (o) =>
      (filter === 'all' || o.st === filter) &&
      (!query || String(o.id).includes(query) || o.cust.toLowerCase().includes(query) || restaurantName(s, o.rest).toLowerCase().includes(query)),
  );
  const onlineRiders = s.riders.filter((r) => r.kyc === 'verified' && r.on);
  const view = s.orders.find((o) => o.id === viewId);

  const tabs = [
    { value: 'all' as const, label: 'All', count: s.orders.length },
    ...(Object.keys(ORDER_LABEL) as OrderStatus[]).map((k) => ({ value: k, label: ORDER_LABEL[k], count: s.orders.filter((o) => o.st === k).length })),
  ];

  return (
    <>
      <h1>Orders</h1>
      <div className="card">
        <ChipTabs value={filter} options={tabs} onChange={setFilter} />
        <input
          placeholder="Search order number, customer or restaurant"
          aria-label="Search orders"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          style={{ maxWidth: 380, marginBottom: 10 }}
        />
        {list.length ? (
          <Table head={['Order', 'Customer', 'Restaurant', 'Total', 'Payment', 'Rider', 'Status', '']}>
            {list.map((o) => (
              <tr key={o.id}>
                <td>
                  <b>#{o.id}</b>
                  <div className="m">{ago(o.at)}</div>
                </td>
                <td>{o.cust}</td>
                <td>{restaurantName(s, o.rest)}</td>
                <td>{inr(o.total)}</td>
                <td>{o.pay === 'cod' ? 'Cash' : 'Online'}</td>
                <td>
                  {o.rider ? (
                    riderName(s, o.rider)
                  ) : o.st === 'accepted' || o.st === 'ready' ? (
                    <select
                      aria-label="Assign rider"
                      value=""
                      onChange={(e) => {
                        if (!e.target.value) return;
                        s.assignRider(o.id, +e.target.value);
                        toast('Rider assigned');
                      }}
                    >
                      <option value="">Assign…</option>
                      {onlineRiders.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.n}
                        </option>
                      ))}
                    </select>
                  ) : (
                    '—'
                  )}
                </td>
                <td>
                  <Badge tone={statusTone(o.st)}>{ORDER_LABEL[o.st]}</Badge>
                </td>
                <td>
                  <span className="seg" style={{ gap: 6, flexWrap: 'nowrap' }}>
                    <button className="btn alt sm" onClick={() => setViewId(o.id)}>
                      View
                    </button>
                    {LIVE_ORDER_STATUSES.includes(o.st) && (
                      <button className="btn bad sm" onClick={() => setCancelId(o.id)}>
                        Cancel
                      </button>
                    )}
                  </span>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty>No orders match.</Empty>
        )}
      </div>

      {view && (
        <Modal title={`Order #${view.id}`} closeLabel="Close" onClose={() => setViewId(null)} width={520}>
          <div className="m">
            {view.cust} · {restaurantName(s, view.rest)} · {view.pay === 'cod' ? 'Cash on delivery' : 'Paid online'}
          </div>
          <div className="m">
            Items {inr(view.sub)} · Delivery {inr(view.fee)} · <b>Total {inr(view.total)}</b>
          </div>
          <div className="m">Rider: {riderName(s, view.rider) ?? 'Not assigned'}</div>
          <div className="lab" style={{ marginTop: 12 }}>
            Timeline
          </div>
          <div className="tl">
            {view.ev.map(([st, t], i) => (
              <div key={i}>
                {ORDER_LABEL[st]} <span className="m">{ago(t)}</span>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {cancelId !== null && (
        <Modal
          title={`Cancel order #${cancelId}`}
          closeLabel="Close"
          onClose={() => setCancelId(null)}
          actions={
            <button
              className="btn bad"
              onClick={() => {
                s.cancelOrder(cancelId, reason);
                setCancelId(null);
                toast('Order cancelled');
              }}
            >
              Cancel and refund
            </button>
          }
        >
          <label className="lab" htmlFor="c_r">
            Reason
          </label>
          <select id="c_r" value={reason} onChange={(e) => setReason(e.target.value)}>
            {REASONS.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
          <p className="m">Online payments are refunded in full.</p>
        </Modal>
      )}
    </>
  );
}
