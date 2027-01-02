import { expect, test } from 'vitest';
import { periodRange } from './periods';

test('F7: khoảng ngày của từng kỳ', () => {
  expect(periodRange('today', '2027-01-02')).toEqual({ from: '2027-01-02', to: '2027-01-02' });
  expect(periodRange('week', '2027-01-02')).toEqual({ from: '2026-12-28', to: '2027-01-03' });
  expect(periodRange('month', '2027-02-10')).toEqual({ from: '2027-02-01', to: '2027-02-28' });
  expect(periodRange('month', '2028-02-29')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  expect(periodRange('month', '2027-12-31')).toEqual({ from: '2027-12-01', to: '2027-12-31' });
  expect(periodRange('year', '2027-06-01')).toEqual({ from: '2027-01-01', to: '2027-12-31' });
});
