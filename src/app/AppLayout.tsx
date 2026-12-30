import { Link, NavLink, Outlet } from 'react-router';
import { Icon, type IconName } from '../components/ui/icons';
import { strings } from '../lib/strings';

const TABS: { to: string; label: string; icon: IconName }[] = [
  { to: '/lich', label: strings.nav.calendar, icon: 'calendar' },
  { to: '/mon-an', label: strings.nav.dishes, icon: 'dishes' },
  { to: '/rung-rinh', label: strings.nav.gacha, icon: 'gacha' },
  { to: '/de-xuat', label: strings.nav.proposals, icon: 'proposals' },
  { to: '/them', label: strings.nav.more, icon: 'more' },
];

export function AppLayout() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-app flex-col">
      <header className="flex items-center justify-between px-4 pt-3">
        <span className="font-title text-xl font-extrabold">{strings.appName}</span>
        <Link
          to="/thong-bao"
          aria-label={strings.nav.notifications}
          className="grid size-11 place-items-center rounded-full bg-card shadow-sm"
        >
          <Icon name="bell" />
        </Link>
      </header>
      <main className="flex-1 px-4 pt-3 pb-28">
        <Outlet />
      </main>
      <nav
        aria-label={strings.nav.label}
        className="fixed inset-x-0 bottom-0 bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_12px_rgb(0_0_0/0.06)]"
      >
        <ul className="mx-auto grid max-w-app grid-cols-5 gap-1 p-1">
          {TABS.map(({ to, label, icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className="grid min-h-14 place-items-center content-center rounded-card text-[13px] font-bold whitespace-nowrap aria-[current=page]:bg-pink"
              >
                <Icon name={icon} className="size-6" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
