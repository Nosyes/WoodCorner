import { expect, test } from 'vitest';
import { buildMail } from './mail';

const APP = 'https://example.github.io/app/';
const menus = [{ meal_date: '2027-03-02', slot: 'trua', dishes: ['Canh chua', 'Cá kho'] }];
const build = (event: string, payload: unknown) =>
  buildMail({ event, entity_id: 'abc', payload }, 'An', APP);

test('tiêu đề và link theo từng loại sự kiện', () => {
  const rows = (
    [
      ['menu_shared', { menus }],
      ['proposal_sent', { type: 'dish', name: 'Phở' }],
      ['proposal_sent', { type: 'menu', menus }],
      ['proposal_approved', { type: 'dish', name: 'Phở' }],
      ['proposal_rejected', { type: 'dish', name: 'Phở' }],
      ['shopping_sent', { items: [{ name: 'Muối', quantity: 0.5, unit: 'kg' }] }],
    ] as const
  ).map(([event, payload]) => {
    const mail = build(event, payload);
    return [mail?.subject, /href="([^"]+)"/.exec(mail?.html ?? '')?.[1]];
  });
  expect(rows).toEqual([
    ['[Wishdishes] An vừa lên thực đơn', `${APP}#/lich?tuan=2027-03-02`],
    ['[Wishdishes] An đề xuất món', `${APP}#/de-xuat/abc`],
    ['[Wishdishes] An đề xuất thực đơn', `${APP}#/de-xuat/abc`],
    ['[Wishdishes] Đề xuất của bạn đã được duyệt', `${APP}#/de-xuat/abc`],
    ['[Wishdishes] Đề xuất của bạn chưa được duyệt', `${APP}#/de-xuat/abc`],
    ['[Wishdishes] Nhà mình cần mua 1 thứ', `${APP}#/can-mua/abc`],
  ]);
});

test('nội dung có ngày, buổi, món, lý do; chữ người dùng nhập được làm sạch', () => {
  expect(build('menu_shared', { menus })?.html).toContain(
    '<b>Thứ Ba, 02/03, Trưa:</b> Canh chua, Cá kho',
  );
  expect(
    build('shopping_sent', { items: [{ name: 'Muối', quantity: 0.5, unit: 'kg' }] })?.html,
  ).toContain('Muối (0,5 kg)');
  const html = build('proposal_rejected', {
    type: 'dish',
    name: '<img src=x>',
    reason: '"a" & b',
  })?.html;
  expect(html).toContain('&lt;img src=x&gt;');
  expect(html).toContain('Lý do: &quot;a&quot; &amp; b');
});

test('sự kiện không gửi mail trả về null', () => {
  expect(build('proposal_cancelled', {})).toBeNull();
});
