import { expect, test } from 'vitest';
import { eventPath, eventTitle, parseEvent } from './eventText';

const row = {
  id: 'e',
  entity_id: 'x',
  event: 'proposal_sent',
  actor_id: 'a',
  recipient_id: 'b',
  payload: { type: 'dish', name: 'Phở' },
  read_at: null,
  mail_status: 'pending',
  created_at: '2027-03-01T00:00:00Z',
};

test('câu thông báo và đường dẫn theo loại sự kiện', () => {
  const describe = (changes: object) => {
    const event = parseEvent({ ...row, ...changes });
    return event && [eventTitle(event, 'An'), eventPath(event)];
  };
  expect(describe({})).toEqual(['An đề xuất món "Phở"', '/de-xuat/x']);
  expect(describe({ event: 'proposal_approved', payload: { type: 'menu', menus: [] } })).toEqual([
    'An đã duyệt thực đơn',
    '/de-xuat/x',
  ]);
  expect(
    describe({ event: 'menu_shared', payload: { menus: [{ meal_date: '2027-03-02' }] } }),
  ).toEqual(['An vừa lên thực đơn', '/lich?tuan=2027-03-02']);
  expect(describe({ event: 'shopping_bought', payload: {} })?.[1]).toBe('/can-mua/x');
});

test('sự kiện lạ bị bỏ qua', () => {
  expect(parseEvent({ ...row, event: 'something_new' })).toBeNull();
});
