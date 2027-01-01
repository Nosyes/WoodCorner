import { useState } from 'react';
import { Link } from 'react-router';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Chips } from '../../../components/ui/Chips';
import { Notice } from '../../../components/ui/Notice';
import { EmptyState, ErrorState, LoadingState } from '../../../components/ui/states';
import { Tag } from '../../../components/ui/Tag';
import { dateTime } from '../../../lib/dates';
import { errorMessage } from '../../../lib/errors';
import { strings } from '../../../lib/strings';
import { useAuth, useMemberName } from '../../auth';
import { useEvents, useMarkEventsRead, useResendMail } from '../api/eventsApi';
import { eventPath, eventTitle } from '../eventText';

const text = strings.notifications;

export function NotificationsPage() {
  const { userId } = useAuth();
  const nameOf = useMemberName();
  const events = useEvents();
  const markRead = useMarkEventsRead();
  const resend = useResendMail();
  const [tab, setTab] = useState<'received' | 'mails'>('received');

  const received = events.data?.filter((event) => event.recipientId === userId) ?? [];
  const mails =
    events.data?.filter((event) => event.actorId === userId && event.mail !== 'none') ?? [];
  const shown = tab === 'received' ? received : mails;
  const unread = received.filter((event) => !event.read).map((event) => event.id);

  return (
    <div className="grid gap-3">
      <h1 className="text-3xl">{strings.nav.notifications}</h1>
      <Chips
        label={text.tabs}
        options={[
          { value: 'received', label: text.received },
          { value: 'mails', label: text.mails },
        ]}
        selected={[tab]}
        onToggle={setTab}
      />
      {tab === 'received' && unread.length > 0 && (
        <Button
          variant="link"
          className="justify-self-start"
          disabled={markRead.isPending}
          onClick={() => markRead.mutate(unread)}
        >
          {text.markAll}
        </Button>
      )}
      {resend.error && <Notice>{errorMessage(resend.error)}</Notice>}
      {events.isPending ? (
        <LoadingState />
      ) : events.isError ? (
        <ErrorState error={events.error} onRetry={() => void events.refetch()} />
      ) : shown.length === 0 ? (
        <EmptyState title={tab === 'received' ? text.empty : text.emptyMails} />
      ) : (
        <ul className="grid gap-3">
          {shown.map((event) => (
            <li key={event.id}>
              <Card className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  to={eventPath(event)}
                  onClick={() => {
                    if (tab === 'received' && !event.read) markRead.mutate([event.id]);
                  }}
                  className="min-w-0 flex-1"
                >
                  <span className="block font-bold break-words">
                    {eventTitle(event, nameOf(event.actorId))}
                  </span>
                  <span className="text-sm">{dateTime(event.createdAt)}</span>
                </Link>
                {tab === 'received' && !event.read && <Tag tone="gold">{text.isNew}</Tag>}
                {tab === 'mails' && (
                  <Tag tone={event.mail === 'sent' ? 'mint' : 'plain'}>{text.mail[event.mail]}</Tag>
                )}
                {tab === 'mails' && event.mail !== 'sent' && (
                  <Button
                    variant="secondary"
                    disabled={resend.isPending}
                    onClick={() => resend.mutate(event.id)}
                  >
                    {text.resend}
                  </Button>
                )}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
