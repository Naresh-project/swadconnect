import { useState } from 'react';
import { Badge, Faq, Modal, useToast } from '@swad/ui';
import { FAQ } from '../data/constants';
import { useRider } from '../store/useRiderStore';

const TOPICS = ['Order issue', 'Payment issue', 'Documents', 'Safety'];

export default function Help() {
  const s = useRider();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState(TOPICS[0]);
  const [msg, setMsg] = useState('');

  return (
    <>
      <div className="head">
        <h1>Help</h1>
        <button className="btn" onClick={() => setOpen(true)}>
          Contact support
        </button>
      </div>
      <div className="card" style={{ borderColor: 'var(--bad)' }}>
        <div className="head">
          <div>
            <h2 style={{ color: 'var(--bad)' }}>Emergency</h2>
            <div className="m">If you or someone nearby is in danger or hurt.</div>
          </div>
          <a className="btn bad" href="tel:112">
            Call 112
          </a>
        </div>
      </div>
      <Faq groups={FAQ} />
      {s.tickets.length > 0 && (
        <div className="card">
          <h2>Your tickets</h2>
          {s.tickets
            .slice()
            .reverse()
            .map((t) => (
              <div className="row" key={t.id}>
                <div className="g">
                  <b>{t.s}</b>
                  <div className="m">{t.m}</div>
                </div>
                <Badge>Open</Badge>
              </div>
            ))}
        </div>
      )}
      {open && (
        <Modal
          title="Contact support"
          onClose={() => setOpen(false)}
          actions={
            <button
              className="btn"
              onClick={() => {
                if (!msg.trim()) return toast('Describe the problem');
                s.addTicket(topic, msg.trim());
                setOpen(false);
                setMsg('');
                toast('Support ticket sent');
              }}
            >
              Send
            </button>
          }
        >
          <div className="form">
            <div className="f">
              <label className="lab" htmlFor="t_s">
                Topic
              </label>
              <select id="t_s" value={topic} onChange={(e) => setTopic(e.target.value)}>
                {TOPICS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="f">
              <label className="lab" htmlFor="t_m">
                Message
              </label>
              <textarea
                id="t_m"
                rows={3}
                placeholder="Include the order number if it is about a delivery"
                value={msg}
                onChange={(e) => setMsg(e.target.value)}
              />
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
