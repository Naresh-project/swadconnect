import { Link } from 'react-router-dom';
import { inr } from '@swad/shared';
import { useCustomer } from '../store/useCustomerStore';
import type { Restaurant } from '../types';
import { Img } from './Bits';
import { Icon } from './Icon';

function Fav({ id }: { id: string }) {
  const fav = useCustomer((s) => s.favourites.includes(id));
  const toggle = useCustomer((s) => s.toggleFavourite);
  return (
    <button
      className={`heart${fav ? ' on' : ''}`}
      aria-label={fav ? 'Remove from favourites' : 'Add to favourites'}
      aria-pressed={fav}
      onClick={(e) => {
        e.preventDefault();
        toggle(id);
      }}
    >
      <Icon name="heart" filled={fav} />
    </button>
  );
}

/** Wide card used in the kitchen list (matches the "Popular in" screenshot). */
export function RestaurantCard({ r }: { r: Restaurant }) {
  return (
    <Link className="rcard" to={`/r/${r.id}`}>
      <div className="pic">
        <Img src={r.img} alt={r.name} />
        <Fav id={r.id} />
        <span className="rating">
          {r.rating.toFixed(1)} <span className="star">★</span> · {inr(r.costForTwo)} for two
        </span>
      </div>
      <div className="body">
        {r.offer && (
          <span className="offer">
            <Icon name="percent" /> {r.offer}
          </span>
        )}
        <h3>{r.name}</h3>
        <div className="m" style={{ fontSize: 17 }}>
          {r.cuisines.join(' · ')}
        </div>
        <div className="seg">
          <span className="tag">
            <Icon name="clock" /> {r.eta} min
          </span>
          <span className="tag">{r.area}</span>
          {r.pureVeg && (
            <span className="tag" style={{ color: 'var(--veg)' }}>
              <Icon name="leaf" /> Pure veg
            </span>
          )}
          {r.highProtein && (
            <span className="tag">
              <Icon name="dumbbell" /> High protein
            </span>
          )}
        </div>
        <div className="m" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Icon name="shield" size={15} style={{ color: 'var(--ok)' }} /> FSSAI verified · {r.distanceKm} km away
        </div>
      </div>
    </Link>
  );
}

/** Compact card used in rails (order again, favourites, healthy picks). */
export function MiniCard({ r, note }: { r: Restaurant; note?: string }) {
  return (
    <Link className="mini" to={`/r/${r.id}`}>
      <div className="pic">
        <Img src={r.img} alt={r.name} />
        <Fav id={r.id} />
      </div>
      <div className="b">
        <b>{r.name}</b>
        <span className="m">
          ★ {r.rating.toFixed(1)} · {r.eta} min · {r.area}
        </span>
        {note && <span className="m" style={{ color: 'var(--acct)', fontWeight: 700 }}>{note}</span>}
      </div>
    </Link>
  );
}
