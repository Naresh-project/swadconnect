import { useState } from 'react';
import { Badge, ChipTabs, Empty, useToast } from '@swad/ui';
import { useAdmin } from '../store/useAdminStore';
import type { RestaurantStatus } from '../types';
import { Table } from '../components/Table';

export default function Restaurants() {
  const s = useAdmin();
  const toast = useToast();
  const [tab, setTab] = useState<RestaurantStatus>('pending');
  const list = s.rests.filter((r) => r.status === tab);
  const count = (v: RestaurantStatus) => s.rests.filter((r) => r.status === v).length;

  return (
    <>
      <h1>Restaurants</h1>
      <div className="card">
        <ChipTabs
          value={tab}
          onChange={setTab}
          options={[
            { value: 'pending', label: 'Pending approval', count: count('pending') },
            { value: 'approved', label: 'Approved', count: count('approved') },
            { value: 'suspended', label: 'Suspended', count: count('suspended') },
          ]}
        />
        {list.length ? (
          <Table head={['Restaurant', 'Area', 'FSSAI', 'Rating', 'Commission %', '']}>
            {list.map((r) => (
              <tr key={r.id}>
                <td>
                  <b>{r.n}</b>
                </td>
                <td>{r.area}</td>
                <td>{r.fssai ? <Badge tone="ok">Checked</Badge> : <Badge>Missing</Badge>}</td>
                <td>{r.rating}</td>
                <td>
                  <input
                    key={`${r.id}-${r.comm}`}
                    type="number"
                    min={0}
                    max={40}
                    defaultValue={r.comm}
                    aria-label={`Commission percent for ${r.n}`}
                    onBlur={(e) => {
                      if (+e.target.value === r.comm) return;
                      s.setCommission(r.id, +e.target.value);
                      toast('Commission updated');
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                  />
                </td>
                <td>
                  <span className="seg" style={{ gap: 6 }}>
                    {r.status === 'pending' && (
                      <>
                        <button
                          className="btn go sm"
                          disabled={!r.fssai}
                          title={r.fssai ? undefined : 'FSSAI details missing'}
                          onClick={() => {
                            s.approveRestaurant(r.id);
                            toast(`${r.n} approved`);
                          }}
                        >
                          Approve
                        </button>
                        <button className="btn bad sm" onClick={() => (s.suspendRestaurant(r.id), toast('Done'))}>
                          Reject
                        </button>
                      </>
                    )}
                    {r.status === 'approved' && (
                      <button className="btn bad sm" onClick={() => (s.suspendRestaurant(r.id), toast('Done'))}>
                        Suspend
                      </button>
                    )}
                    {r.status === 'suspended' && (
                      <button className="btn go sm" onClick={() => (s.approveRestaurant(r.id), toast(`${r.n} approved`))}>
                        Reinstate
                      </button>
                    )}
                  </span>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty>None in this list.</Empty>
        )}
      </div>
    </>
  );
}
