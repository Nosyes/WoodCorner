// Gửi mail cho một sự kiện (docs/05-database.md mục 5). Chỉ nhận mã sự kiện; người nhận
// và nội dung lấy từ DB (BM-04).
import { createClient } from 'npm:@supabase/supabase-js@2';
import { buildMail } from './mail.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const reply = (status: number, body: unknown) => Response.json(body, { status, headers: CORS });

/** Supabase cấp khoá theo tên mới (JSON nhiều khoá) hoặc tên cũ, tuỳ project. */
function adminKey(): string {
  const keys = Deno.env.get('SUPABASE_SECRET_KEYS');
  const current = keys ? (JSON.parse(keys) as Record<string, string>).default : undefined;
  return current ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
}

async function deliver(
  to: string,
  mail: { subject: string; html: string },
): Promise<string | null> {
  if (Deno.env.get('MAIL_DRY_RUN') === '1') return null;
  const url = Deno.env.get('APPS_SCRIPT_URL');
  const secret = Deno.env.get('APPS_SCRIPT_SECRET');
  if (!url || !secret) return 'NOT_CONFIGURED';
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, to, ...mail }),
      signal: AbortSignal.timeout(30_000),
    });
    const result = await response.json();
    return result.ok === true ? null : String(result.error ?? 'SEND_FAILED').slice(0, 100);
  } catch {
    // Không ghi chi tiết lỗi vì có thể chứa địa chỉ Apps Script.
    return 'UNREACHABLE';
  }
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
  if (request.method !== 'POST') return reply(405, { error: 'METHOD_NOT_ALLOWED' });

  const body = await request.json().catch(() => null);
  const eventId: unknown = body?.event_id;
  if (typeof eventId !== 'string' || !/^[0-9a-f-]{36}$/i.test(eventId)) {
    return reply(400, { error: 'VALIDATION' });
  }

  const db = createClient(Deno.env.get('SUPABASE_URL') ?? '', adminKey(), {
    auth: { persistSession: false },
  });
  const token = (request.headers.get('Authorization') ?? '').replace(/^Bearer /i, '');
  const { data: caller } = await db.auth.getUser(token);
  const { data: event } = await db.from('events').select('*').eq('id', eventId).maybeSingle();
  if (!caller.user || !event || event.actor_id !== caller.user.id) {
    return reply(403, { error: 'FORBIDDEN' });
  }

  // Giành quyền gửi: hai lần gọi cùng lúc thì chỉ một lần đổi được dòng này.
  const { data: claimed } = await db
    .from('events')
    .update({ mail_error: 'SENDING' })
    .eq('id', eventId)
    .eq('mail_status', 'pending')
    .is('mail_error', null)
    .select('id');
  if (!claimed?.length) return reply(200, { status: 'skipped' });

  const { data: people } = await db
    .from('profiles')
    .select('id, display_name, email')
    .in('id', [event.actor_id, event.recipient_id]);
  const actor = people?.find((person) => person.id === event.actor_id);
  const recipient = people?.find((person) => person.id === event.recipient_id);
  const mail = buildMail(event, actor?.display_name ?? '', Deno.env.get('APP_URL') ?? '');

  const error = mail && recipient ? await deliver(recipient.email, mail) : 'NO_CONTENT';
  const status = error ? 'failed' : 'sent';
  await db.from('events').update({ mail_status: status, mail_error: error }).eq('id', eventId);
  return reply(200, { status });
});
