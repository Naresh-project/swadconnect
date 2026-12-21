import { useState } from 'react';
import { Badge, Field, useToast } from '@swad/ui';
import { DOC_NAMES } from '../data/constants';
import { useRider } from '../store/useRiderStore';
import type { DocKey, RiderProfile } from '../types';

const DOC_STATE = ['Not uploaded', 'Under review', 'Verified'];

export default function Profile() {
  const s = useRider();
  const toast = useToast();
  const [p, setP] = useState<RiderProfile>(s.p);
  const bind = (k: keyof RiderProfile) => ({ id: `p_${k}`, value: p[k], onValue: (v: string) => setP({ ...p, [k]: v }) });

  return (
    <>
      <h1>Profile</h1>
      <div className="card">
        <div className="head">
          <h2>Documents</h2>
          <button className="btn alt" onClick={() => (s.verifyAll(), toast('All documents verified'))}>
            Demo: verify all
          </button>
        </div>
        {(Object.keys(DOC_NAMES) as DocKey[]).map((k) => (
          <div className="row" key={k}>
            <span className="g">{DOC_NAMES[k]}</span>
            <Badge tone={s.docs[k] === 2 ? 'ok' : 'warn'}>{DOC_STATE[s.docs[k]]}</Badge>
            {s.docs[k] === 0 && (
              // TODO(api): open a file picker and call riderService.uploadDocument
              <button className="btn alt" onClick={() => s.uploadDoc(k)}>
                Upload
              </button>
            )}
          </div>
        ))}
      </div>
      <div className="card">
        <h2>Personal and vehicle</h2>
        <div className="form">
          <Field label="Full name" span="h6" {...bind('name')} />
          <Field label="Phone" span="h6" type="tel" {...bind('phone')} />
          <Field label="Vehicle" span="h4" {...bind('vehicle')} />
          <Field label="Vehicle number" span="h4" {...bind('plate')} />
          <Field label="City" span="h4" {...bind('city')} />
        </div>
      </div>
      <div className="card">
        <h2>Bank account</h2>
        <div className="form">
          <Field label="Account number" span="h6" inputMode="numeric" {...bind('bank')} />
          <Field label="IFSC code" span="h6" {...bind('ifsc')} />
        </div>
      </div>
      <div className="card">
        <h2>Emergency contact</h2>
        <div className="form">
          <Field label="Name" span="h6" {...bind('emg')} />
          <Field label="Phone" span="h6" type="tel" {...bind('emgp')} />
        </div>
      </div>
      <button
        className="btn"
        style={{ width: '100%', padding: 14 }}
        onClick={() => {
          if (!p.name.trim()) return toast('Name is required');
          s.saveProfile(p);
          toast('Profile saved');
        }}
      >
        Save profile
      </button>
    </>
  );
}
