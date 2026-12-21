import { Outlet, useLocation } from 'react-router-dom';
import { SignedOut, TopBar, useApplyTheme } from '@swad/ui';
import { isVerified, useRider } from '../store/useRiderStore';

export default function Layout() {
  const s = useRider();
  const { pathname } = useLocation();
  useApplyTheme(s.theme);
  if (s.signedOut) return <SignedOut label={`Sign in as ${s.p.name}`} onSignIn={s.signIn} />;

  return (
    <div className="wrap">
      <TopBar
        pill="RIDER"
        items={[
          { to: '/', label: 'Home' },
          { to: '/deliveries', label: 'Deliveries' },
          { to: '/earnings', label: 'Earnings' },
          { to: '/incentives', label: 'Incentives' },
          { to: '/profile', label: 'Profile' },
          { to: '/help', label: 'Help' },
        ]}
        accountCaption="Signed in as"
        accountName={s.p.name}
        theme={s.theme}
        onToggleTheme={s.toggleTheme}
        onSignOut={s.signOut}
      />
      {!isVerified(s) && pathname !== '/profile' && <div className="banner">Verify your documents on the Profile page to go online.</div>}
      <main>
        <Outlet />
      </main>
    </div>
  );
}
