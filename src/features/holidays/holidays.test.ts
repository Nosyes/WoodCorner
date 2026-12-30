import { expect, test } from 'vitest';
import { parseHolidayLines } from './parseHolidayLines';

test('F8: đọc nhiều dòng ngày lễ, chỉ ra dòng sai', () => {
  expect(
    parseHolidayLines(
      '2027-02-06 Mùng 1 Tết\r\n\n  2027-04-30   30/4 \n2027-02-30 Sai\n2027-09-02',
    ),
  ).toEqual({
    rows: [
      { date: '2027-02-06', name: 'Mùng 1 Tết' },
      { date: '2027-04-30', name: '30/4' },
    ],
    invalidLines: [4, 5],
  });
});
