import { Card } from '../../../components/ui/Card';
import { Timeline } from '../../../components/ui/Timeline';
import { dateTime } from '../../../lib/dates';
import { strings } from '../../../lib/strings';
import { useMemberName } from '../../auth';
import { useEntityEvents } from '../api/eventsApi';

export function EntityTimeline({ entityId }: { entityId: string }) {
  const events = useEntityEvents(entityId);
  const nameOf = useMemberName();
  if (!events.data?.length) return null;
  return (
    <Card>
      <h2 className="mb-2 text-xl">{strings.timeline.title}</h2>
      <Timeline
        steps={events.data.map((event) => ({
          id: event.id,
          label: strings.timeline.steps[event.event],
          detail: `${nameOf(event.actorId)}, ${dateTime(event.createdAt)}`,
        }))}
      />
    </Card>
  );
}
