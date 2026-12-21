import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ago } from '@swad/shared';
import { useCustomer } from '../store/useCustomerStore';
import { cartCount, isLive } from '../store/selectors';
import { LANGS, useT } from '../lib/i18n';
import { Icon } from './Icon';
import { LocationModal } from './LocationModal';

function Menu({ button, children, label }: { button: (open: boolean, toggle: () => void) => ReactNode; children: (close: () => void) => ReactNode; label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const c = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('click', c);
    document.addEventListener('keydown', k);
    return () => {
      document.removeEventListener('click', c);
      document.removeEventListener('keydown', k);
    };
  }, [open]);
  return (
    <div className="rel" ref={ref}>
      {button(open, () => setOpen((o) => !o))}
      {open && (
        <div className="dropdown" role="menu" aria-label={label}>
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

export function Header() {
  const s = useCustomer();
  const t = useT();
  const nav = useNavigate();
  const [loc, setLoc] = useState(false);
  const count = cartCount(s);
  const unread = s.notifications.filter((n) => !n.read).length;
  const live = s.orders.find((o) => isLive(o));

  return (
    <header className="hdr">
      <Link to="/" className="logo" aria-label="SwadConnect home">
        {/* <i>
          <Icon name="flame" size={22} />
        </i> */}
        <span>
          Swad<b>Connect</b>
        </span>
      </Link>
      <button className="pillbtn hide-sm" onClick={() => setLoc(true)} aria-label={`Delivering to ${s.city}. ${t('changeArea')}`}>
        <Icon name="pin" style={{ color: 'var(--acc)' }} />
        <span style={{ textAlign: 'left', lineHeight: 1.2 }}>
          {s.city}
          <small>{t('changeArea')}</small>
        </span>
        <Icon name="chevron" size={16} />
      </button>
      <div className="sp" />
      <Link className="pillbtn hide-sm" to="/orders">
        {live && <span className="dot" aria-label="Live order" />}
        {t('orders')}
      </Link>
      <Menu
        label="Language"
        button={(open, toggle) => (
          <button className="pillbtn hide-sm" aria-haspopup="menu" aria-expanded={open} onClick={toggle}>
            <Icon name="globe" />
            {LANGS.find(([k]) => k === s.lang)?.[1]}
          </button>
        )}
      >
        {(close) =>
          LANGS.map(([k, l]) => (
            <button key={k} className="item" role="menuitemradio" aria-checked={s.lang === k} onClick={() => (s.setLang(k), close())}>
              {l} {s.lang === k && <Icon name="check" style={{ marginLeft: 'auto', color: 'var(--ok)' }} />}
            </button>
          ))
        }
      </Menu>
      <Menu
        label="Notifications"
        button={(open, toggle) => (
          <button
            className="pillbtn"
            aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
            aria-haspopup="menu"
            aria-expanded={open}
            onClick={() => {
              toggle();
              if (!open) window.setTimeout(s.markNotificationsRead, 1500);
            }}
          >
            {unread > 0 && <span className="dot" />}
            <Icon name="bell" />
          </button>
        )}
      >
        {() => (
          <div style={{ width: 320, padding: 6 }}>
            <b style={{ display: 'block', padding: '6px 8px 10px' }}>Notifications</b>
            {s.notifications.map((n) => (
              <div key={n.id} style={{ padding: '10px 8px', borderTop: '1px solid var(--line)', opacity: n.read ? 0.7 : 1 }}>
                <b>{n.title}</b>
                <div className="m">{n.body}</div>
                <div className="m" style={{ fontSize: 12 }}>
                  {ago(n.at)}
                </div>
              </div>
            ))}
          </div>
        )}
      </Menu>
      <Link className="pillbtn" to="/checkout" aria-label={`${t('cart')}, ${count} items`}>
        <Icon name="bag" />
        <span className="hide-sm">{t('cart')}</span>
        {count > 0 && <span className="count">{count}</span>}
      </Link>
      <Menu
        label="Account"
        button={(open, toggle) => (
          <button className="avatar" aria-label="Account menu" aria-haspopup="menu" aria-expanded={open} onClick={toggle}>
            {s.name.charAt(0).toUpperCase()}
          </button>
        )}
      >
        {(close) => (
          <>
            <div style={{ padding: '8px 12px 12px' }}>
              <b>{s.name}</b>
              <div className="m">{s.member ? 'Swad One member' : 'Free account'}</div>
            </div>
            <Link to="/account" onClick={close}>
              <Icon name="user" /> {t('account')}
            </Link>
            <Link to="/orders" onClick={close}>
              <Icon name="bag" /> {t('orders')}
            </Link>
            <Link to="/account#favourites" onClick={close}>
              <Icon name="heart" /> Favourites
            </Link>
            <Link to="/account#one" onClick={close}>
              <Icon name="crown" /> Swad One
            </Link>
            <button className="item" onClick={s.toggleVegMode} role="menuitemcheckbox" aria-checked={s.vegMode}>
              <Icon name="leaf" style={{ color: 'var(--veg)' }} /> {t('vegMode')}
              <span className="sw" aria-hidden="true" aria-checked={s.vegMode} style={{ marginLeft: 'auto', pointerEvents: 'none' }} role="presentation" />
            </button>
            <button className="item" onClick={s.toggleTheme}>
              <Icon name={s.theme === 'dark' ? 'sun' : 'moon'} /> {s.theme === 'dark' ? 'Light theme' : 'Dark theme'}
            </button>
            <Link to="/help" onClick={close}>
              <Icon name="help" /> Help & support
            </Link>
            <button
              className="item"
              style={{ color: 'var(--bad)' }}
              onClick={() => {
                close();
                s.signOut();
                nav('/');
              }}
            >
              <Icon name="logout" /> Sign out
            </button>
          </>
        )}
      </Menu>
      {loc && <LocationModal onClose={() => setLoc(false)} />}
    </header>
  );
}
