import { useState } from 'react';
import { Badge, ChipTabs, Empty, Modal, useToast } from '@swad/ui';
import { ago } from '@swad/shared';
import { useAdmin } from '../store/useAdminStore';

export default function Support() {
  const s = useAdmin();
  const toast = useToast();
  const [tab, setTab] = useState<'open' | 'resolved'>('open');
  const [replyId, setReplyId] = useState<number | null>(null);
  const [text, setText] = useState('');
  const list = s.tickets.filter((t) => t.st === tab);

  const send = () => {
    if (!text.trim() || replyId === null) return toast('Write a reply');
    s.replyTicket(replyId, text.trim());
    setReplyId(null);
    setText('');
    toast('Reply sent');
  };

  return (
    <>
      <h1>Support</h1>
      <div className="card">
        <ChipTabs
          value={tab}
          onChange={setTab}
          options={[
            { value: 'open', label: 'Open', count: s.tickets.filter((t) => t.st === 'open').length },
            { value: 'resolved', label: 'Resolved', count: s.tickets.filter((t) => t.st === 'resolved').length },
          ]}
        />
        {list.length ? (
          list.map((t) => (
            <div className="alert" key={t.id}>
              <div>
                <b>{t.msg}</b>
                <div className="m">
                  {t.who}: {t.name} · {ago(t.at)}
                  {t.reply ? ` · Reply: ${t.reply}` : ''}
                </div>
              </div>
              {t.st === 'open' ? (
                <span className="seg" style={{ flexWrap: 'nowrap' }}>
                  <button className="btn alt sm" onClick={() => setReplyId(t.id)}>
                    Reply
                  </button>
                  <button className="btn go sm" onClick={() => (s.resolveTicket(t.id), toast('Resolved'))}>
                    Resolve
                  </button>
                </span>
              ) : (
                <Badge tone="ok">Resolved</Badge>
              )}
            </div>
          ))
        ) : (
          <Empty>No tickets here.</Empty>
        )}
      </div>
      {replyId !== null && (
        <Modal
          title="Reply to ticket"
          closeLabel="Close"
          onClose={() => setReplyId(null)}
          actions={
            <button className="btn" onClick={send}>
              Send reply
            </button>
          }
        >
          <textarea rows={3} placeholder="Write your reply" aria-label="Reply" value={text} onChange={(e) => setText(e.target.value)} />
        </Modal>
      )}
    </>
  );
}
