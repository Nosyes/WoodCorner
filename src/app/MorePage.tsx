import { Link } from 'react-router';
import { Button } from '../components/ui/Button';
import { DisplayNameForm, signOut } from '../features/auth';
import { ExportButton } from '../features/backup';
import { strings } from '../lib/strings';

const LINKS = [
  { to: '/can-mua', label: strings.nav.shopping },
  { to: '/thong-bao', label: strings.nav.notifications },
  { to: '/dashboard', label: strings.nav.dashboard },
  { to: '/ngay-le', label: strings.nav.holidays },
];

export function MorePage() {
  return (
    <>
      <h1 className="mb-3 text-3xl">{strings.nav.more}</h1>
      <ul className="mb-4 grid gap-3">
        {LINKS.map(({ to, label }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex min-h-14 items-center rounded-card bg-card px-5 font-title text-lg font-bold shadow-sm"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <DisplayNameForm />
      <ExportButton />
      <Button variant="secondary" className="w-full" onClick={() => void signOut()}>
        {strings.nav.signOut}
      </Button>
    </>
  );
}
