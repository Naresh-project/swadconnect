import { Link } from 'react-router-dom';
import { inr } from '@swad/shared';
import { restaurantById } from '../data/catalog';
import { useCustomer } from '../store/useCustomerStore';
import { cartCount, itemTotal } from '../store/selectors';
import { Icon } from './Icon';

export function CartBar() {
  const s = useCustomer();
  const n = cartCount(s);
  if (!n) return null;
  const r = restaurantById(s.cart.restaurantId!);
  return (
    <Link className="cartbar" to="/checkout">
      <span>
        {n} item{n > 1 ? 's' : ''} · {inr(itemTotal(s))}
        <div style={{ fontWeight: 500, fontSize: 13, opacity: 0.85 }}>from {r?.name}</div>
      </span>
      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        View cart <Icon name="arrowR" />
      </span>
    </Link>
  );
}
