import { useEffect, type ReactNode } from 'react';

interface Props {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Primary action buttons shown after the close button. */
  actions?: ReactNode;
  closeLabel?: string;
  width?: number;
}

export function Modal({ title, onClose, children, actions, closeLabel = 'Cancel', width }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="card" style={width ? { width: `min(${width}px, 100%)` } : undefined}>
        <h2>{title}</h2>
        <div style={{ marginTop: 12 }}>{children}</div>
        <div className="seg" style={{ marginTop: 14, justifyContent: 'flex-end' }}>
          <button className="btn alt" onClick={onClose}>
            {closeLabel}
          </button>
          {actions}
        </div>
      </div>
    </div>
  );
}
