import { expect, test } from 'vitest';
import { canSave, createDrafts, fitsSlot, missingCategories } from './drafts';

const weekend = (date: string) => date === '2027-03-06';

test('TD-01: có bữa trống thì chưa lưu được', () => {
  const draft = { date: '2027-03-02', slot: 'trua' as const, warnings: [] };
  expect(canSave([])).toBe(false);
  expect(canSave([{ ...draft, dishIds: ['a'] }])).toBe(true);
  expect(
    canSave([
      { ...draft, dishIds: ['a'] },
      { ...draft, slot: 'toi', dishIds: [] },
    ]),
  ).toBe(false);
});

test('TD-02: nhắc phần còn thiếu của bữa trưa, tối', () => {
  expect(missingCategories('trua', ['canh'])).toEqual(['mon_man', 'rau']);
  expect(missingCategories('toi', ['canh', 'mon_man', 'rau'])).toEqual([]);
  expect(missingCategories('sang', ['mon_sang'])).toEqual([]);
});

test('TD-04: bật Special thì ngày hợp lệ chỉ còn cả ngày và bữa phụ', () => {
  const drafts = createDrafts(['2027-03-06', '2027-03-05'], ['trua', 'phu'], true, weekend);
  expect(drafts.map(({ date, slot }) => `${date} ${slot}`)).toEqual([
    '2027-03-05 trua',
    '2027-03-05 phu',
    '2027-03-06 ca_ngay',
    '2027-03-06 phu',
  ]);
  expect(createDrafts(['2027-03-06'], ['trua'], false, weekend)[0]?.slot).toBe('trua');
});

test('TD-05: Special chỉ hợp với buổi cả ngày', () => {
  expect(fitsSlot('ca_ngay', 'special')).toBe(true);
  expect(fitsSlot('trua', 'special')).toBe(false);
  expect(fitsSlot('ca_ngay', 'canh')).toBe(false);
});
