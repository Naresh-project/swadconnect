import { useState } from 'react';
import { Modal, useToast } from '@swad/ui';
import { CITIES } from '../data/catalog';
import { useCustomer } from '../store/useCustomerStore';
import type { Address } from '../types';
import { Icon } from './Icon';

export function LocationModal({ onClose }: { onClose: () => void }) {
  const s = useCustomer();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState<Omit<Address, 'id'>>({ label: 'Home', line: '', area: '', city: s.city });

  return (
    <Modal
      title={adding ? 'Add a delivery address' : 'Choose delivery location'}
      onClose={onClose}
      closeLabel="Close"
      actions={
        adding ? (
          <button
            className="btn"
            onClick={() => {
              if (!f.line.trim() || !f.area.trim()) return toast('Add the house or flat and the area');
              s.addAddress({ ...f, line: f.line.trim(), area: f.area.trim() });
              toast('Address saved');
              onClose();
            }}
          >
            Save address
          </button>
        ) : undefined
      }
    >
      {adding ? (
        <div className="form">
          <div className="f">
            <label className="lab" htmlFor="ad_l">
              House / flat / floor
            </label>
            <input id="ad_l" value={f.line} onChange={(e) => setF({ ...f, line: e.target.value })} />
          </div>
          <div className="f h6">
            <label className="lab" htmlFor="ad_a">
              Area or landmark
            </label>
            <input id="ad_a" value={f.area} onChange={(e) => setF({ ...f, area: e.target.value })} />
          </div>
          <div className="f h6">
            <label className="lab" htmlFor="ad_c">
              City
            </label>
            <select id="ad_c" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })}>
              {CITIES.map((c) => (
                <option key={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="f seg">
            {(['Home', 'Work', 'Other'] as const).map((l) => (
              <button key={l} type="button" className={`chip${f.label === l ? ' on' : ''}`} onClick={() => setF({ ...f, label: l })}>
                {l}
              </button>
            ))}
          </div>
          <p className="m f">TODO(api): replace with a map pin and Google Places / Ola Maps autocomplete.</p>
        </div>
      ) : (
        <>
          <button className="opt" onClick={() => toast('Location access needs HTTPS and the maps API. Pick a city below for now.')}>
            <Icon name="pin" style={{ color: 'var(--acc)' }} />
            <span className="g">
              <b>Use current location</b>
              <div className="m">Using GPS</div>
            </span>
          </button>
          <div className="lab" style={{ margin: '14px 0 8px' }}>
            Saved addresses
          </div>
          {s.addresses.map((a) => (
            <button key={a.id} className={`opt${s.addressId === a.id ? ' on' : ''}`} onClick={() => (s.selectAddress(a.id), onClose())}>
              <Icon name={a.label === 'Work' ? 'briefcase' : a.label === 'Home' ? 'home' : 'pin'} />
              <span className="g">
                <b>{a.label}</b>
                <div className="m">
                  {a.line}, {a.area}, {a.city}
                </div>
              </span>
            </button>
          ))}
          <button className="btn alt" style={{ marginBottom: 16 }} onClick={() => setAdding(true)}>
            + Add new address
          </button>
          <div className="lab" style={{ margin: '4px 0 8px' }}>
            Cities we deliver to
          </div>
          <div className="seg">
            {CITIES.map((c) => (
              <button key={c.name} className={`chip${s.city === c.name ? ' on' : ''}`} onClick={() => (s.setCity(c.name), onClose())}>
                {c.name}
              </button>
            ))}
          </div>
        </>
      )}
    </Modal>
  );
}
