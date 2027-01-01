import { z } from 'zod';
import { strings } from '../../lib/strings';

const text = strings.notifications;

const EVENT_NAMES = [
  'menu_shared',
  'proposal_sent',
  'proposal_seen',
  'proposal_approved',
  'proposal_rejected',
  'proposal_cancelled',
  'shopping_sent',
  'shopping_seen',
  'shopping_bought',
] as const;

const rowSchema = z.object({
  id: z.string(),
  entity_id: z.string(),
  event: z.enum(EVENT_NAMES),
  actor_id: z.string(),
  recipient_id: z.string(),
  payload: z.object({
    type: z.enum(['dish', 'menu']).optional(),
    name: z.string().optional(),
    menus: z.array(z.object({ meal_date: z.string() })).optional(),
  }),
  read_at: z.string().nullable(),
  mail_status: z.enum(['none', 'pending', 'sent', 'failed']),
  created_at: z.string(),
});

export interface AppEvent {
  id: string;
  entityId: string;
  event: (typeof EVENT_NAMES)[number];
  actorId: string;
  recipientId: string;
  payload: z.infer<typeof rowSchema>['payload'];
  read: boolean;
  mail: z.infer<typeof rowSchema>['mail_status'];
  createdAt: string;
}

/** null nếu là loại sự kiện app chưa biết, để bản cũ không hỏng vì dữ liệu mới. */
export function parseEvent(row: unknown): AppEvent | null {
  const { data } = rowSchema.safeParse(row);
  if (!data) return null;
  return {
    id: data.id,
    entityId: data.entity_id,
    event: data.event,
    actorId: data.actor_id,
    recipientId: data.recipient_id,
    payload: data.payload,
    read: data.read_at !== null,
    mail: data.mail_status,
    createdAt: data.created_at,
  };
}

export function eventTitle(event: AppEvent, actorName: string): string {
  const what = event.payload.type === 'dish' ? text.dish(event.payload.name ?? '') : text.menu;
  return text.events[event.event](actorName, what);
}

export function eventPath({ event, entityId, payload }: AppEvent): string {
  if (event === 'menu_shared') return `/lich?tuan=${payload.menus?.[0]?.meal_date ?? ''}`;
  return event.startsWith('proposal') ? `/de-xuat/${entityId}` : `/can-mua/${entityId}`;
}
