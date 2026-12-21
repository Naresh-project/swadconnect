import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChipTabs, Empty } from '@swad/ui';
import { inr } from '@swad/shared';
import { CITIES, RESTAURANTS } from '../data/catalog';
import { useCustomer } from '../store/useCustomerStore';
import { matchesText } from '../store/selectors';
import { useT } from '../lib/i18n';
import { Icon } from '../components/Icon';
import { Img, VegMark } from '../components/Bits';
import { RestaurantCard } from '../components/RestaurantCard';

export default function Search() {
  const s = useCustomer();
  const t = useT();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const [input, setInput] = useState(q);
  const [tab, setTab] = useState<'dishes' | 'kitchens'>('dishes');

  const inCity = RESTAURANTS.filter((r) => r.city === s.city);
  const kitchens = q ? inCity.filter((r) => matchesText(r, q) && (!s.vegMode || r.menu.some((d) => d.diet === 'veg'))) : [];
  const term = q.toLowerCase();
  const dishes = q
    ? inCity.flatMap((r) =>
        r.menu
          .filter((d) => (d.name.toLowerCase().includes(term) || d.section.toLowerCase().includes(term) || r.cuisines.some((c) => c.toLowerCase().includes(term)) || (term === 'pure veg' && r.pureVeg)) && (!s.vegMode || d.diet === 'veg'))
          .map((d) => ({ d, r })),
      )
    : [];

  const go = (v: string) => {
    if (!v.trim()) return;
    s.addRecentSearch(v.trim());
    setInput(v.trim());
    nav(`/search?q=${encodeURIComponent(v.trim())}`);
  };
  const popular = CITIES.find((c) => c.name === s.city)?.popular ?? [];

  return (
    <div style={{ paddingTop: 28 }}>
      <form
        className="searchrow"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          go(input);
        }}
      >
        <input autoFocus aria-label="Search dishes or kitchens" placeholder={t('searchPh')} value={input} onChange={(e) => setInput(e.target.value)} />
        <button className="btn lg">
          <Icon name="search" />
        </button>
      </form>

      {!q ? (
        <div style={{ marginTop: 30 }}>
          {s.recentSearches.length > 0 && (
            <>
              <div className="eyebrow">Recent searches</div>
              <div className="seg" style={{ margin: '12px 0 28px' }}>
                {s.recentSearches.map((r) => (
                  <button key={r} className="chip" onClick={() => go(r)}>
                    <Icon name="clock" /> {r}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="eyebrow">{t('popularIn', { city: s.city })}</div>
          <div className="seg" style={{ marginTop: 12 }}>
            {[...popular, 'Pure veg', 'High protein', 'Dosa', 'Paneer'].map((p) => (
              <button key={p} className="chip" onClick={() => go(p)}>
                {p}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          <h1 style={{ fontFamily: 'var(--serif)', fontSize: 34, margin: '28px 0 14px' }}>Results for “{q}”</h1>
          <ChipTabs
            value={tab}
            onChange={setTab}
            options={[
              { value: 'dishes', label: 'Dishes', count: dishes.length },
              { value: 'kitchens', label: 'Kitchens', count: kitchens.length },
            ]}
          />
          {tab === 'kitchens' ? (
            kitchens.length ? (
              <div className="rcard-grid">
                {kitchens.map((r) => <RestaurantCard key={r.id} r={r} />)}
              </div>
            ) : (
              <Empty>No kitchens in {s.city} match “{q}”.</Empty>
            )
          ) : dishes.length ? (
            <div className="grid4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
              {dishes.map(({ d, r }) => (
                <Link key={d.id} to={`/r/${r.id}#${d.id}`} className="mini">
                  <div className="pic" style={{ height: 140 }}>
                    <Img src={d.img ?? r.img} alt={d.name} />
                  </div>
                  <div className="b">
                    <span>
                      <VegMark diet={d.diet} /> <b>{d.name}</b>
                    </span>
                    <span className="m">
                      {r.name} · ★ {r.rating.toFixed(1)} · {r.eta} min
                    </span>
                    <b>{inr(d.variants?.[0][1] ?? d.price)}</b>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <Empty>
              No dishes in {s.city} match “{q}”. Try another city from the location menu.
            </Empty>
          )}
        </>
      )}
    </div>
  );
}
