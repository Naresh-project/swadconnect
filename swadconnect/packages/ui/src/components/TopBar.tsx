import { useEffect, useRef, useState } from 'react';
import { NavLink } from 'react-router-dom';

export interface NavItem {
  to: string;
  label: string;
  count?: number;
}

interface Props {
  pill: string;
  items: NavItem[];
  accountCaption: string;
  accountName: string;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onSignOut: () => void;
}

export function TopBar({ pill, items, accountCaption, accountName, theme, onToggleTheme, onSignOut }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const next = theme === 'dark' ? 'light' : 'dark';

  return (
    <header className="top">
      <div className="brand">
        Swad<b>Connect</b>
        <span className="pill">{pill}</span>
      </div>
      <nav>
        {items.map((i) => (
          <NavLink key={i.to} to={i.to} end={i.to === '/'}>
            {i.label}
            {i.count ? <i>{i.count}</i> : null}
          </NavLink>
        ))}
      </nav>
      <div className="who">
        <div className="acct" ref={ref}>
          <button className="acctbtn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {accountCaption}
            <b>{accountName} ▾</b>
          </button>
          {open && (
            <div className="pop" role="menu">
              <button
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onSignOut();
                }}
              >
                Sign out
              </button>
            </div>
          )}
        </div>
        <button className="icon" aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`} onClick={onToggleTheme}>
          {theme === 'dark' ? '☀' : '☾'}
        </button>
      </div>
    </header>
  );
}
