import { useState } from 'react';
import { Badge, ChipTabs, Empty, useToast } from '@swad/ui';
import { inr } from '@swad/shared';
import { useAdmin } from '../store/useAdminStore';
import { statusTone } from '../store/selectors';
import type { RiderKyc } from '../types';
import { Table } from '../components/Table';

export default function Riders() {
  const s = useAdmin();
  const toast = useToast();
  const [tab, setTab] = useState<RiderKyc>('pending');
  const list = s.riders.filter((r) => r.kyc === tab);
  const count = (v: RiderKyc) => s.riders.filter((r) => r.kyc === v).length;

  return (
    <>
      <h1>Riders</h1>
      <div className="card">
        <ChipTabs
          value={tab}
          onChange={setTab}
          options={[
            { value: 'pending', label: 'Documents to review', count: count('pending') },
            { value: 'verified', label: 'Active', count: count('verified') },
            { value: 'suspended', label: 'Suspended', count: count('suspended') },
          ]}
        />
        {list.length ? (
          <Table head={['Rider', 'Vehicle', 'Documents', 'Online', 'Deliveries', 'Cash held', '']}>
            {list.map((r) => (
              <tr key={r.id}>
                <td>
                  <b>{r.n}</b>
                </td>
                <td>{r.veh}</td>
                <td>
                  <Badge tone={statusTone(r.kyc)}>{r.docs}</Badge>
                </td>
                <td>{r.on ? <Badge tone="ok">Online</Badge> : <Badge tone="mute">Offline</Badge>}</td>
                <td>{r.deliv}</td>
                <td>{inr(r.cash)}</td>
                <td>
                  <span className="seg" style={{ gap: 6 }}>
                    {r.kyc === 'pending' && (
                      <>
                        <button className="btn go sm" onClick={() => (s.verifyRider(r.id), toast(`${r.n} verified`))}>
                          Verify
                        </button>
                        <button className="btn bad sm" onClick={() => (s.suspendRider(r.id), toast('Done'))}>
                          Reject
                        </button>
                      </>
                    )}
                    {r.kyc === 'verified' && (
                      <>
                        {r.cash > 0 && (
                          <button className="btn alt sm" onClick={() => (s.collectCash(r.id), toast('Cash collected'))}>
                            Collect cash
                          </button>
                        )}
                        <button className="btn bad sm" onClick={() => (s.suspendRider(r.id), toast('Done'))}>
                          Suspend
                        </button>
                      </>
                    )}
                    {r.kyc === 'suspended' && (
                      <button className="btn go sm" onClick={() => (s.verifyRider(r.id), toast(`${r.n} verified`))}>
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
