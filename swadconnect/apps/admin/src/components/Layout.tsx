import { Outlet } from 'react-router-dom';
import { SignedOut, TopBar, useApplyTheme } from '@swad/ui';
import { useAdmin } from '../store/useAdminStore';
import { pendingCounts } from '../store/selectors';

export default function Layout() {
  const s = useAdmin();
  useApplyTheme(s.theme);
  if (s.signedOut) return <SignedOut label="Sign in as Admin" onSignIn={s.signIn} />;

  const p = pendingCounts(s);
  return (
    <div className="wrap">
      <TopBar
        pill="ADMIN"
        items={[
          { to: '/', label: 'Dashboard' },
          { to: '/orders', label: 'Orders', count: p.unassigned },
          { to: '/restaurants', label: 'Restaurants', count: p.restaurants },
          { to: '/riders', label: 'Riders', count: p.riders },
          { to: '/customers', label: 'Customers' },
          { to: '/payouts', label: 'Payouts' },
          { to: '/support', label: 'Support', count: p.tickets },
          { to: '/settings', label: 'Settings' },
        ]}
        accountCaption="Signed in as"
        accountName="Admin"
        theme={s.theme}
        onToggleTheme={s.toggleTheme}
        onSignOut={s.signOut}
      />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
