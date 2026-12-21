import { useState } from 'react';
import { Empty, Modal, useToast } from '@swad/ui';
import { ago, inr } from '@swad/shared';
import { useAdmin } from '../store/useAdminStore';
import type { NumericSetting } from '../types';
import { Table } from '../components/Table';

const PRICING: [NumericSetting, string][] = [
  ['comm', 'Default commission (%)'],
  ['gst', 'GST on commission (%)'],
  ['fee', 'Customer delivery fee (₹)'],
  ['minOrder', 'Minimum order (₹)'],
  ['radius', 'Delivery radius (km)'],
];
const RATE: [NumericSetting, string][] = [
  ['base', 'Base pay (₹)'],
  ['perkm', 'Per km after 2 km (₹)'],
  ['peak', 'Peak bonus (₹)'],
];

export default function Settings() {
  const s = useAdmin();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [role, setRole] = useState('Operations');

  const num = ([k, label]: [NumericSetting, string]) => (
    <div className="f h4" key={k}>
      <label className="lab" htmlFor={`s_${k}`}>
        {label}
      </label>
      <input id={`s_${k}`} type="number" value={s.set[k]} onChange={(e) => s.setSetting(k, +e.target.value || 0)} />
    </div>
  );

  return (
    <>
      <h1>Settings</h1>
      <div className="card">
        <h2>Pricing</h2>
        <div className="form">{PRICING.map(num)}</div>
      </div>
      <div className="card">
        <h2>Rider rate card</h2>
        <div className="form">{RATE.map(num)}</div>
        <p className="m">
          Peak hours {s.set.peakFrom} to {s.set.peakTo}. Bonus slabs: {s.set.slabs.map(([n, b]) => `${n} deliveries = ${inr(b)}`).join(', ')}.
        </p>
      </div>
      <div className="card">
        <h2>Service areas</h2>
        <div className="seg">
          {Object.entries(s.set.zones).map(([z, on]) => (
            <button key={z} className={`chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => s.toggleZone(z)}>
              {z}
            </button>
          ))}
        </div>
      </div>
      <button className="btn" style={{ width: '100%', marginBottom: 10, padding: 12 }} onClick={() => (s.saveSettings(), toast('Settings saved'))}>
        Save settings
      </button>

      <div className="split">
        <div className="card">
          <div className="head">
            <h2>Admin team</h2>
            <button className="btn alt sm" onClick={() => setAdding(true)}>
              + Add admin
            </button>
          </div>
          <Table head={['Name', 'Role', '']}>
            {s.admins.map((a) => (
              <tr key={a.id}>
                <td>{a.n}</td>
                <td>{a.r}</td>
                <td>
                  {a.id > 1 && (
                    <button className="btn bad sm" onClick={() => s.removeAdmin(a.id)}>
                      Remove
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </Table>
          <p className="m">Roles are labels only in this prototype. The backend must enforce them.</p>
        </div>
        <div className="card">
          <h2>Audit log</h2>
          {s.log.length ? (
            s.log.slice(0, 12).map((l, i) => (
              <div className="alert" key={i}>
                <span>{l.a}</span>
                <span className="m">{ago(l.t)}</span>
              </div>
            ))
          ) : (
            <Empty>Every admin action is recorded here.</Empty>
          )}
        </div>
      </div>

      {adding && (
        <Modal
          title="Add admin"
          closeLabel="Close"
          onClose={() => setAdding(false)}
          width={520}
          actions={
            <button
              className="btn"
              onClick={() => {
                if (!name.trim()) return toast('Enter a name');
                s.addAdmin(name.trim(), role);
                setAdding(false);
                setName('');
                toast('Admin added');
              }}
            >
              Add
            </button>
          }
        >
          <div className="form">
            <div className="f h6">
              <label className="lab" htmlFor="a_n">
                Name
              </label>
              <input id="a_n" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="f h6">
              <label className="lab" htmlFor="a_r">
                Role
              </label>
              <select id="a_r" value={role} onChange={(e) => setRole(e.target.value)}>
                <option>Operations</option>
                <option>Support</option>
                <option>Finance</option>
              </select>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
