import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Empty, Modal, useToast } from '@swad/ui';
import { inr } from '@swad/shared';
import { CITIES, RESTAURANTS, restaurantById } from '../data/catalog';
import { CRAVINGS, PROMOS, cravingImg } from '../data/content';
import { img } from '../data/images';
import { useCustomer } from '../store/useCustomerStore';
import { filterKitchens, isLive, trackStage, STAGES, type KitchenFilters } from '../store/selectors';
import { useT } from '../lib/i18n';
import { Icon } from '../components/Icon';
import { Img, VegMark, useTick } from '../components/Bits';
import { MiniCard, RestaurantCard } from '../components/RestaurantCard';
import { LocationModal } from '../components/LocationModal';

const DEFAULT_FILTERS: KitchenFilters = { diet: 'all', pureVeg: false, rated4: false, under30: false, offers: false, protein: false, craving: null, sort: 'recommended' };

export default function Home() {
  const s = useCustomer();
  const t = useT();
  const nav = useNavigate();
  const toast = useToast();
  const now = useTick(5000);
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState(false);
  const [group, setGroup] = useState(false);
  const [f, setF] = useState<KitchenFilters>(DEFAULT_FILTERS);

  const inCity = RESTAURANTS.filter((r) => r.city === s.city);
  const kitchens = filterKitchens(inCity, f, s.vegMode);
  const city = CITIES.find((c) => c.name === s.city) ?? CITIES[0];
  const avgRating = inCity.length ? inCity.reduce((a, r) => a + r.rating, 0) / inCity.length : 0;
  const avgEta = inCity.length ? Math.round(inCity.reduce((a, r) => a + r.eta, 0) / inCity.length) : 0;
  const live = s.orders.find((o) => isLive(o, now));
  const pastRestaurants = [...new Set(s.orders.filter((o) => !o.cancelled).map((o) => o.restaurantId))].map(restaurantById).filter((r) => r && r.city === s.city);
  const protein = inCity.flatMap((r) => r.menu.filter((d) => (d.protein ?? 0) >= 25 && (!s.vegMode || d.diet === 'veg')).map((d) => ({ d, r }))).sort((a, b) => (b.d.protein ?? 0) - (a.d.protein ?? 0));
  const budget = inCity.flatMap((r) => r.menu.filter((d) => d.price <= 199 && d.price >= 99 && (!s.vegMode || d.diet === 'veg')).map((d) => ({ d, r }))).slice(0, 10);
  const toggle = (k: keyof KitchenFilters) => setF((x) => ({ ...x, [k]: !x[k] }));

  const search = (term = q) => {
    const v = term.trim();
    if (!v) return;
    s.addRecentSearch(v);
    nav(`/search?q=${encodeURIComponent(v)}`);
  };
  const pickCraving = (m: string | null) => {
    setF((x) => ({ ...x, craving: m }));
    if (m) document.getElementById('kitchens')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <section className="hero" style={{ backgroundImage: `url(${img('biryaniBowl', 1600)})` }}>
        {/* <button className="pillbtn" onClick={() => setLoc(true)} style={{ background: 'rgba(20,16,14,.6)', color: '#f5efe6', borderColor: 'rgba(255,255,255,.2)' }}>
          <Icon name="pin" style={{ color: 'var(--acc)' }} /> {s.city} <Icon name="chevron" size={14} />
        </button> */}
        <div className="eyebrow">
          {t('namaste')}, {s.city}
        </div>
        <h2>
          {t('hero1')}
          <br />
          {t('hero2')}
        </h2>
        <p className="lead">{t('heroSub', { n: inCity.length, city: s.city })}</p>
        <div className="seg" style={{ marginTop: 24 }}>
          <span className="stat">
            <Icon name="star" filled style={{ color: 'var(--acc)' }} /> {avgRating.toFixed(1)} avg kitchen rating
          </span>
          <span className="stat">
            <Icon name="clock" style={{ color: 'var(--acc)' }} /> {avgEta} min average delivery
          </span>
          <span className="stat">
            <Icon name="shield" style={{ color: 'var(--ok)' }} /> FSSAI verified kitchens
          </span>
        </div>
      </section>

      <div className="searchcard">
        <form
          className="searchrow"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            search();
          }}
        >
          <input aria-label="Search dishes or kitchens" placeholder={t('searchPh')} value={q} onChange={(e) => setQ(e.target.value)} />
          <button className="btn lg" style={{ display: 'flex', gap: 8, alignItems: 'center', whiteSpace: 'nowrap' }}>
            {t('findFood')} <Icon name="arrowR" />
          </button>
        </form>
        <div className="popular">
          <span className="eyebrow">{t('popularIn', { city: s.city })}</span>
          {city.popular.map((p) => (
            <button key={p} className="chip" onClick={() => search(p)}>
              {p}
            </button>
          ))}
        </div>
      </div>

      {s.vegMode && (
        <div className="vegbar">
          <Icon name="leaf" style={{ color: 'var(--veg)' }} /> Veg mode is on. Only vegetarian dishes are shown.
          <button className="link" style={{ marginLeft: 'auto' }} onClick={s.toggleVegMode}>
            Turn off
          </button>
        </div>
      )}

      {live && (
        <Link to={`/orders/${live.id}`} className="card" style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 24, textDecoration: 'none', borderColor: 'var(--acc)' }}>
          <Icon name="bike" size={28} style={{ color: 'var(--acc)' }} />
          <div style={{ flex: 1 }}>
            <b>
              {live.restaurantName}: {STAGES.find(([k]) => k === trackStage(live, now))?.[1]}
            </b>
            <div className="m">Order #{live.id} · tap to track live</div>
          </div>
          <Icon name="chevronR" />
        </Link>
      )}

      {pastRestaurants.length > 0 && (
        <section className="section">
          <div className="eyebrow">Order again</div>
          <h3 className="big">Your usuals</h3>
          <div className="mini-rail" style={{ marginTop: 16 }}>
            {pastRestaurants.map((r) => r && <MiniCard key={r.id} r={r} note="Reorder in one tap from Orders" />)}
          </div>
        </section>
      )}

      <section className="section">
        <div className="head" style={{ alignItems: 'flex-end' }}>
          <div>
            <div className="eyebrow">Explore by craving</div>
            <h3 className="big">{t('craving')}</h3>
            <p className="lead">Biryani, dosa, chaat, thali and more — from kitchens near you</p>
          </div>
          <button className="pillbtn" onClick={() => pickCraving(null)}>
            <Icon name="leaf" /> Show everything
          </button>
        </div>
        <div className="rail" style={{ marginTop: 20 }}>
          {CRAVINGS.map((c) => (
            <button key={c.label} className={`crave${f.craving === c.match ? ' on' : ''}`} aria-pressed={f.craving === c.match} onClick={() => pickCraving(f.craving === c.match ? null : c.match)}>
              <Img src={cravingImg(c.img)} alt={c.label} />
              {c.label}
            </button>
          ))}
        </div>
      </section>

      <div className="promos">
        {PROMOS.map((p) => (
          <div key={p.title} className={`promo${'hot' in p ? ' hot' : ''}`}>
            <span className="ib">
              <Icon name={p.icon} size={24} />
            </span>
            <div>
              <b>{p.title}</b>
              <span className="m">{p.sub(s.city)}</span>
            </div>
          </div>
        ))}
      </div>

      <section className="section">
        <div className="grid4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          <button className="promo" style={{ textAlign: 'left', cursor: 'pointer', color: 'inherit', font: 'inherit' }} onClick={() => setGroup(true)}>
            <span className="ib">
              <Icon name="users" size={24} />
            </span>
            <div>
              <b>Group order</b>
              <span className="m">Share a cart link, everyone adds their own dishes</span>
            </div>
          </button>
          <Link to="/checkout#schedule" className="promo" style={{ textDecoration: 'none' }}>
            <span className="ib">
              <Icon name="calendar" size={24} />
            </span>
            <div>
              <b>Schedule for later</b>
              <span className="m">Pick a slot up to 2 days ahead</span>
            </div>
          </Link>
          <Link to="/account#one" className="promo" style={{ textDecoration: 'none' }}>
            <span className="ib">
              <Icon name="crown" size={24} />
            </span>
            <div>
              <b>{s.member ? 'You are a Swad One member' : 'Join Swad One'}</b>
              <span className="m">Free delivery above ₹149 and extra offers</span>
            </div>
          </Link>
        </div>
      </section>

      {protein.length > 0 && (
        <section className="section">
          <div className="eyebrow">Eat right</div>
          <h3 className="big">High-protein picks</h3>
          <p className="lead">25 g or more protein per serving, with calories shown up front</p>
          <div className="mini-rail" style={{ marginTop: 18 }}>
            {protein.map(({ d, r }) => (
              <Link key={d.id} to={`/r/${r.id}#${d.id}`} className="mini">
                <div className="pic">
                  <Img src={d.img ?? r.img} alt={d.name} />
                </div>
                <div className="b">
                  <span>
                    <VegMark diet={d.diet} /> <b>{d.name}</b>
                  </span>
                  <span className="m">
                    {r.name} · {inr(d.variants?.[0][1] ?? d.price)}
                  </span>
                  <span>
                    <span className="ptag">{d.protein} g protein</span>
                    {d.kcal && <span className="ptag" style={{ background: 'var(--panel2)', color: 'var(--mute)' }}>{d.kcal} kcal</span>}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {budget.length > 0 && (
        <section className="section">
          <div className="eyebrow">Pocket friendly</div>
          <h3 className="big">Meals under ₹199</h3>
          <div className="mini-rail" style={{ marginTop: 18 }}>
            {budget.map(({ d, r }) => (
              <Link key={d.id} to={`/r/${r.id}#${d.id}`} className="mini">
                <div className="pic" style={{ height: 120 }}>
                  <Img src={d.img ?? r.img} alt={d.name} />
                </div>
                <div className="b">
                  <span>
                    <VegMark diet={d.diet} /> <b>{d.name}</b>
                  </span>
                  <span className="m">
                    {r.name} · <b style={{ color: 'var(--ink)' }}>{inr(d.price)}</b>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="section" id="kitchens">
        <div className="eyebrow">Kitchens</div>
        <h3 className="big">{f.craving ? `${f.craving.replace(/\b\w/g, (c) => c.toUpperCase())} in ${s.city}` : `Popular in ${s.city}`}</h3>
        <p className="lead">
          {kitchens.length} kitchen{kitchens.length === 1 ? '' : 's'} delivering to {s.city}
        </p>
        <div className="filters">
          <div className="seggroup" role="group" aria-label="Diet">
            <button className={`chip${f.diet === 'all' ? ' on' : ''}`} onClick={() => setF({ ...f, diet: 'all' })}>
              All
            </button>
            <button className={`chip${f.diet === 'veg' ? ' on' : ''}`} onClick={() => setF({ ...f, diet: 'veg' })}>
              <Icon name="leaf" /> Veg
            </button>
            <button className={`chip${f.diet === 'egg' ? ' on' : ''}`} onClick={() => setF({ ...f, diet: 'egg' })}>
              <Icon name="egg" /> Egg
            </button>
          </div>
          {(
            [
              ['pureVeg', 'leaf', 'Pure veg'],
              ['rated4', 'star', 'Rated 4.0+'],
              ['under30', 'timer', 'Under 30 min'],
              ['offers', 'percent', 'Great offers'],
              ['protein', 'dumbbell', 'High protein'],
            ] as const
          ).map(([k, icon, l]) => (
            <button key={k} className={`chip${f[k] ? ' on' : ''}`} aria-pressed={f[k]} onClick={() => toggle(k)}>
              <Icon name={icon} /> {l}
            </button>
          ))}
          <select aria-label="Sort kitchens" value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value as KitchenFilters['sort'] })}>
            <option value="recommended">Recommended</option>
            <option value="rating">Rating: high to low</option>
            <option value="time">Delivery time</option>
            <option value="costLow">Cost: low to high</option>
            <option value="costHigh">Cost: high to low</option>
          </select>
        </div>
        {kitchens.length ? (
          <div className="rcard-grid">
            {kitchens.map((r) => <RestaurantCard key={r.id} r={r} />)}
          </div>
        ) : (
          <Empty>
            No kitchens match these filters.{' '}
            <button className="link" onClick={() => setF(DEFAULT_FILTERS)}>
              Clear filters
            </button>
          </Empty>
        )}
      </section>

      {loc && <LocationModal onClose={() => setLoc(false)} />}
      {group && (
        <Modal
          title="Start a group order"
          onClose={() => setGroup(false)}
          closeLabel="Close"
          actions={
            <button
              className="btn"
              onClick={() => {
                navigator.clipboard?.writeText(`${location.origin}/group/DEMO42`).catch(() => {});
                toast('Group link copied');
                setGroup(false);
              }}
            >
              Copy invite link
            </button>
          }
        >
          <p className="m">
            Pick a kitchen, share the link on WhatsApp, and friends add their own dishes to one cart. You pay once, or split the bill. Hide prices from guests when you are treating them.
          </p>
          <div className="opt">
            <Icon name="share" />
            <span className="g">
              {location.origin}/group/DEMO42
            </span>
          </div>
          <p className="m">Demo only. Shared carts need the backend (see docs/customer-feature-analysis.md).</p>
        </Modal>
      )}
    </>
  );
}
