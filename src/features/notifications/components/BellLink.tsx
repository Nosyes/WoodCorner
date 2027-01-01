import { Link } from 'react-router';
import { Icon } from '../../../components/ui/icons';
import { strings } from '../../../lib/strings';
import { useAuth } from '../../auth';
import { useEvents } from '../api/eventsApi';

export function BellLink() {
  const { userId } = useAuth();
  const count =
    useEvents().data?.filter((event) => event.recipientId === userId && !event.read).length ?? 0;
  return (
    <Link
      to="/thong-bao"
      aria-label={count > 0 ? strings.notifications.unread(count) : strings.nav.notifications}
      className="relative grid size-11 place-items-center rounded-full bg-card shadow-sm"
    >
      <Icon name="bell" />
      {count > 0 && (
        <span className="absolute -top-1 -right-1 min-w-6 rounded-full bg-pink px-1 text-center text-[13px] font-extrabold">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </Link>
  );
}
