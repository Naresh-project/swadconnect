import { Badge, StatCard, useToast } from '@swad/ui';
import { inr, sum } from '@swad/shared';
import { useAdmin } from '../store/useAdminStore';
import { Table } from '../components/Table';

interface PayoutRow {
  key: string;
  name: string;
  type: 'Restaurant' | 'Rider';
  gross: number;
  commission: number;
  gst: number;
  net: number;
  count: number;
}

export default function Payouts() {
  const s = useAdmin();
  const toast = useToast();
  const delivered = s.orders.filter((o) => o.st === 'delivered');

  const restRows: PayoutRow[] = s.rests
    .filter((r) => r.status === 'approved')
    .map((r) => {
      const O = delivered.filter((o) => o.rest === r.id);
      const gross = sum(O, (o) => o.sub);
      const commission = (gross * r.comm) / 100;
      const gst = (commission * s.set.gst) / 100;
      return { key: `r${r.id}`, name: r.n, type: 'Restaurant', gross, commission, gst, net: gross - commission - gst, count: O.length };
    });

  // Demo distance: real rider pay will come from delivery records on the backend.
  const riderRows: PayoutRow[] = s.riders
    .filter((r) => r.kyc === 'verified')
    .map((r) => {
      const O = delivered.filter((o) => o.rider === r.id);
      const net = sum(O, (o) => s.set.base + Math.max(0, o.id % 5) * s.set.perkm);
      return { key: `d${r.id}`, name: r.n, type: 'Rider', gross: net, commission: 0, gst: 0, net, count: O.length };
    });

  const rows = [...restRows, ...riderRows].filter((x) => x.count);
  const due = sum(
    rows.filter((x) => !s.paid[x.key]),
    (x) => x.net,
  );

  return (
    <>
      <h1>Payouts</h1>
      <div className="grid4">
        <StatCard label="Due this week" value={inr(due)} hint="Restaurants and riders" />
        <StatCard label="Commission" value={inr(sum(restRows, (x) => x.commission))} />
        <StatCard label="GST on commission" value={inr(sum(restRows, (x) => x.gst))} hint={`At ${s.set.gst}%`} />
      </div>
      <div className="card">
        <Table head={['Payee', 'Type', 'Orders', 'Gross', 'Commission', 'GST', 'Net payout', '']}>
          {rows.map((x) => (
            <tr key={x.key}>
              <td>
                <b>{x.name}</b>
              </td>
              <td>{x.type}</td>
              <td>{x.count}</td>
              <td>{inr(x.gross)}</td>
              <td>{inr(x.commission)}</td>
              <td>{inr(x.gst)}</td>
              <td>
                <b>{inr(x.net)}</b>
              </td>
              <td>
                {s.paid[x.key] ? (
                  <Badge tone="ok">Paid</Badge>
                ) : (
                  <button className="btn sm" onClick={() => (s.markPaid(x.key, x.name), toast('Marked paid'))}>
                    Mark paid
                  </button>
                )}
              </td>
            </tr>
          ))}
        </Table>
        <p className="m">Rider figures use the sample rate card in Settings.</p>
      </div>
    </>
  );
}
