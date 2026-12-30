/** Dựng nội dung mail từ một sự kiện. Không dùng API của Deno để test được bằng Vitest. */

export interface MailEvent {
  event: string;
  entity_id: string;
  payload: unknown;
}

interface MenuLine {
  meal_date: string;
  slot: string;
  dishes: string[];
}

interface Payload {
  type?: string;
  name?: string;
  reason?: string;
  menus?: MenuLine[];
  items?: { name: string; quantity: number | null; unit: string | null }[];
}

const SLOTS: Record<string, string> = {
  sang: 'Sáng',
  trua: 'Trưa',
  toi: 'Tối',
  phu: 'Bữa phụ',
  ca_ngay: 'Cả ngày',
};
const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

const ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escape = (text: string) => text.replace(/[&<>"']/g, (char) => ENTITIES[char] ?? char);

function dayName(date: string): string {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number);
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()] ?? '';
  return `${weekday}, ${date.slice(8, 10)}/${date.slice(5, 7)}`;
}

const list = (lines: string[]) =>
  `<ul style="padding-left:20px">${lines.map((line) => `<li>${line}</li>`).join('')}</ul>`;

const menuList = (menus: MenuLine[] = []) =>
  list(
    menus.map(
      ({ meal_date, slot, dishes }) =>
        `<b>${dayName(meal_date)}, ${SLOTS[slot] ?? escape(slot)}:</b> ${dishes.map(escape).join(', ')}`,
    ),
  );

const proposed = (payload: Payload) =>
  payload.type === 'menu'
    ? menuList(payload.menus)
    : list([`Món <b>${escape(payload.name ?? '')}</b>`]);

/** Trả về null nếu loại sự kiện này không gửi mail. */
export function buildMail(
  { event, entity_id: id, payload: rawPayload }: MailEvent,
  actorName: string,
  appUrl: string,
): { subject: string; html: string } | null {
  const payload = (rawPayload ?? {}) as Payload;
  const actor = escape(actorName);
  let subject: string;
  let intro: string;
  let details: string;
  let path = `#/de-xuat/${id}`;

  switch (event) {
    case 'menu_shared':
      subject = `${actorName} vừa lên thực đơn`;
      intro = `${actor} vừa xếp thực đơn cho nhà mình:`;
      details = menuList(payload.menus);
      path = `#/lich?tuan=${payload.menus?.[0]?.meal_date ?? ''}`;
      break;
    case 'proposal_sent':
      subject = `${actorName} đề xuất ${payload.type === 'menu' ? 'thực đơn' : 'món'}`;
      intro = `${actor} gửi đề xuất cho bạn, bạn xem rồi duyệt nhé:`;
      details = proposed(payload);
      break;
    case 'proposal_approved':
      subject = 'Đề xuất của bạn đã được duyệt';
      intro = `${actor} đã duyệt đề xuất của bạn:`;
      details = proposed(payload);
      break;
    case 'proposal_rejected':
      subject = 'Đề xuất của bạn chưa được duyệt';
      intro = `${actor} chưa duyệt đề xuất này:`;
      details =
        proposed(payload) + (payload.reason ? `<p>Lý do: ${escape(payload.reason)}</p>` : '');
      break;
    case 'shopping_sent':
      subject = `Nhà mình cần mua ${payload.items?.length ?? 0} thứ`;
      intro = `${actor} nhờ bạn mua giúp:`;
      details = list(
        (payload.items ?? []).map(({ name, quantity, unit }) => {
          const amount = [quantity === null ? '' : String(quantity).replace('.', ','), unit ?? '']
            .filter(Boolean)
            .join(' ');
          return escape(name) + (amount ? ` (${escape(amount)})` : '');
        }),
      );
      path = `#/can-mua/${id}`;
      break;
    default:
      return null;
  }

  return {
    subject: `[Wishdishes] ${subject}`,
    html: `<div style="background:#FFF8F0;padding:24px;color:#5A3E36;font:16px/1.5 Nunito,Arial,sans-serif"><div style="max-width:520px;margin:auto;background:#fff;border-radius:20px;padding:24px"><h1 style="margin:0 0 12px;font-size:22px">Wishdishes</h1><p>${intro}</p>${details}<p><a href="${escape(appUrl + path)}" style="display:inline-block;background:#FF9CAE;color:#5A3E36;font-weight:bold;text-decoration:none;padding:12px 24px;border-radius:99px">Mở Wishdishes</a></p></div></div>`,
  };
}
