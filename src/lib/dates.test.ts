import { expect, test } from 'vitest';
import {
  addDays,
  dateTime,
  isIsoDate,
  isWeekend,
  longDate,
  startOfWeek,
  today,
  weekDates,
} from './dates';

test('hôm nay theo giờ Việt Nam lúc 23:30 và 00:30', () => {
  expect(today(new Date('2027-01-04T23:30:00+07:00'))).toBe('2027-01-04');
  expect(today(new Date('2027-01-05T00:30:00+07:00'))).toBe('2027-01-05');
});

test('tuần bắt đầu thứ Hai', () => {
  expect(startOfWeek('2027-01-04')).toBe('2027-01-04');
  expect(startOfWeek('2027-01-10')).toBe('2027-01-04');
  expect(startOfWeek('2027-01-01')).toBe('2026-12-28');
  expect(weekDates('2026-12-28').at(-1)).toBe('2027-01-03');
});

test('cộng ngày, cuối tuần, tên thứ', () => {
  expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  expect(isWeekend('2027-03-06')).toBe(true);
  expect(isWeekend('2027-03-02')).toBe(false);
  expect(longDate('2027-03-02')).toBe('Thứ Ba, 02/03');
});

test('chỉ nhận ngày có thật', () => {
  expect(isIsoDate('2027-02-28')).toBe(true);
  expect(isIsoDate('2027-02-30')).toBe(false);
  expect(isIsoDate('6/2/2027')).toBe(false);
});

test('giờ của sự kiện hiện theo giờ Việt Nam', () => {
  expect(dateTime('2027-03-01T17:30:00+00:00')).toBe('00:30 02/03');
});
