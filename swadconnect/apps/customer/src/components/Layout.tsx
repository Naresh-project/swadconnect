import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { SignedOut, useApplyTheme } from '@swad/ui';
import { useCustomer } from '../store/useCustomerStore';
import { Header } from './Header';
import { CartBar } from './CartBar';

export default function Layout() {
  const s = useCustomer();
  const { pathname, hash } = useLocation();
  useApplyTheme(s.theme);
  useEffect(() => {
    if (hash) window.setTimeout(() => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  if (s.signedOut) return <SignedOut label={`Continue as ${s.name}`} onSignIn={s.signIn} />;

  return (
    <>
      <Header />
      <div className="wrap">
        <main>
          <Outlet />
        </main>
        <footer className="footer">
          <b style={{ color: 'var(--ink)' }}>SwadConnect</b>
          <Link to="/help">Help & support</Link>
          <Link to="/account">Account</Link>
          <span>Partner with us</span>
          <span>Ride with us</span>
          <span>Terms · Privacy · Refund policy</span>
          <span style={{ marginLeft: 'auto' }}>Prototype with sample data</span>
        </footer>
      </div>
      {!['/checkout'].includes(pathname) && !pathname.startsWith('/orders/') && <CartBar />}
    </>
  );
}
