import { useState } from 'react';
import { Empty, Switch, useToast } from '@swad/ui';
import { inr } from '@swad/shared';
import { RESTAURANTS } from '../data/catalog';
import { MEMBERSHIP_PRICE } from '../data/content';
import { useCustomer } from '../store/useCustomerStore';
import { LANGS } from '../lib/i18n';
import { Icon } from '../components/Icon';
import { MiniCard } from '../components/RestaurantCard';
import { LocationModal } from '../components/LocationModal';

export default function Account() {
  const s = useCustomer();
  const toast = useToast();
  const [addr, setAddr] = useState(false);
  const favs = RESTAURANTS.filter((r) => s.favourites.includes(r.id));
  const orders = s.orders.filter((o) => !o.cancelled);
  const saved = orders.reduce((a, o) => a + o.bill.discount + (o.bill.deliveryWaived ? o.bill.delivery : 0), 0);

  return (
    <>
      <div className="card" style={{ marginTop: 28, display: 'flex', gap: 20, alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="avatar" style={{ width: 72, height: 72, fontSize: 28, display: 'grid', placeItems: 'center' }}>
          {s.name.charAt(0)}
        </div>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 32, margin: 0 }}>{s.name}</h1>
          <div className="m">
            {s.phone || 'Add your phone number to sign in with OTP'} · {s.member ? 'Swad One member' : 'Free account'}
          </div>
        </div>
        <div className="seg">
          <span className="tag">{orders.length} order{orders.length === 1 ? '' : 's'}</span>
          <span className="tag" style={{ color: 'var(--ok)' }}>
            {inr(saved)} saved
          </span>
        </div>
      </div>

      <div className="split" style={{ gridTemplateColumns: '1fr 1fr', marginTop: 10 }}>
        <section className="card" id="one" style={{ scrollMarginTop: 90, borderColor: s.member ? 'var(--acc)' : undefined }}>
          <div className="head">
            <h2 style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <Icon name="crown" style={{ color: 'var(--acc)' }} /> Swad One
            </h2>
            {s.member && <span className="tag" style={{ color: 'var(--ok)' }}>Active</span>}
          </div>
          <ul className="m" style={{ lineHeight: 1.9, paddingLeft: 18 }}>
            <li>Free delivery on orders above ₹149</li>
            <li>Up to 30% extra off at partner kitchens</li>
            <li>No surge fee in rain or late at night</li>
            <li>Priority support</li>
          </ul>
          {!s.member && (
            <button className="btn" onClick={() => (s.joinMembership(), toast('Welcome to Swad One!'))}>
              Join for {inr(MEMBERSHIP_PRICE)} / 3 months
            </button>
          )}
        </section>

        <section className="card">
          <h2 style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Icon name="wallet" style={{ color: 'var(--acc)' }} /> Swad Money
          </h2>
          <div className="big" style={{ fontSize: 34 }}>
            {inr(s.wallet)}
          </div>
          <p className="m">Refunds land here instantly. Use it at checkout.</p>
          <div className="seg">
            {[100, 250, 500].map((n) => (
              <button key={n} className="chip" onClick={() => (s.addMoney(n), toast(`${inr(n)} added (demo)`))}>
                + {inr(n)}
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className="card" id="favourites" style={{ scrollMarginTop: 90 }}>
        <h2>Favourite kitchens</h2>
        {favs.length ? (
          <div className="mini-rail" style={{ marginTop: 14 }}>
            {favs.map((r) => (
              <MiniCard key={r.id} r={r} note={r.city} />
            ))}
          </div>
        ) : (
          <Empty>Tap the heart on any kitchen to save it here.</Empty>
        )}
      </section>

      <div className="split" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <section className="card">
          <div className="head">
            <h2>Saved addresses</h2>
            <button className="link" onClick={() => setAddr(true)}>
              + Add
            </button>
          </div>
          {s.addresses.map((a) => (
            <div key={a.id} className="row" style={{ gap: 12 }}>
              <Icon name={a.label === 'Work' ? 'briefcase' : a.label === 'Home' ? 'home' : 'pin'} />
              <div className="g">
                <b>{a.label}</b>
                <div className="m">
                  {a.line}, {a.area}, {a.city}
                </div>
              </div>
              {s.addresses.length > 1 && (
                <button className="link" style={{ color: 'var(--bad)' }} onClick={() => s.removeAddress(a.id)}>
                  Remove
                </button>
              )}
            </div>
          ))}
        </section>

        <section className="card">
          <h2>Preferences</h2>
          <div className="row">
            <span className="g">
              <b>Veg mode</b>
              <div className="m">Hide non-veg and egg dishes everywhere</div>
            </span>
            <Switch checked={s.vegMode} label="Veg mode" onChange={s.toggleVegMode} />
          </div>
          <div className="row">
            <span className="g">
              <b>Dark theme</b>
            </span>
            <Switch checked={s.theme === 'dark'} label="Dark theme" onChange={s.toggleTheme} />
          </div>
          <div className="row">
            <span className="g">
              <b>Language</b>
            </span>
            <select aria-label="Language" value={s.lang} onChange={(e) => s.setLang(e.target.value as typeof s.lang)} style={{ width: 'auto' }}>
              {LANGS.map(([k, l]) => (
                <option key={k} value={k}>
                  {l}
                </option>
              ))}
            </select>
          </div>
        </section>
      </div>

      <section className="card">
        <h2 style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Icon name="gift" style={{ color: 'var(--acc)' }} /> Refer a friend
        </h2>
        <p className="m">They get 50% off their first order and you get ₹100 in Swad Money when they order.</p>
        <div className="seg">
          <span className="coupon" style={{ fontWeight: 800 }}>
            {s.name.toUpperCase().slice(0, 6)}100
          </span>
          <button
            className="btn alt"
            onClick={() => {
              navigator.clipboard?.writeText(`${s.name.toUpperCase().slice(0, 6)}100`).catch(() => {});
              toast('Referral code copied');
            }}
          >
            Copy code
          </button>
        </div>
      </section>
      {addr && <LocationModal onClose={() => setAddr(false)} />}
    </>
  );
}
