import { Badge } from '@swad/ui';
import { inr } from '@swad/shared';
import { useAdmin } from '../store/useAdminStore';
import { Table } from '../components/Table';

export default function Customers() {
  const s = useAdmin();
  return (
    <>
      <h1>Customers</h1>
      <div className="card">
        <Table head={['Customer', 'Orders', 'Total spent', 'Status', '']}>
          {s.custs.map((c) => (
            <tr key={c.id}>
              <td>
                <b>{c.n}</b>
              </td>
              <td>{c.orders}</td>
              <td>{inr(c.spend)}</td>
              <td>{c.blocked ? <Badge tone="bad">Blocked</Badge> : <Badge tone="ok">Active</Badge>}</td>
              <td>
                <button className={`btn ${c.blocked ? 'go' : 'bad'} sm`} onClick={() => s.toggleBlockCustomer(c.id)}>
                  {c.blocked ? 'Unblock' : 'Block'}
                </button>
              </td>
            </tr>
          ))}
        </Table>
      </div>
    </>
  );
}
